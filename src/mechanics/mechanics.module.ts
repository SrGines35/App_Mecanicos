import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MechanicProfile } from './entities/mechanic-profile.entity';
import { MechanicsService } from './mechanics.service';
import { MechanicsController } from './mechanics.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MechanicProfile])],
  controllers: [MechanicsController],
  providers: [MechanicsService],
  exports: [MechanicsService],
})
export class MechanicsModule {}
