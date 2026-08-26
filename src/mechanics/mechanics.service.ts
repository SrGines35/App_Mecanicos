import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MechanicProfile } from './entities/mechanic-profile.entity';
import { CreateMechanicProfileDto } from './dto/create-mechanic-profile.dto';
import { UpdateMechanicProfileDto } from './dto/update-mechanic-profile.dto';
import { NearbyQueryDto } from './dto/nearby-query.dto';
import { DisponibilidadEstado } from '../common/enums/disponibilidad.enum';

export interface PerfilMecanicoResponse {
  usuarioId: string;

  nombre?: string;
  telefono?: string;

  descripcion: string;
  latitud: number;
  longitud: number;
  zonaTrabajo: string;

  estado: DisponibilidadEstado;
  calificacion: number | null;
}

export interface MechanicNearby {
  usuarioId: string;

  nombre?: string;
  telefono?: string;

  descripcion: string;
  latitud: number;
  longitud: number;
  zonaTrabajo: string;

  estado: DisponibilidadEstado;
  calificacion: number | null;

  distanciaKm: number;
}

@Injectable()
export class MechanicsService {
  private readonly logger = new Logger(
    MechanicsService.name,
  );

  constructor(
    @InjectRepository(MechanicProfile)
    private readonly mechanicRepository: Repository<MechanicProfile>,
  ) {}

  /**
   * Convierte la entidad de TypeORM
   * al modelo que consume Angular.
   */
  private toResponse(
    profile: MechanicProfile,
  ): PerfilMecanicoResponse {
    const [
      longitud,
      latitud,
    ] = profile.ubicacion.coordinates;

    return {
      usuarioId: profile.userId,

      nombre: profile.user?.nombre,
      telefono: profile.user?.telefono,

      descripcion: profile.descripcion,

      latitud,
      longitud,

      zonaTrabajo: profile.zonaTrabajo,

      estado: profile.estadoDisponibilidad,

      calificacion:
        profile.calificacionPromedio !== null &&
        profile.calificacionPromedio !== undefined
          ? Number(profile.calificacionPromedio)
          : null,
    };
  }

  async createProfile(
    userId: string,
    dto: CreateMechanicProfileDto,
  ): Promise<PerfilMecanicoResponse> {
    this.logger.log(
      `Creando perfil de mecánico userId=${userId}`,
    );

    const existente =
      await this.mechanicRepository.findOne({
        where: { userId },
      });

    if (existente) {
      throw new ConflictException(
        'Este usuario ya tiene un perfil de mecánico',
      );
    }

    const profile =
      this.mechanicRepository.create({
        userId,

        descripcion:
          dto.descripcion,

        zonaTrabajo:
          dto.zonaTrabajo,

        estadoDisponibilidad:
          DisponibilidadEstado.NO_DISPONIBLE,

        ubicacion: {
          type: 'Point',

          coordinates: [
            dto.longitud,
            dto.latitud,
          ],
        },
      });

    const savedProfile =
      await this.mechanicRepository.save(
        profile,
      );

    const profileWithUser =
      await this.mechanicRepository.findOne({
        where: {
          id: savedProfile.id,
        },
        relations: {
          user: true,
        },
      });

    if (!profileWithUser) {
      throw new NotFoundException(
        'No se pudo recuperar el perfil creado',
      );
    }

    return this.toResponse(
      profileWithUser,
    );
  }

  async findByUserId(
    userId: string,
  ): Promise<PerfilMecanicoResponse> {
    const profile =
      await this.mechanicRepository.findOne({
        where: { userId },
        relations: {
          user: true,
        },
      });

    if (!profile) {
      throw new NotFoundException(
        'Este usuario todavía no tiene perfil de mecánico',
      );
    }

    return this.toResponse(profile);
  }

  async findOne(
    id: string,
  ): Promise<PerfilMecanicoResponse> {
    const profile =
      await this.mechanicRepository.findOne({
        where: { id },
        relations: {
          user: true,
        },
      });

    if (!profile) {
      throw new NotFoundException(
        'Mecánico no encontrado',
      );
    }

    return this.toResponse(profile);
  }

