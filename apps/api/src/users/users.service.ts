import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { randomBytes, scryptSync } from 'crypto';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './users.dto';

const BRANCH_SCOPED_ROLES: UserRole[] = [
  UserRole.BRANCH_MANAGER,
  UserRole.CASHIER,
  UserRole.INVENTORY_OFFICER,
];

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const derived = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
  }

  async findAll(actor: AuthenticatedUser, branchId?: string) {
    return this.prisma.user.findMany({
      where: {
        tenantId: actor.tenantId,
        ...(branchId ? { branchId } : {}),
      },
      select: {
        id: true,
        tenantId: true,
        branchId: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        branch: { select: { id: true, name: true, code: true, location: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createEmployee(actor: AuthenticatedUser, dto: CreateEmployeeDto) {
    if (dto.role === UserRole.PLATFORM_SUPER_ADMIN) {
      throw new ForbiddenException('Cannot create platform super administrators inside a tenant');
    }

    if (BRANCH_SCOPED_ROLES.includes(dto.role) && !dto.branchId) {
      throw new BadRequestException(
        `Role ${dto.role} must be assigned to a specific operating branch (branchId)`,
      );
    }

    if (dto.branchId) {
      const branch = await this.prisma.branch.findFirst({
        where: { id: dto.branchId, tenantId: actor.tenantId, isActive: true },
      });
      if (!branch) {
        throw new NotFoundException('Assigned branch not found or inactive in this tenant');
      }
    }

    const emailLower = dto.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { tenantId_email: { tenantId: actor.tenantId, email: emailLower } },
    });
    if (existing) {
      throw new ConflictException('An employee with this email already exists in this business');
    }

    const passwordHash = this.hashPassword(dto.password);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          tenantId: actor.tenantId,
          branchId: dto.branchId ?? null,
          email: emailLower,
          fullName: dto.fullName,
          passwordHash,
          role: dto.role,
        },
        select: {
          id: true,
          tenantId: true,
          branchId: true,
          email: true,
          fullName: true,
          role: true,
          isActive: true,
          createdAt: true,
          branch: { select: { id: true, name: true, code: true, location: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: actor.tenantId,
          userId: actor.sub,
          action: 'EMPLOYEE_REGISTERED',
          entity: 'User',
          entityId: user.id,
          metadata: { role: user.role, branchId: user.branchId },
        },
      });

      return user;
    });
  }

  async updateStatus(actor: AuthenticatedUser, targetUserId: string, isActive: boolean) {
    const target = await this.prisma.user.findFirst({
      where: { id: targetUserId, tenantId: actor.tenantId },
    });
    if (!target) {
      throw new NotFoundException('Employee not found');
    }

    return this.prisma.user.update({
      where: { id: target.id },
      data: { isActive },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        branchId: true,
        isActive: true,
      },
    });
  }
}
