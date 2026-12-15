import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@srbis/types';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PrismaService } from '../prisma/prisma.service';

class CreateBranchDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  location: string;

  @IsString()
  @IsOptional()
  phone?: string;
}

@ApiTags('Branches')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('branches')
export class BranchesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'List all branches for the authenticated tenant' })
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.prisma.branch.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { createdAt: 'asc' },
    });
  }

  @Post()
  @Roles(UserRole.BUSINESS_OWNER, UserRole.BUSINESS_ADMIN)
  @ApiOperation({ summary: 'Create a new branch under the authenticated tenant' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateBranchDto) {
    return this.prisma.branch.create({
      data: {
        tenantId: user.tenantId,
        name: dto.name,
        code: dto.code,
        location: dto.location,
        phone: dto.phone,
      },
    });
  }

  @Patch(':id/deactivate')
  @Roles(UserRole.BUSINESS_OWNER, UserRole.BUSINESS_ADMIN)
  @ApiOperation({ summary: 'Deactivate a branch without deleting historical records' })
  deactivate(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.prisma.branch.updateMany({
      where: { id, tenantId: user.tenantId },
      data: { isActive: false },
    });
  }
}
