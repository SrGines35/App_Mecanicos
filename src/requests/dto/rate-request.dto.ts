import { IsInt, Max, Min } from 'class-validator';

export class RateRequestDto {
  @IsInt()
  @Min(1)
  @Max(5)
  calificacion!: number;
}
