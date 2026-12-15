import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@srbis/types';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateEmployeeDto, UpdateEmployeeStatusDto } from './users.dto';
import { UsersService } from './users.service';

@ApiTags('Users & Employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.BUSINESS_OWNER, UserRole.BUSINESS_ADMIN, UserRole.BRANCH_MANAGER)
  @ApiOperation({ summary: 'List employees with their assigned roles and operating branches' })
  findAll(@CurrentUser() user: AuthenticatedUser, @Query('branchId') branchId?: string) {
    return this.usersService.findAll(user, branchId);
  }

  @Post()
  @Roles(UserRole.BUSINESS_OWNER, UserRole.BUSINESS_ADMIN)
  @ApiOperation({
    summary: 'Register a new employee with role and operating branch assignment (FR-008, FR-016)',
  })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateEmployeeDto) {
    return this.usersService.createEmployee(user, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.BUSINESS_OWNER, UserRole.BUSINESS_ADMIN)
  @ApiOperation({ summary: 'Activate or deactivate an employee account without deleting history' })
  updateStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeStatusDto,
  ) {
    return this.usersService.updateStatus(user, id, dto.isActive);
  }
}
