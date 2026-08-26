import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRequests1787721787094 implements MigrationInterface {
    name = 'CreateRequests1787721787094'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."solicitudes_estado_enum" AS ENUM('pendiente', 'aceptada', 'en_camino', 'en_proceso', 'completada', 'cancelada', 'rechazada')`);
        await queryRunner.query(`CREATE TABLE "solicitudes" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "usuario_id" uuid NOT NULL, "mecanico_id" uuid, "vehiculo" character varying(60) NOT NULL, "descripcion_falla" text NOT NULL, "ubicacion" geography(Point,4326) NOT NULL, "estado" "public"."solicitudes_estado_enum" NOT NULL DEFAULT 'pendiente', "costo_piezas" numeric(10,2) NOT NULL DEFAULT '0', "costo_mano_obra" numeric(10,2) NOT NULL DEFAULT '0', "tarifa_app" numeric(10,2) NOT NULL DEFAULT '0', "calificacion" numeric(2,1), "fecha_creacion" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_8c7e99758c774b801853b538647" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_29f61e3a5b92c5a27bccc4a0ca" ON "solicitudes" USING gist ("ubicacion") `);
        await queryRunner.query(`ALTER TABLE "solicitudes" ADD CONSTRAINT "FK_42802d7cdc2a5197f4205718528" FOREIGN KEY ("usuario_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "solicitudes" ADD CONSTRAINT "FK_7bb782c21da5d5c0fcfa88cb449" FOREIGN KEY ("mecanico_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "solicitudes" DROP CONSTRAINT "FK_7bb782c21da5d5c0fcfa88cb449"`);
        await queryRunner.query(`ALTER TABLE "solicitudes" DROP CONSTRAINT "FK_42802d7cdc2a5197f4205718528"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_29f61e3a5b92c5a27bccc4a0ca"`);
        await queryRunner.query(`DROP TABLE "solicitudes"`);
        await queryRunner.query(`DROP TYPE "public"."solicitudes_estado_enum"`);
    }

}
