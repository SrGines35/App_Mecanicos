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

export interface MechanicNearby {
  id: string;
  nombreNegocio: string;
  calificacionPromedio: number;
  distanciaMetros: number;
}

@Injectable()
export class MechanicsService {
  private readonly logger = new Logger(MechanicsService.name);

  constructor(
    @InjectRepository(MechanicProfile)
    private readonly mechanicRepository: Repository<MechanicProfile>,
  ) {}

  async createProfile(
    userId: string,
    dto: CreateMechanicProfileDto,
  ): Promise<MechanicProfile> {
    this.logger.log(
      `Creando perfil de mecánico para userId=${userId}`,
    );

    this.logger.debug(
      `Coordenadas recibidas: lat=${dto.latitud}, lng=${dto.longitud}`,
    );

    const existente = await this.mechanicRepository.findOne({
      where: { userId },
    });

    this.logger.debug(
      `Perfil existente: ${existente ? 'SÍ' : 'NO'}`,
    );

    if (existente) {
      this.logger.warn(
        `El usuario ${userId} ya tiene un perfil de mecánico`,
      );

      throw new ConflictException(
        'Este usuario ya tiene un perfil de taller',
      );
    }

    const profile = this.mechanicRepository.create({
      userId,
      nombreNegocio: dto.nombreNegocio,
      descripcion: dto.descripcion,
      direccion: dto.direccion,
      horario: dto.horario,
      ubicacion: {
        type: 'Point',
        coordinates: [
          dto.longitud,
          dto.latitud,
        ],
      },
    });

    this.logger.debug(
      `Perfil creado en memoria: ${JSON.stringify({
        userId: profile.userId,
        nombreNegocio: profile.nombreNegocio,
        ubicacion: profile.ubicacion,
      })}`,
    );

    try {
      const savedProfile =
        await this.mechanicRepository.save(profile);

      this.logger.log(
        `Perfil guardado correctamente. profileId=${savedProfile.id}`,
      );

      return savedProfile;
    } catch (error) {
      this.logger.error(
        'Error al guardar el perfil del mecánico',
        error instanceof Error ? error.stack : String(error),
      );

      throw error;
    }
  }

  async findByUserId(userId: string): Promise<MechanicProfile> {
    this.logger.debug(
      `Buscando perfil para userId=${userId}`,
    );

    const profile = await this.mechanicRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      this.logger.warn(
        `No existe perfil para userId=${userId}`,
      );

      throw new NotFoundException(
        'Este usuario todavía no tiene perfil de taller',
      );
    }

    this.logger.debug(
      `Perfil encontrado: profileId=${profile.id}`,
    );

    return profile;
  }

  async findOne(id: string): Promise<MechanicProfile> {
    this.logger.debug(
      `Buscando mechanicProfile id=${id}`,
    );

    const profile = await this.mechanicRepository.findOne({
      where: { id },
    });

    if (!profile) {
      this.logger.warn(
        `Taller no encontrado: id=${id}`,
      );

      throw new NotFoundException(
        'Taller no encontrado',
      );
    }

    this.logger.debug(
      `Taller encontrado: ${profile.nombreNegocio}`,
    );

    return profile;
  }

  async update(
    userId: string,
    dto: UpdateMechanicProfileDto,
  ): Promise<MechanicProfile> {
    this.logger.log(
      `Actualizando perfil para userId=${userId}`,
    );

    const profile = await this.findByUserId(userId);

    this.logger.debug(
      `Perfil encontrado: ${profile.id}`,
    );

    if (dto.nombreNegocio !== undefined) {
      this.logger.debug(
        `Actualizando nombreNegocio`,
      );

      profile.nombreNegocio = dto.nombreNegocio;
    }

    if (dto.descripcion !== undefined) {
      this.logger.debug(
        `Actualizando descripcion`,
      );

      profile.descripcion = dto.descripcion;
    }

    if (dto.direccion !== undefined) {
      this.logger.debug(
        `Actualizando direccion`,
      );

      profile.direccion = dto.direccion;
    }

    if (dto.horario !== undefined) {
      this.logger.debug(
        `Actualizando horario`,
      );

      profile.horario = dto.horario;
    }

    if (dto.estadoDisponibilidad !== undefined) {
      this.logger.debug(
        `Actualizando estadoDisponibilidad=${dto.estadoDisponibilidad}`,
      );

      profile.estadoDisponibilidad =
        dto.estadoDisponibilidad;
    }

    if (
      dto.latitud !== undefined &&
      dto.longitud !== undefined
    ) {
      this.logger.debug(
        `Actualizando ubicación: lat=${dto.latitud}, lng=${dto.longitud}`,
      );

      profile.ubicacion = {
        type: 'Point',
        coordinates: [
          dto.longitud,
          dto.latitud,
        ],
      };
    }

    try {
      const updatedProfile =
        await this.mechanicRepository.save(profile);

      this.logger.log(
        `Perfil actualizado correctamente: ${updatedProfile.id}`,
      );

      return updatedProfile;
    } catch (error) {
      this.logger.error(
        'Error al actualizar perfil',
        error instanceof Error ? error.stack : String(error),
      );

      throw error;
    }
  }

  async findNearby(
    query: NearbyQueryDto,
  ): Promise<MechanicNearby[]> {
    const radio = query.radio ?? 5000;

    this.logger.log(
      `Buscando mecánicos cercanos: lat=${query.lat}, lng=${query.lng}, radio=${radio}m`,
    );

    try {
      const resultados =
        await this.mechanicRepository
          .createQueryBuilder('mp')
          .select('mp.id', 'id')
          .addSelect(
            'mp.nombre_negocio',
            'nombreNegocio',
          )
          .addSelect(
            'mp.calificacion_promedio',
            'calificacionPromedio',
          )
          .addSelect(
            'ST_Distance(mp.ubicacion, ST_MakePoint(:lng, :lat)::geography)',
            'distanciaMetros',
          )
          .where(
            'mp.estado_disponibilidad = :estado',
            {
              estado:
                DisponibilidadEstado.DISPONIBLE,
            },
          )
          .andWhere(
            'ST_DWithin(mp.ubicacion, ST_MakePoint(:lng, :lat)::geography, :radio)',
          )
          .orderBy(
            '"distanciaMetros"',
            'ASC',
          )
          .setParameters({
            lat: query.lat,
            lng: query.lng,
            radio,
          })
          .limit(20)
          .getRawMany<MechanicNearby>();

      this.logger.log(
        `Mecánicos encontrados: ${resultados.length}`,
      );

      this.logger.debug(
        `Resultados: ${JSON.stringify(resultados)}`,
      );

      return resultados;
    } catch (error) {
      this.logger.error(
        'Error ejecutando búsqueda de mecánicos cercanos',
        error instanceof Error ? error.stack : String(error),
      );

      throw error;
    }
  }
}