  async update(
    userId: string,
    dto: UpdateMechanicProfileDto,
  ): Promise<PerfilMecanicoResponse> {
    const profile =
      await this.mechanicRepository.findOne({
        where: { userId },
        relations: {
          user: true,
        },
      });

    if (!profile) {
      throw new NotFoundException(
        'Este usuario todavía no tiene perfil de mecánico',
      );
    }

    if (
      dto.descripcion !== undefined
    ) {
      profile.descripcion =
        dto.descripcion;
    }

    if (
      dto.zonaTrabajo !== undefined
    ) {
      profile.zonaTrabajo =
        dto.zonaTrabajo;
    }

    if (
      dto.estadoDisponibilidad !==
      undefined
    ) {
      profile.estadoDisponibilidad =
        dto.estadoDisponibilidad;
    }

    if (
      dto.latitud !== undefined &&
      dto.longitud !== undefined
    ) {
      profile.ubicacion = {
        type: 'Point',

        coordinates: [
          dto.longitud,
          dto.latitud,
        ],
      };
    }

    const updatedProfile =
      await this.mechanicRepository.save(
        profile,
      );

    return this.toResponse(
      updatedProfile,
    );
  }

  async findNearby(
    query: NearbyQueryDto,
  ): Promise<MechanicNearby[]> {
    const radio =
      query.radio ?? 5000;

    this.logger.log(
      `Buscando mecánicos cercanos ` +
        `lat=${query.lat} ` +
        `lng=${query.lng} ` +
        `radio=${radio}m`,
    );

    const resultados =
      await this.mechanicRepository
        .createQueryBuilder('mp')

        .leftJoin(
          'mp.user',
          'user',
        )

        .select(
          'mp.user_id',
          'usuarioId',
        )

        .addSelect(
          'user.nombre',
          'nombre',
        )

        .addSelect(
          'user.telefono',
          'telefono',
        )

        .addSelect(
          'mp.descripcion',
          'descripcion',
        )

        .addSelect(
          'mp.zona_trabajo',
          'zonaTrabajo',
        )

        .addSelect(
          'ST_Y(mp.ubicacion::geometry)',
          'latitud',
        )

        .addSelect(
          'ST_X(mp.ubicacion::geometry)',
          'longitud',
        )

        .addSelect(
          'mp.estado_disponibilidad',
          'estado',
        )

        .addSelect(
          'mp.calificacion_promedio',
          'calificacion',
        )

        .addSelect(
          `ST_Distance(
            mp.ubicacion,
            ST_SetSRID(
              ST_MakePoint(:lng, :lat),
              4326
            )::geography
          ) / 1000`,
          'distanciaKm',
        )

        .where(
          'mp.estado_disponibilidad = :estado',
          {
            estado:
              DisponibilidadEstado.DISPONIBLE,
          },
        )

        .andWhere(
          `ST_DWithin(
            mp.ubicacion,
            ST_SetSRID(
              ST_MakePoint(:lng, :lat),
              4326
            )::geography,
            :radio
          )`,
        )

        .setParameters({
          lat: query.lat,
          lng: query.lng,
          radio,
        })

        .orderBy(
          'distanciaKm',
          'ASC',
        )

        .limit(20)

        .getRawMany();

    return resultados.map(
      (mecanico) => ({
        usuarioId:
          mecanico.usuarioId,

        nombre:
          mecanico.nombre,

        telefono:
          mecanico.telefono,

        descripcion:
          mecanico.descripcion ?? '',

        latitud:
          Number(mecanico.latitud),

        longitud:
          Number(mecanico.longitud),

        zonaTrabajo:
          mecanico.zonaTrabajo ?? '',

        estado:
          mecanico.estado,

        calificacion:
          mecanico.calificacion !== null
            ? Number(
                mecanico.calificacion,
              )
            : null,

        distanciaKm:
          Number(
            mecanico.distanciaKm,
          ),
      }),
    );
  }
}
