import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('Health Check')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({
    summary: 'Cek status aplikasi',
    description: 'Endpoint sederhana untuk memastikan aplikasi berjalan.',
  })
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
