import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RequestsController } from './requests.controller';
import { RequestsService } from './requests.service';
import { Request } from './entities/request.entity';
import { MechanicProfile } from '../mechanics/entities/mechanic-profile.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Request, MechanicProfile]),
  ],
  controllers: [RequestsController],
  providers: [RequestsService],
  exports: [RequestsService],
})
export class RequestsModule {}
