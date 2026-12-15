import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { StockMovementType } from '@prisma/client';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { BranchStockAllocationDto, CodeType, CreateProductDto, ScanCodeDto } from './products.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  private generateEan13(): string {
    const base12 = `6161100${Math.floor(10000 + Math.random() * 89999)}`;
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = Number(base12[i]);
      sum += i % 2 === 0 ? digit : digit * 3;
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return `${base12}${checkDigit}`;
  }

  private generateQrPayload(): string {
    return `SRBIS-QR-${Math.floor(100000 + Math.random() * 899999)}`;
  }

  async findAll(actor: AuthenticatedUser, q?: string, branchId?: string) {
    return this.prisma.product.findMany({
      where: {
        tenantId: actor.tenantId,
        isActive: true,
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { sku: { contains: q, mode: 'insensitive' } },
                { barcode: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        stocks: {
          where: branchId ? { branchId } : undefined,
          include: { branch: { select: { id: true, name: true, code: true, location: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByBarcode(actor: AuthenticatedUser, barcode: string, branchId?: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        tenantId: actor.tenantId,
        barcode,
        isActive: true,
      },
      include: {
        category: true,
        stocks: {
          where: branchId ? { branchId } : undefined,
          include: { branch: { select: { id: true, name: true, code: true } } },
        },
      },
    });
    if (!product) {
      throw new NotFoundException(`No active product found for code ${barcode}`);
    }
    return product;
  }

  private detectCodeFormat(raw: string): {
    detectedFormat: 'QR_CODE' | 'EAN_13' | 'CODE_128';
    normalizedCode: string;
  } {
    const trimmed = raw.trim();
    if (trimmed.startsWith('SRBIS-QR-') || trimmed.startsWith('{') || trimmed.includes('://')) {
      let normalized = trimmed;
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed) as { code?: string; barcode?: string; sku?: string };
          normalized = parsed.code ?? parsed.barcode ?? parsed.sku ?? trimmed;
        } catch {
          // Keep raw trimmed string
        }
      }
      return { detectedFormat: 'QR_CODE', normalizedCode: normalized };
    }
    if (/^\d{13}$/.test(trimmed)) {
      return { detectedFormat: 'EAN_13', normalizedCode: trimmed };
    }
    return { detectedFormat: 'CODE_128', normalizedCode: trimmed };
  }

  async scanCode(actor: AuthenticatedUser, dto: ScanCodeDto) {
    const { detectedFormat, normalizedCode } = this.detectCodeFormat(dto.code);
    const targetBranchId = dto.branchId ?? actor.branchId ?? undefined;

    const product = await this.prisma.product.findFirst({
      where: {
        tenantId: actor.tenantId,
        isActive: true,
        OR: [{ barcode: normalizedCode }, { sku: normalizedCode }],
      },
      include: {
        category: true,
        stocks: {
          where: targetBranchId ? { branchId: targetBranchId } : undefined,
          include: { branch: { select: { id: true, name: true, code: true } } },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(
        `No active product matched ${detectedFormat} "${normalizedCode}"`,
      );
    }

    const branchStockQty = targetBranchId
      ? (product.stocks[0]?.quantity ?? 0)
      : product.stocks.reduce((sum, s) => sum + s.quantity, 0);

    return {
      detectedFormat,
      rawCode: dto.code,
      normalizedCode,
      branchStockQty,
      product,
    };
  }

  async createWithBranchStocks(actor: AuthenticatedUser, dto: CreateProductDto) {
    const branchIds = dto.branchStocks.map((b) => b.branchId);
    if (new Set(branchIds).size !== branchIds.length) {
      throw new BadRequestException('Duplicate branchId entries in branchStocks');
    }

    const validBranches = await this.prisma.branch.findMany({
      where: {
        tenantId: actor.tenantId,
        id: { in: branchIds },
        isActive: true,
      },
    });
    if (validBranches.length !== branchIds.length) {
      throw new NotFoundException('One or more assigned branches do not exist in this tenant');
    }

    const codeValue =
      dto.barcode?.trim() ||
      (dto.autoGenerateCode === CodeType.QR ? this.generateQrPayload() : this.generateEan13());

    const existingSku = await this.prisma.product.findUnique({
      where: { tenantId_sku: { tenantId: actor.tenantId, sku: dto.sku } },
    });
    if (existingSku) {
      throw new ConflictException(`SKU "${dto.sku}" already exists in this business`);
    }

    const existingBarcode = await this.prisma.product.findUnique({
      where: { tenantId_barcode: { tenantId: actor.tenantId, barcode: codeValue } },
    });
    if (existingBarcode) {
      throw new ConflictException(`Barcode/QR "${codeValue}" is already assigned to another product`);
    }

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          tenantId: actor.tenantId,
          categoryId: dto.categoryId ?? null,
          sku: dto.sku,
          barcode: codeValue,
          name: dto.name,
          unit: dto.unit ?? 'Unit',
          costPriceRwf: dto.costPriceRwf,
          sellingPriceRwf: dto.sellingPriceRwf,
          reorderLevel: dto.reorderLevel ?? 10,
          expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        },
      });

      for (const allocation of dto.branchStocks) {
        await tx.branchStock.create({
          data: {
            tenantId: actor.tenantId,
            branchId: allocation.branchId,
            productId: product.id,
            quantity: allocation.quantity,
          },
        });

        if (allocation.quantity > 0) {
          await tx.stockMovement.create({
            data: {
              tenantId: actor.tenantId,
              branchId: allocation.branchId,
              productId: product.id,
              type: StockMovementType.PURCHASE_RECEIPT,
              quantityDelta: allocation.quantity,
              referenceType: 'InitialProductStock',
              referenceId: product.id,
              note: `Initial stock allocated on product registration (${allocation.quantity} ${product.unit})`,
              createdById: actor.sub,
            },
          });
        }
      }

      await tx.auditLog.create({
        data: {
          tenantId: actor.tenantId,
          userId: actor.sub,
          action: 'PRODUCT_CREATED_WITH_BRANCH_STOCK',
          entity: 'Product',
          entityId: product.id,
          metadata: {
            sku: product.sku,
            barcode: product.barcode,
            branchAllocations: dto.branchStocks.length,
          },
        },
      });

      return tx.product.findUnique({
        where: { id: product.id },
        include: {
          category: true,
          stocks: {
            include: { branch: { select: { id: true, name: true, code: true, location: true } } },
          },
        },
      });
    });
  }

  async allocateBranchStock(
    actor: AuthenticatedUser,
    productId: string,
    dto: BranchStockAllocationDto,
  ) {
    const [product, branch] = await Promise.all([
      this.prisma.product.findFirst({ where: { id: productId, tenantId: actor.tenantId } }),
      this.prisma.branch.findFirst({
        where: { id: dto.branchId, tenantId: actor.tenantId, isActive: true },
      }),
    ]);

    if (!product) throw new NotFoundException('Product not found');
    if (!branch) throw new NotFoundException('Branch not found');

    return this.prisma.$transaction(async (tx) => {
      const stock = await tx.branchStock.upsert({
        where: { branchId_productId: { branchId: dto.branchId, productId } },
        create: {
          tenantId: actor.tenantId,
          branchId: dto.branchId,
          productId,
          quantity: dto.quantity,
        },
        update: {
          quantity: { increment: dto.quantity },
        },
      });

      if (dto.quantity > 0) {
        await tx.stockMovement.create({
          data: {
            tenantId: actor.tenantId,
            branchId: dto.branchId,
            productId,
            type: StockMovementType.PURCHASE_RECEIPT,
            quantityDelta: dto.quantity,
            referenceType: 'BranchStockAllocation',
            referenceId: stock.id,
            note: `Added ${dto.quantity} ${product.unit} to ${branch.name}`,
            createdById: actor.sub,
          },
        });
      }

      return stock;
    });
  }
}
