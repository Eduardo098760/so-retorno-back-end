import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class RidesService {
  constructor(private prisma: PrismaService) {}

  create(clientId: number) {
    return this.prisma.ride.create({
      data: { clientId, status: 'solicitado' },
    });
  }

  accept(rideId: number, driverId: number) {
    return this.prisma.ride.update({
      where: { id: rideId },
      data: { driverId, status: 'aceito' },
    });
  }

  complete(rideId: number) {
    return this.prisma.ride.update({
      where: { id: rideId },
      data: { status: 'concluído' },
    });
  }

  findAll() {
    return this.prisma.ride.findMany({ include: { client: true, driver: true } });
  }
}
