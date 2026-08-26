import { IsEnum } from 'class-validator';

import { EstadoSolicitud } from '../../common/enums/request-status.enum';

export class UpdateRequestStatusDto {
  @IsEnum(EstadoSolicitud)
  estado!: EstadoSolicitud;
}
