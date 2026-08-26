import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Request } from './entities/request.entity';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestStatusDto } from './dto/update-request-status.dto';
import { UpdateRequestCostsDto } from './dto/update-request-costs.dto';
import { RateRequestDto } from './dto/rate-request.dto';

import { EstadoSolicitud } from '../common/enums/request-status.enum';
import { User } from '../users/entities/user.entity';
import { Role } from '../common/enums/role.enum/role.enum';

const PORCENTAJE_APP = 0.1;

export interface RequestResponse {
  id: string;
  usuarioId: string;
  mecanicoId: string | null;

  cliente: {
    nombre: string;
    telefono: string;
  };

  vehiculo: string;
  descripcionFalla: string;

  latitudOrigen: number;
  longitudOrigen: number;

  estado: EstadoSolicitud;

  costoPiezas: number;
  costoManoObra: number;
  tarifaApp: number;

  fechaCreacion: Date;

  calificacion: number | null;
}

@Injectable()
export class RequestsService {
  constructor(
    @InjectRepository(Request)
    private readonly requestsRepository: Repository<Request>,
  ) {}

  async crear(
    usuario: User,
    createRequestDto: CreateRequestDto,
  ): Promise<RequestResponse> {
    const solicitudActiva =
      await this.requestsRepository.findOne({
        where: {
          usuarioId: usuario.id,
          estado: EstadoSolicitud.PENDIENTE,
        },
      });

    if (solicitudActiva) {
      throw new BadRequestException(
        'Ya tienes una solicitud pendiente',
      );
    }

    const solicitud = this.requestsRepository.create({
      usuarioId: usuario.id,
      mecanicoId: null,

      vehiculo: createRequestDto.vehiculo.trim(),
      descripcionFalla:
        createRequestDto.descripcionFalla.trim(),

      ubicacion: {
        type: 'Point',
        coordinates: [
          createRequestDto.longitudOrigen,
          createRequestDto.latitudOrigen,
        ],
      },

      estado: EstadoSolicitud.PENDIENTE,

      costoPiezas: 0,
      costoManoObra: 0,
      tarifaApp: 0,
      calificacion: null,
    });

    const guardada =
      await this.requestsRepository.save(solicitud);

    const completa =
      await this.obtenerEntidadPorId(guardada.id);

    return this.transformarSolicitud(completa);
  }

  async listarMias(
    usuario: User,
  ): Promise<RequestResponse[]> {
    const solicitudes =
      await this.requestsRepository.find({
        where: {
          usuarioId: usuario.id,
        },
        relations: {
          usuario: true,
          mecanico: true,
        },
        order: {
          fechaCreacion: 'DESC',
        },
      });

    return solicitudes.map((solicitud) =>
      this.transformarSolicitud(solicitud),
    );
  }

  async listar(): Promise<RequestResponse[]> {
    const solicitudes =
      await this.requestsRepository.find({
        relations: {
          usuario: true,
          mecanico: true,
        },
        order: {
          fechaCreacion: 'DESC',
        },
      });

    return solicitudes.map((solicitud) =>
      this.transformarSolicitud(solicitud),
    );
  }

  async obtenerPorId(
    id: string,
  ): Promise<RequestResponse> {
    const solicitud =
      await this.obtenerEntidadPorId(id);

    return this.transformarSolicitud(solicitud);
  }

  async cambiarEstado(
    id: string,
    usuario: User,
    dto: UpdateRequestStatusDto,
  ): Promise<RequestResponse> {
    const solicitud =
      await this.obtenerEntidadPorId(id);

    this.validarPermisoEstado(
      solicitud,
      usuario,
      dto.estado,
    );

    if (
      solicitud.estado === EstadoSolicitud.COMPLETADA ||
      solicitud.estado === EstadoSolicitud.CANCELADA ||
      solicitud.estado === EstadoSolicitud.RECHAZADA
    ) {
      throw new BadRequestException(
        'La solicitud ya terminó y no puede cambiar de estado',
      );
    }

    if (dto.estado === EstadoSolicitud.ACEPTADA) {
      if (solicitud.mecanicoId !== null) {
        throw new BadRequestException(
          'Esta solicitud ya fue tomada por otro mecánico',
        );
      }

      solicitud.mecanicoId = usuario.id;
    }

    solicitud.estado = dto.estado;

    const actualizada =
      await this.requestsRepository.save(solicitud);

    const completa =
      await this.obtenerEntidadPorId(actualizada.id);

    return this.transformarSolicitud(completa);
  }

  async guardarCostos(
    id: string,
    usuario: User,
    dto: UpdateRequestCostsDto,
  ): Promise<RequestResponse> {
    const solicitud =
      await this.obtenerEntidadPorId(id);

    this.validarMecanico(solicitud, usuario);

    if (
      solicitud.estado !== EstadoSolicitud.EN_PROCESO &&
      solicitud.estado !== EstadoSolicitud.COMPLETADA
    ) {
      throw new BadRequestException(
        'Los costos solo pueden modificarse durante el servicio',
      );
    }

    solicitud.costoPiezas = dto.costoPiezas;
    solicitud.costoManoObra = dto.costoManoObra;

    solicitud.tarifaApp =
      Math.round(
        (dto.costoPiezas + dto.costoManoObra) *
          PORCENTAJE_APP *
          100,
      ) / 100;

    const actualizada =
      await this.requestsRepository.save(solicitud);

    const completa =
      await this.obtenerEntidadPorId(actualizada.id);

    return this.transformarSolicitud(completa);
  }

