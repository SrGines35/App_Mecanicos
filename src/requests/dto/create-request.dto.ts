import {
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateRequestDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  @MaxLength(60)
  vehiculo!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(300)
  descripcionFalla!: string;

  @IsLatitude()
  latitudOrigen!: number;

  @IsLongitude()
  longitudOrigen!: number;
}
