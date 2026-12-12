import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DEFAULT_CURRENCY } from '@srbis/config';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check API service health' })
  getHealth() {
    return {
      status: 'ok',
      service: 'srbis-api',
      currency: DEFAULT_CURRENCY,
      timestamp: new Date().toISOString(),
    };
  }
}
