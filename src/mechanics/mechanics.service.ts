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
import { Request } from '../requests/entities/request.entity';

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
  totalResenas: number;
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
  totalResenas: number;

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

    @InjectRepository(Request)
    private readonly requestsRepository: Repository<Request>,
  ) {}

  /**
   * Convierte el perfil de TypeORM
   * al modelo que consume Angular.
   */
  private async toResponse(
    profile: MechanicProfile,
  ): Promise<PerfilMecanicoResponse> {
    const [longitud, latitud] =
      profile.ubicacion.coordinates;

    const {
      calificacion,
      totalResenas,
    } = await this.obtenerCalificacion(profile.userId);

    return {
      usuarioId: profile.userId,

      nombre: profile.user?.nombre,
      telefono: profile.user?.telefono,

      descripcion: profile.descripcion,

      latitud,
      longitud,

      zonaTrabajo: profile.zonaTrabajo,

      estado: profile.estadoDisponibilidad,

      calificacion,
      totalResenas,
    };
  }

  /**
   * Obtiene el promedio y total de calificaciones
   * realizadas al mecánico mediante solicitudes completadas.
   */
  private async obtenerCalificacion(
    mecanicoId: string,
  ): Promise<{
    calificacion: number | null;
    totalResenas: number;
  }> {
    const resultado = await this.requestsRepository
      .createQueryBuilder('solicitud')
      .select(
        'AVG(solicitud.calificacion)',
        'promedio',
      )
      .addSelect(
        'COUNT(solicitud.calificacion)',
        'total',
      )
      .where(
        'solicitud.mecanico_id = :mecanicoId',
        { mecanicoId },
      )
      .andWhere(
        'solicitud.calificacion IS NOT NULL',
      )
      .andWhere(
        'solicitud.estado = :estado',
        {
          estado: 'completada',
        },
      )
      .getRawOne<{
        promedio: string | null;
        total: string;
      }>();

    const totalResenas = Number(
      resultado?.total ?? 0,
    );

    if (!resultado || totalResenas === 0) {
      return {
        calificacion: null,
        totalResenas: 0,
      };
    }

    return {
      calificacion: Number(
        Number(resultado.promedio).toFixed(1),
      ),
      totalResenas,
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

        descripcion: dto.descripcion,

        zonaTrabajo: dto.zonaTrabajo,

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

    if (dto.descripcion !== undefined) {
      profile.descripcion =
        dto.descripcion;
    }

    if (dto.zonaTrabajo !== undefined) {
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
    const radio = query.radio ?? 5000;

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

        // Promedio de calificaciones del mecánico.
        .addSelect(
          `(SELECT AVG(s.calificacion)
            FROM solicitudes s
            WHERE s.mecanico_id = mp.user_id
              AND s.calificacion IS NOT NULL
              AND s.estado = 'completada')`,
          'calificacion',
        )

        // Total de reseñas del mecánico.
        .addSelect(
          `(SELECT COUNT(s.calificacion)
            FROM solicitudes s
            WHERE s.mecanico_id = mp.user_id
              AND s.calificacion IS NOT NULL
              AND s.estado = 'completada')`,
          'totalResenas',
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
      (mecanico) => {
        const totalResenas = Number(
          mecanico.totalResenas ?? 0,
        );

        return {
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
            totalResenas > 0 &&
            mecanico.calificacion !== null
              ? Number(
                  Number(
                    mecanico.calificacion,
                  ).toFixed(1),
                )
              : null,

          totalResenas,

          distanciaKm:
            Number(
              mecanico.distanciaKm,
            ),
        };
      },
    );
  }
}
