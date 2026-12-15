import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterBusinessDto {
  @ApiProperty({ example: 'Kigali Fresh Supermarket' })
  @IsString()
  @IsNotEmpty()
  businessName: string;

  @ApiProperty({ example: 'kigali-fresh' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ example: 'Kigali City Branch' })
  @IsString()
  @IsNotEmpty()
  branchName: string;

  @ApiProperty({ example: 'KGL-01' })
  @IsString()
  @IsNotEmpty()
  branchCode: string;

  @ApiProperty({ example: 'Nyarugenge, Kigali' })
  @IsString()
  @IsNotEmpty()
  branchLocation: string;

  @ApiProperty({ example: 'Jean Paul Habimana' })
  @IsString()
  @IsNotEmpty()
  ownerName: string;

  @ApiProperty({ example: 'owner@kigalifresh.rw' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}

export class LoginDto {
  @ApiProperty({ example: 'kigali-fresh' })
  @IsString()
  @IsOptional()
  tenantSlug?: string;

  @ApiProperty({ example: 'owner@kigalifresh.rw' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
