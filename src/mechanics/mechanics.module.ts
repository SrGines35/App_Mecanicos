import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MechanicProfile } from './entities/mechanic-profile.entity';
import { MechanicsService } from './mechanics.service';
import { MechanicsController } from './mechanics.controller';
import { Request } from '../requests/entities/request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MechanicProfile, Request])],
  controllers: [MechanicsController],
  providers: [MechanicsService],
  exports: [MechanicsService],
})
export class MechanicsModule {}
