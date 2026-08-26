import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1787469524331 implements MigrationInterface {
  name = 'InitialSchema1787469524331';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."users_role_enum"
      AS ENUM('cliente', 'mecanico', 'admin')
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "nombre" character varying(120) NOT NULL,
        "correo" character varying(150) NOT NULL,
        "telefono" character varying(20) NOT NULL,
        "password_hash" character varying NOT NULL,
        "role" "public"."users_role_enum" NOT NULL DEFAULT 'cliente',
        "activo" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),

        CONSTRAINT "UQ_d3cf8c651c0e94ea522b61ca3ac"
          UNIQUE ("correo"),

        CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433"
          PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."mechanic_profiles_estado_disponibilidad_enum"
      AS ENUM('disponible', 'ocupado', 'no_disponible')
    `);

    await queryRunner.query(`
      CREATE TABLE "mechanic_profiles" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL,
        "descripcion" text NOT NULL,
        "zona_trabajo" character varying(255) NOT NULL,
        "ubicacion" geography(Point,4326) NOT NULL,
        "estado_disponibilidad"
          "public"."mechanic_profiles_estado_disponibilidad_enum"
          NOT NULL DEFAULT 'no_disponible',
        "calificacion_promedio" numeric(2,1) NOT NULL DEFAULT '0',
        "total_resenas" integer NOT NULL DEFAULT '0',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),

        CONSTRAINT "REL_410bc16a670b01fcdda56e93e5"
          UNIQUE ("user_id"),

        CONSTRAINT "PK_e4f12bf6d2a540ac77a6d81d4e2"
          PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_5192d8f48ac2a19aad7a548e62"
      ON "mechanic_profiles"
      USING gist ("ubicacion")
    `);

    await queryRunner.query(`
      ALTER TABLE "mechanic_profiles"
      ADD CONSTRAINT "FK_410bc16a670b01fcdda56e93e5c"
      FOREIGN KEY ("user_id")
      REFERENCES "users"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "mechanic_profiles"
      DROP CONSTRAINT "FK_410bc16a670b01fcdda56e93e5c"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."IDX_5192d8f48ac2a19aad7a548e62"
    `);

    await queryRunner.query(`
      DROP TABLE "mechanic_profiles"
    `);

    await queryRunner.query(`
      DROP TYPE "public"."mechanic_profiles_estado_disponibilidad_enum"
    `);

    await queryRunner.query(`
      DROP TABLE "users"
    `);

    await queryRunner.query(`
      DROP TYPE "public"."users_role_enum"
    `);
  }
}
