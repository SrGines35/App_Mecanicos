import { IsNumber, Min } from 'class-validator';

export class UpdateRequestCostsDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  costoPiezas!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  costoManoObra!: number;
}
