import { IsString, IsNumber, IsOptional, IsEnum } from 'class-validator';
import { EstadoMecanico } from '../entities/mechanic.entity';

export class CreateMechanicDto {
  @IsString()
  userId!: string;

  @IsString()
  nombreTaller!: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsString()
  @IsOptional()
  zonaTrabajo?: string;

  @IsString()
  telefono!: string;

  @IsString()
  direccion!: string;

  @IsNumber()
  latitud!: number;

  @IsNumber()
  longitud!: number;

  @IsEnum(EstadoMecanico)
  @IsOptional()
  estado?: EstadoMecanico;
}