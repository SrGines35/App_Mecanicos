import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MechanicsController } from './mechanics.controller';
import { MechanicsService } from './mechanics.service';
import { MechanicProfile } from './entities/mechanic.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MechanicProfile])],
  controllers: [MechanicsController],
  providers: [MechanicsService],
  exports: [MechanicsService, TypeOrmModule],
})
export class MechanicsModule {}