  async calificar(
    id: string,
    usuario: User,
    dto: RateRequestDto,
  ): Promise<RequestResponse> {
    const solicitud =
      await this.obtenerEntidadPorId(id);

    if (solicitud.usuarioId !== usuario.id) {
      throw new ForbiddenException(
        'No puedes calificar esta solicitud',
      );
    }

    if (
      solicitud.estado !==
      EstadoSolicitud.COMPLETADA
    ) {
      throw new BadRequestException(
        'Solo puedes calificar solicitudes completadas',
      );
    }

    if (solicitud.calificacion !== null) {
      throw new BadRequestException(
        'Esta solicitud ya fue calificada',
      );
    }

    solicitud.calificacion = dto.calificacion;

    const actualizada =
      await this.requestsRepository.save(solicitud);

    const completa =
      await this.obtenerEntidadPorId(actualizada.id);

    return this.transformarSolicitud(completa);
  }

  private async obtenerEntidadPorId(
    id: string,
  ): Promise<Request> {
    const solicitud =
      await this.requestsRepository.findOne({
        where: { id },
        relations: {
          usuario: true,
          mecanico: true,
        },
      });

    if (!solicitud) {
      throw new NotFoundException(
        'No encontramos esa solicitud',
      );
    }

    return solicitud;
  }

  /**
   * Adapta la entidad de PostgreSQL al contrato esperado por Angular.
   */
  private transformarSolicitud(
    solicitud: Request,
  ): RequestResponse {
    const [longitud, latitud] =
      solicitud.ubicacion.coordinates;

    return {
      id: solicitud.id,
      usuarioId: solicitud.usuarioId,
      mecanicoId: solicitud.mecanicoId,

      cliente: {
        nombre: solicitud.usuario.nombre,
        telefono: solicitud.usuario.telefono ?? '',
      },

      vehiculo: solicitud.vehiculo,
      descripcionFalla: solicitud.descripcionFalla,

      latitudOrigen: latitud,
      longitudOrigen: longitud,

      estado: solicitud.estado,

      costoPiezas: Number(solicitud.costoPiezas),
      costoManoObra: Number(solicitud.costoManoObra),
      tarifaApp: Number(solicitud.tarifaApp),

      fechaCreacion: solicitud.fechaCreacion,

      calificacion: solicitud.calificacion,
    };
  }

  private validarMecanico(
    solicitud: Request,
    usuario: User,
  ): void {
    if (solicitud.mecanicoId !== usuario.id) {
      throw new ForbiddenException(
        'No eres el mecánico asignado a esta solicitud',
      );
    }
  }

  private validarPermisoEstado(
    solicitud: Request,
    usuario: User,
    estado: EstadoSolicitud,
  ): void {
    const esCliente =
      solicitud.usuarioId === usuario.id;

    const esMecanico =
      solicitud.mecanicoId === usuario.id;

    if (estado === EstadoSolicitud.CANCELADA) {
      if (!esCliente) {
        throw new ForbiddenException(
          'Solo el cliente puede cancelar la solicitud',
        );
      }

      if (
        solicitud.estado !==
          EstadoSolicitud.PENDIENTE &&
        solicitud.estado !==
          EstadoSolicitud.ACEPTADA
      ) {
        throw new BadRequestException(
          'Esta solicitud ya no puede cancelarse',
        );
      }

      return;
    }

    if (estado === EstadoSolicitud.ACEPTADA) {
      if (usuario.role !== Role.MECANICO) {
        throw new ForbiddenException(
          'Solo un mecánico puede aceptar la solicitud',
        );
      }

      if (
        solicitud.estado !==
        EstadoSolicitud.PENDIENTE
      ) {
        throw new BadRequestException(
          'Solo se pueden aceptar solicitudes pendientes',
        );
      }

      if (solicitud.mecanicoId !== null) {
        throw new BadRequestException(
          'Esta solicitud ya fue tomada por otro mecánico',
        );
      }

      return;
    }

    if (estado === EstadoSolicitud.RECHAZADA) {
      if (usuario.role !== Role.MECANICO) {
        throw new ForbiddenException(
          'Solo un mecánico puede rechazar la solicitud',
        );
      }

      if (
        solicitud.estado !==
        EstadoSolicitud.PENDIENTE
      ) {
        throw new BadRequestException(
          'Solo se pueden rechazar solicitudes pendientes',
        );
      }

      return;
    }

    if (!esMecanico) {
      throw new ForbiddenException(
        'Solo el mecánico asignado puede actualizar el servicio',
      );
    }

    if (
      estado === EstadoSolicitud.EN_CAMINO &&
      solicitud.estado !==
        EstadoSolicitud.ACEPTADA
    ) {
      throw new BadRequestException(
        'La solicitud debe estar aceptada para iniciar el camino',
      );
    }

    if (
      estado === EstadoSolicitud.EN_PROCESO &&
      solicitud.estado !==
        EstadoSolicitud.EN_CAMINO
    ) {
      throw new BadRequestException(
        'El mecánico debe estar en camino antes de iniciar el servicio',
      );
    }

    if (
      estado === EstadoSolicitud.COMPLETADA &&
      solicitud.estado !==
        EstadoSolicitud.EN_PROCESO
    ) {
      throw new BadRequestException(
        'El servicio debe estar en proceso antes de completarse',
      );
    }
  }
}
