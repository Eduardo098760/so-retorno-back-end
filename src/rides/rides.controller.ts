import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { RidesService } from './rides.service';

@Controller('rides')
export class RidesController {
  constructor(private ridesService: RidesService) {}

  @Post('create')
  create(@Body('clientId') clientId: number) {
    return this.ridesService.create(clientId);
  }

  @Post(':id/accept')
  accept(@Param('id') id: string, @Body('driverId') driverId: number) {
    return this.ridesService.accept(+id, driverId);
  }

  @Post(':id/complete')
  complete(@Param('id') id: string) {
    return this.ridesService.complete(+id);
  }

  @Get()
  findAll() {
    return this.ridesService.findAll();
  }
}
