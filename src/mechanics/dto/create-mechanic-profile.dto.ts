import { Type } from 'class-transformer';
import {
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateMechanicProfileDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre del negocio es obligatorio' })
  @MaxLength(150)
  nombreNegocio!: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @Type(() => Number)
  @IsLatitude({ message: 'Latitud inválida' })
  latitud!: number;

  @Type(() => Number)
  @IsLongitude({ message: 'Longitud inválida' })
  longitud!: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string;

  @IsOptional()
  @IsObject()
  horario?: Record<string, string>;
}
