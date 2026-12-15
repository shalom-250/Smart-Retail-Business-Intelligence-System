import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApprovalStatus, StockMovementType, TransferStatus } from '@prisma/client';
import { UserRole } from '@srbis/types';
import { IsInt, IsNotEmpty, IsString, IsUUID, Min } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

class RequestAdjustmentDto {
  @IsUUID()
  branchId: string;

  @IsUUID()
  productId: string;

  @IsInt()
  quantityDelta: number;

  @IsString()
  @IsNotEmpty()
  reason: string;
}

class CreateTransferDto {
  @IsUUID()
  sourceBranchId: string;

  @IsUUID()
  destinationBranchId: string;

  @IsUUID()
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

@ApiTags('Inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('stock')
  @ApiOperation({ summary: 'List branch stock levels for the authenticated tenant' })
  getStock(@CurrentUser() user: AuthenticatedUser, @Query('branchId') branchId?: string) {
    return this.prisma.branchStock.findMany({
      where: {
        tenantId: user.tenantId,
        ...(branchId ? { branchId } : {}),
      },
      include: { product: true, branch: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  @Get('movements')
  @ApiOperation({ summary: 'View immutable stock movement ledger (FR-063, BR-052)' })
  getMovements(@CurrentUser() user: AuthenticatedUser, @Query('branchId') branchId?: string) {
    return this.prisma.stockMovement.findMany({
      where: {
        tenantId: user.tenantId,
        ...(branchId ? { branchId } : {}),
      },
      include: { product: true, branch: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Post('adjustments')
  @Roles(
    UserRole.INVENTORY_OFFICER,
    UserRole.BRANCH_MANAGER,
    UserRole.BUSINESS_ADMIN,
    UserRole.BUSINESS_OWNER,
  )
  @ApiOperation({ summary: 'Request an inventory adjustment with reason (FR-052, BR-055)' })
  requestAdjustment(@CurrentUser() user: AuthenticatedUser, @Body() dto: RequestAdjustmentDto) {
    return this.prisma.stockAdjustment.create({
      data: {
        tenantId: user.tenantId,
        branchId: dto.branchId,
        productId: dto.productId,
        quantityDelta: dto.quantityDelta,
        reason: dto.reason,
        requestedById: user.sub,
      },
    });
  }

  @Patch('adjustments/:id/approve')
  @Roles(UserRole.BRANCH_MANAGER, UserRole.BUSINESS_ADMIN, UserRole.BUSINESS_OWNER)
  @ApiOperation({
    summary: 'Approve a pending stock adjustment and post ledger movement (FR-053, BR-016)',
  })
  async approveAdjustment(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    const adj = await this.prisma.stockAdjustment.findFirst({
      where: { id, tenantId: user.tenantId },
    });
    if (!adj) throw new NotFoundException('Stock adjustment not found');
    if (adj.status !== ApprovalStatus.PENDING) {
      throw new BadRequestException('Adjustment already reviewed');
    }
    if (adj.requestedById === user.sub && user.role !== UserRole.BUSINESS_OWNER) {
      throw new ForbiddenException('Separation of duties: requester cannot approve own adjustment');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedAdj = await tx.stockAdjustment.update({
        where: { id: adj.id },
        data: {
          status: ApprovalStatus.APPROVED,
          approvedById: user.sub,
          reviewedAt: new Date(),
        },
      });

      await tx.branchStock.upsert({
        where: { branchId_productId: { branchId: adj.branchId, productId: adj.productId } },
        create: {
          tenantId: adj.tenantId,
          branchId: adj.branchId,
          productId: adj.productId,
          quantity: Math.max(0, adj.quantityDelta),
        },
        update: {
          quantity: { increment: adj.quantityDelta },
        },
      });

      await tx.stockMovement.create({
        data: {
          tenantId: adj.tenantId,
          branchId: adj.branchId,
          productId: adj.productId,
          type:
            adj.quantityDelta >= 0
              ? StockMovementType.ADJUSTMENT_IN
              : StockMovementType.ADJUSTMENT_OUT,
          quantityDelta: adj.quantityDelta,
          referenceType: 'StockAdjustment',
          referenceId: adj.id,
          note: adj.reason,
          createdById: user.sub,
        },
      });

      return updatedAdj;
    });
  }

  @Post('transfers')
  @Roles(
    UserRole.INVENTORY_OFFICER,
    UserRole.BRANCH_MANAGER,
    UserRole.BUSINESS_ADMIN,
    UserRole.BUSINESS_OWNER,
  )
  @ApiOperation({ summary: 'Initiate a same-tenant branch stock transfer (FR-058, BR-065)' })
  async createTransfer(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTransferDto) {
    if (dto.sourceBranchId === dto.destinationBranchId) {
      throw new BadRequestException('Source and destination branches must differ');
    }

    const branches = await this.prisma.branch.findMany({
      where: {
        tenantId: user.tenantId,
        id: { in: [dto.sourceBranchId, dto.destinationBranchId] },
      },
    });
    if (branches.length !== 2) {
      throw new ForbiddenException('Transfers are restricted to branches within your tenant');
    }

    return this.prisma.stockTransfer.create({
      data: {
        tenantId: user.tenantId,
        sourceBranchId: dto.sourceBranchId,
        destinationBranchId: dto.destinationBranchId,
        status: TransferStatus.SUBMITTED,
        createdById: user.sub,
        items: {
          create: [{ productId: dto.productId, quantity: dto.quantity }],
        },
      },
      include: { items: true },
    });
  }
}
