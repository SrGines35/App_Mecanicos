import { PartialType } from '@nestjs/mapped-types';
import {
  IsEnum,
  IsOptional,
} from 'class-validator';

import { CreateMechanicProfileDto } from './create-mechanic-profile.dto';
import { DisponibilidadEstado } from '../../common/enums/disponibilidad.enum';

export class UpdateMechanicProfileDto extends PartialType(
  CreateMechanicProfileDto,
) {
  @IsOptional()
  @IsEnum(DisponibilidadEstado)
  estadoDisponibilidad?: DisponibilidadEstado;
}
