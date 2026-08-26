import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';
import { EstadoSolicitud } from '../../common/enums/request-status.enum';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

@Entity('solicitudes')
export class Request {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'usuario_id',
  })
  usuario!: User;

  @Column({
    name: 'usuario_id',
    type: 'uuid',
  })
  usuarioId!: string;

  @ManyToOne(() => User, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({
    name: 'mecanico_id',
  })
  mecanico!: User | null;

  @Column({
    name: 'mecanico_id',
    type: 'uuid',
    nullable: true,
  })
  mecanicoId!: string | null;

  @Column({
    type: 'varchar',
    length: 60,
  })
  vehiculo!: string;

  @Column({
    name: 'descripcion_falla',
    type: 'text',
  })
  descripcionFalla!: string;

  @Index({ spatial: true })
  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  ubicacion!: GeoPoint;

  @Column({
    type: 'enum',
    enum: EstadoSolicitud,
    default: EstadoSolicitud.PENDIENTE,
  })
  estado!: EstadoSolicitud;

  @Column({
    name: 'costo_piezas',
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
  })
  costoPiezas!: number;

  @Column({
    name: 'costo_mano_obra',
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
  })
  costoManoObra!: number;

  @Column({
    name: 'tarifa_app',
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
  })
  tarifaApp!: number;

  @Column({
    type: 'numeric',
    precision: 2,
    scale: 1,
    nullable: true,
  })
  calificacion!: number | null;

  @CreateDateColumn({
    name: 'fecha_creacion',
  })
  fechaCreacion!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt!: Date;
}
