import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@srbis/types';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { BranchStockAllocationDto, CreateProductDto, ScanCodeDto } from './products.dto';
import { ProductsService } from './products.service';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'List or search products with per-branch stock quantities' })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('q') q?: string,
    @Query('branchId') branchId?: string,
  ) {
    return this.productsService.findAll(user, q, branchId);
  }

  @Get('barcode/:barcode')
  @ApiOperation({ summary: 'Lookup active product by Barcode or QR code for POS scanning (NFR-003)' })
  findByBarcode(
    @CurrentUser() user: AuthenticatedUser,
    @Param('barcode') barcode: string,
    @Query('branchId') branchId?: string,
  ) {
    return this.productsService.findByBarcode(user, barcode, branchId);
  }

  @Post('scan')
  @ApiOperation({
    summary: 'Detect Barcode or QR code format from webcam/scanner and return matching product + branch stock',
  })
  scanCode(@CurrentUser() user: AuthenticatedUser, @Body() dto: ScanCodeDto) {
    return this.productsService.scanCode(user, dto);
  }

  @Post()
  @Roles(UserRole.BUSINESS_OWNER, UserRole.BUSINESS_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiOperation({
    summary:
      'Register a product with auto-generated Barcode/QR and branch stock allocations (FR-018, FR-025)',
  })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateProductDto) {
    return this.productsService.createWithBranchStocks(user, dto);
  }

  @Post(':id/branch-stock')
  @Roles(
    UserRole.BUSINESS_OWNER,
    UserRole.BUSINESS_ADMIN,
    UserRole.BRANCH_MANAGER,
    UserRole.INVENTORY_OFFICER,
  )
  @ApiOperation({ summary: 'Allocate stock for an existing product to a specific branch' })
  allocateBranchStock(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: BranchStockAllocationDto,
  ) {
    return this.productsService.allocateBranchStock(user, id, dto);
  }
}
