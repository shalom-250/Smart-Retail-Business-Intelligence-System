import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AIAlertStatus } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Analytics & AI Alerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get tenant-wide business KPIs (FR-074, FR-077)' })
  async getOverview(@CurrentUser() user: AuthenticatedUser) {
    const [salesAgg, branchCount, openAlerts] = await Promise.all([
      this.prisma.sale.aggregate({
        where: { tenantId: user.tenantId },
        _sum: { totalRwf: true },
        _count: { id: true },
      }),
      this.prisma.branch.count({ where: { tenantId: user.tenantId, isActive: true } }),
      this.prisma.aIAlert.count({
        where: { tenantId: user.tenantId, status: { not: AIAlertStatus.ACKNOWLEDGED } },
      }),
    ]);

    return {
      totalRevenueRwf: Number(salesAgg._sum.totalRwf ?? 0),
      totalOrders: salesAgg._count.id,
      activeBranches: branchCount,
      openAiAlerts: openAlerts,
    };
  }

  @Get('ai-alerts')
  @ApiOperation({ summary: 'List AI-generated sales and inventory anomaly alerts (FR-091)' })
  getAiAlerts(@CurrentUser() user: AuthenticatedUser) {
    return this.prisma.aIAlert.findMany({
      where: { tenantId: user.tenantId },
      include: { branch: true },
      orderBy: { detectedAt: 'desc' },
    });
  }

  @Patch('ai-alerts/:id/acknowledge')
  @ApiOperation({ summary: 'Acknowledge an AI alert after human review (FR-091, BR-101)' })
  acknowledgeAlert(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.prisma.aIAlert.updateMany({
      where: { id, tenantId: user.tenantId },
      data: {
        status: AIAlertStatus.ACKNOWLEDGED,
        reviewedAt: new Date(),
      },
    });
  }
}
