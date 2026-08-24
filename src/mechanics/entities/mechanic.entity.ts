import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

export enum EstadoMecanico {
  DISPONIBLE = 'disponible',
  OCUPADO = 'ocupado',
  NO_DISPONIBLE = 'no_disponible',
}

@Entity('mechanic_profiles')
export class MechanicProfile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToOne(() => User, (user) => user.mechanicProfile, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'user_id', unique: true })
  userId!: string;

  @Column({ name: 'nombre_taller', length: 150 })
  nombreTaller!: string;

  @Column({ type: 'text', nullable: true })
  descripcion?: string;

  @Column({ name: 'zona_trabajo', nullable: true })
  zonaTrabajo?: string;

  @Column({ length: 20 })
  telefono!: string;

  @Column({ length: 255 })
  direccion!: string;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  ubicacion!: {
    type: 'Point';
    coordinates: [number, number]; // [longitud, latitud]
  };

  @Column({
    type: 'enum',
    enum: EstadoMecanico,
    default: EstadoMecanico.NO_DISPONIBLE,
  })
  estado!: EstadoMecanico;

  @Column({
    name: 'calificacion_promedio',
    type: 'decimal',
    precision: 3,
    scale: 2,
    default: 5.0,
  })
  calificacionPromedio!: number;

  @Column({
    name: 'total_resenas',
    default: 0,
  })
  totalResenas!: number;

  @Column({ default: true })
  activo!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}