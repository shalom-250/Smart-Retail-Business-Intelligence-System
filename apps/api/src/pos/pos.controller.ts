import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaymentMethod, StockMovementType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

class SaleLineItemDto {
  @IsUUID()
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

class CreateSaleDto {
  @IsUUID()
  branchId: string;

  @IsString()
  @IsOptional()
  idempotencyKey?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SaleLineItemDto)
  items: SaleLineItemDto[];

  @IsNumber()
  @Min(0)
  @IsOptional()
  discountRwf?: number;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsNumber()
  @Min(0)
  amountPaidRwf: number;
}

@ApiTags('POS')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('pos')
export class PosController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('sales')
  @ApiOperation({ summary: 'List completed sales for the authenticated tenant' })
  findSales(@CurrentUser() user: AuthenticatedUser, @Query('branchId') branchId?: string) {
    return this.prisma.sale.findMany({
      where: {
        tenantId: user.tenantId,
        ...(branchId ? { branchId } : {}),
      },
      include: { items: { include: { product: true } }, branch: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  @Post('sales')
  @ApiOperation({
    summary: 'Complete an atomic, idempotent POS sale and update inventory ledger (FR-039, FR-045, FR-046)',
  })
  async createSale(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateSaleDto) {
    if (dto.idempotencyKey) {
      const existing = await this.prisma.sale.findFirst({
        where: { tenantId: user.tenantId, idempotencyKey: dto.idempotencyKey },
        include: { items: true },
      });
      if (existing) {
        return existing;
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const productIds = dto.items.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { tenantId: user.tenantId, id: { in: productIds }, isActive: true },
      });

      if (products.length !== productIds.length) {
        throw new BadRequestException('One or more products are invalid or inactive');
      }

      const productMap = new Map(products.map((p) => [p.id, p]));
      let subTotalRwf = 0;

      for (const item of dto.items) {
        const product = productMap.get(item.productId)!;
        const stock = await tx.branchStock.findUnique({
          where: { branchId_productId: { branchId: dto.branchId, productId: item.productId } },
        });
        if (!stock || stock.quantity < item.quantity) {
          throw new BadRequestException(`Insufficient stock for ${product.name}`);
        }
        subTotalRwf += Number(product.sellingPriceRwf) * item.quantity;
      }

      const discountRwf = Math.min(subTotalRwf, dto.discountRwf ?? 0);
      const totalRwf = subTotalRwf - discountRwf;
      if (dto.amountPaidRwf < totalRwf) {
        throw new BadRequestException('Payment amount is less than total due');
      }

      const receiptNumber = `SRB-${Date.now()}`;
      const sale = await tx.sale.create({
        data: {
          tenantId: user.tenantId,
          branchId: dto.branchId,
          cashierId: user.sub,
          receiptNumber,
          idempotencyKey: dto.idempotencyKey,
          subTotalRwf,
          discountRwf,
          totalRwf,
          amountPaidRwf: dto.amountPaidRwf,
          paymentMethod: dto.paymentMethod,
          items: {
            create: dto.items.map((item) => {
              const unitPrice = Number(productMap.get(item.productId)!.sellingPriceRwf);
              return {
                productId: item.productId,
                quantity: item.quantity,
                unitPriceRwf: unitPrice,
                subtotalRwf: unitPrice * item.quantity,
              };
            }),
          },
        },
        include: { items: true },
      });

      for (const item of dto.items) {
        await tx.branchStock.update({
          where: { branchId_productId: { branchId: dto.branchId, productId: item.productId } },
          data: { quantity: { decrement: item.quantity } },
        });

        await tx.stockMovement.create({
          data: {
            tenantId: user.tenantId,
            branchId: dto.branchId,
            productId: item.productId,
            type: StockMovementType.SALE,
            quantityDelta: -item.quantity,
            referenceType: 'Sale',
            referenceId: sale.id,
            createdById: user.sub,
          },
        });
      }

      return sale;
    });
  }
}
