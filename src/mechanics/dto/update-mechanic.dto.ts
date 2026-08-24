import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';

import { CreateMechanicDto } from './create-mechanic.dto';
import { EstadoMecanico } from '../entities/mechanic.entity';

export class UpdateMechanicDto extends PartialType(CreateMechanicDto) {
  @IsOptional()
  @IsEnum(EstadoMecanico, {
    message: 'El estado debe ser disponible o no_disponible',
  })
  estado?: EstadoMecanico;
}