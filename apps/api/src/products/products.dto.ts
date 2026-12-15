import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export enum CodeType {
  BARCODE = 'BARCODE',
  QR = 'QR',
}

export class BranchStockAllocationDto {
  @ApiProperty({ description: 'Target branch UUID (e.g. Remera Branch or Kicukiro Branch)' })
  @IsUUID()
  branchId: string;

  @ApiProperty({ example: 100, description: 'Initial stock quantity for this branch' })
  @IsInt()
  @Min(0)
  quantity: number;
}

export class CreateProductDto {
  @ApiProperty({ example: 'SKU-2001' })
  @IsString()
  @IsNotEmpty()
  sku: string;

  @ApiPropertyOptional({
    example: '6161100100011',
    description: 'Optional custom barcode/QR; auto-generated if omitted',
  })
  @IsString()
  @IsOptional()
  barcode?: string;

  @ApiPropertyOptional({ enum: CodeType, default: CodeType.BARCODE })
  @IsEnum(CodeType)
  @IsOptional()
  autoGenerateCode?: CodeType;

  @ApiProperty({ example: 'Basmati Rice (Kg)' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Kg' })
  @IsString()
  @IsOptional()
  unit?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({ example: 1600 })
  @IsNumber()
  @Min(0)
  costPriceRwf: number;

  @ApiProperty({ example: 2100 })
  @IsNumber()
  @Min(0)
  sellingPriceRwf: number;

  @ApiPropertyOptional({ example: 20 })
  @IsInt()
  @Min(0)
  @IsOptional()
  reorderLevel?: number;

  @ApiPropertyOptional({ example: '2027-08-30T00:00:00.000Z' })
  @IsDateString()
  @IsOptional()
  expiryDate?: string;

  @ApiProperty({
    type: [BranchStockAllocationDto],
    description: 'Branch stock allocations (e.g., 100 in Remera, 5 in Kicukiro)',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BranchStockAllocationDto)
  branchStocks: BranchStockAllocationDto[];
}

export class ScanCodeDto {
  @ApiProperty({
    example: '6161100100011',
    description: 'Raw scanned Barcode or QR Code payload from webcam/USB scanner',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiPropertyOptional({ description: 'Optional branch UUID to check branch stock availability' })
  @IsUUID()
  @IsOptional()
  branchId?: string;
}
