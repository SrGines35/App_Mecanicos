import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';
import { DisponibilidadEstado } from '../../common/enums/disponibilidad.enum';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

@Entity('mechanic_profiles')
export class MechanicProfile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'nombre_negocio', length: 150 })
  nombreNegocio!: string;

  @Column({ type: 'text', nullable: true })
  descripcion?: string;

  @Index({ spatial: true })
  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  ubicacion!: GeoPoint;

  @Column({ length: 255, nullable: true })
  direccion?: string;

  @Column({ type: 'jsonb', nullable: true })
  horario?: Record<string, string>;

  @Column({
    name: 'estado_disponibilidad',
    type: 'enum',
    enum: DisponibilidadEstado,
    default: DisponibilidadEstado.CERRADO,
  })
  estadoDisponibilidad!: DisponibilidadEstado;

  @Column({
    name: 'calificacion_promedio',
    type: 'numeric',
    precision: 2,
    scale: 1,
    default: 0,
  })
  calificacionPromedio!: number;

  @Column({ name: 'total_resenas', default: 0 })
  totalResenas!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
