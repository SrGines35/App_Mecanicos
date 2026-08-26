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

  estado: string;

  costoPiezas: number;
  costoManoObra: number;
  tarifaApp: number;

  fechaCreacion: string;

  calificacion: number | null;
}
