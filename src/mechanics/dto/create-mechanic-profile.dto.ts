import { Type } from 'class-transformer';

import {
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateMechanicProfileDto {
  @IsString()
  @IsNotEmpty({
    message: 'La descripción es obligatoria',
  })
  @MaxLength(200)
  descripcion!: string;

  @IsString()
  @IsNotEmpty({
    message: 'La zona de trabajo es obligatoria',
  })
  @MaxLength(255)
  zonaTrabajo!: string;

  @Type(() => Number)
  @IsLatitude({
    message: 'Latitud inválida',
  })
  latitud!: number;

  @Type(() => Number)
  @IsLongitude({
    message: 'Longitud inválida',
  })
  longitud!: number;
}
