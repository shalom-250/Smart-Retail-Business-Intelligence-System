import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterBusinessDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private hashSecret(secret: string): string {
    const salt = randomBytes(16).toString('hex');
    const derived = scryptSync(secret, salt, 64).toString('hex');
    return `${salt}:${derived}`;
  }

  private verifySecret(secret: string, storedHash: string): boolean {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;
    const derived = scryptSync(secret, salt, 64);
    const keyBuf = Buffer.from(key, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return timingSafeEqual(derived, keyBuf);
  }

  private async issueTokens(user: {
    id: string;
    tenantId: string;
    branchId: string | null;
    email: string;
    role: UserRole;
  }) {
    const payload = {
      sub: user.id,
      tenantId: user.tenantId,
      branchId: user.branchId,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET', 'dev-access-secret'),
      expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRES_IN', '15m'),
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d'),
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash: this.hashSecret(refreshToken) },
    });

    return { accessToken, refreshToken };
  }

  async registerBusiness(dto: RegisterBusinessDto) {
    const existing = await this.prisma.tenant.findUnique({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException('Tenant slug already exists');
    }

    const passwordHash = this.hashSecret(dto.password);

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.businessName,
          slug: dto.slug,
          currency: 'RWF',
        },
      });

      const branch = await tx.branch.create({
        data: {
          tenantId: tenant.id,
          name: dto.branchName,
          code: dto.branchCode,
          location: dto.branchLocation,
        },
      });

      const owner = await tx.user.create({
        data: {
          tenantId: tenant.id,
          branchId: branch.id,
          email: dto.email.toLowerCase(),
          fullName: dto.ownerName,
          passwordHash,
          role: UserRole.BUSINESS_OWNER,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: tenant.id,
          userId: owner.id,
          action: 'TENANT_REGISTERED',
          entity: 'Tenant',
          entityId: tenant.id,
        },
      });

      return { tenant, branch, owner };
    });

    const tokens = await this.issueTokens(result.owner);
    return {
      tenant: { id: result.tenant.id, name: result.tenant.name, slug: result.tenant.slug },
      branch: { id: result.branch.id, name: result.branch.name, code: result.branch.code },
      user: {
        id: result.owner.id,
        email: result.owner.email,
        fullName: result.owner.fullName,
        role: result.owner.role,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: dto.email.toLowerCase(),
        isActive: true,
        tenant: {
          isActive: true,
          ...(dto.tenantSlug ? { slug: dto.tenantSlug } : {}),
        },
      },
    });

    if (!user || !this.verifySecret(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.issueTokens(user);
    return {
      user: {
        id: user.id,
        tenantId: user.tenantId,
        branchId: user.branchId,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
      });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || !user.isActive || !user.refreshTokenHash) {
        throw new UnauthorizedException('Invalid refresh session');
      }
      if (!this.verifySecret(refreshToken, user.refreshTokenHash)) {
        throw new UnauthorizedException('Refresh token mismatch');
      }
      return this.issueTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
