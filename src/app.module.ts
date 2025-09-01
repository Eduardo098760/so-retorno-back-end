import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RidesModule } from './rides/rides.module';
import { ExampleModule } from './example/example.module';
import { RetornosModule } from './retornos/retornos.module';
import { WhatsAppModule } from './whatsapp/whatsapp.module';
import { PrismaService } from './prisma.service';
import { AppController } from './app.controller';

@Module({
  imports: [
    AuthModule, 
    UsersModule, 
    RidesModule, 
    ExampleModule,
    RetornosModule,
    WhatsAppModule
  ],
  controllers: [AppController],
  providers: [PrismaService],
})
export class AppModule {}
