export interface Grupo {
  id: number;
  nombre: string;
  created_at: string;
}

export interface Alumno {
  id: number;
  grupo_id: number;
  nombre: string;
  activo: number;
  orden: number;
}

export interface Asistencia {
  id: number;
  grupo_id: number;
  fecha: string; // YYYY-MM-DD local
}

export interface Registro {
  id: number;
  asistencia_id: number;
  alumno_id: number;
  presente: number;
}
