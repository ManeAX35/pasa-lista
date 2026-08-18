import { getDb } from './database';
import { Asistencia, Registro, Alumno } from '../types';
import { hoyLocalISO } from '../utils/tiempo';

export interface RegistroConAlumno extends Registro {
  alumno_nombre: string;
}

/**
 * Devuelve la asistencia de HOY para el grupo, creándola si no existe.
 * Una sola asistencia por (grupo, fecha) — ver UNIQUE en el schema.
 * Todo alumno activo arranca/queda con presente = 0 (ausente por default);
 * si se agregó un alumno después de crear la asistencia de hoy, se le rellena
 * su registro también (sin duplicar los que ya existen).
 */
export async function obtenerOCrearAsistenciaDeHoy(grupoId: number): Promise<Asistencia> {
  const db = await getDb();
  const fecha = hoyLocalISO();

  let asistencia = await db.getFirstAsync<Asistencia>(
    'SELECT * FROM asistencias WHERE grupo_id = ? AND fecha = ?;',
    [grupoId, fecha]
  );

  if (!asistencia) {
    const res = await db.runAsync('INSERT INTO asistencias (grupo_id, fecha) VALUES (?, ?);', [grupoId, fecha]);
    asistencia = { id: res.lastInsertRowId, grupo_id: grupoId, fecha };
  }

  const alumnos = await db.getAllAsync<Alumno>('SELECT * FROM alumnos WHERE grupo_id = ? AND activo = 1;', [
    grupoId,
  ]);
  const asistenciaId = asistencia.id;
  await db.withTransactionAsync(async () => {
    for (const alumno of alumnos) {
      const existente = await db.getFirstAsync<{ id: number }>(
        'SELECT id FROM registros WHERE asistencia_id = ? AND alumno_id = ?;',
        [asistenciaId, alumno.id]
      );
      if (!existente) {
        await db.runAsync('INSERT INTO registros (asistencia_id, alumno_id, presente) VALUES (?, ?, 0);', [
          asistenciaId,
          alumno.id,
        ]);
      }
    }
  });

  return asistencia;
}

export async function listarRegistros(asistenciaId: number): Promise<RegistroConAlumno[]> {
  const db = await getDb();
  return db.getAllAsync<RegistroConAlumno>(
    `SELECT r.*, a.nombre as alumno_nombre FROM registros r
     JOIN alumnos a ON a.id = r.alumno_id
     WHERE r.asistencia_id = ?
     ORDER BY a.orden ASC, a.id ASC;`,
    [asistenciaId]
  );
}

/** Solo se puede modificar la asistencia del día de hoy — bloqueado para fechas pasadas. */
export async function marcarPresente(asistenciaId: number, alumnoId: number, presente: boolean): Promise<void> {
  const db = await getDb();
  const asistencia = await db.getFirstAsync<Asistencia>('SELECT * FROM asistencias WHERE id = ?;', [asistenciaId]);
  if (!asistencia || asistencia.fecha !== hoyLocalISO()) {
    throw new Error('Esta asistencia ya no es del día de hoy y no se puede modificar.');
  }
  await db.runAsync('UPDATE registros SET presente = ? WHERE asistencia_id = ? AND alumno_id = ?;', [
    presente ? 1 : 0,
    asistenciaId,
    alumnoId,
  ]);
}

export interface TablaAsistencia {
  fechas: string[];
  filas: { alumno: Alumno; presentePorFecha: Record<string, boolean>; porcentaje: number }[];
}

/** Matriz alumnos x fechas para la tabla histórica + % de asistencia por alumno. */
export async function obtenerTablaAsistencia(grupoId: number): Promise<TablaAsistencia> {
  const db = await getDb();
  const asistencias = await db.getAllAsync<Asistencia>(
    'SELECT * FROM asistencias WHERE grupo_id = ? ORDER BY fecha ASC;',
    [grupoId]
  );
  const alumnos = await db.getAllAsync<Alumno>(
    'SELECT * FROM alumnos WHERE grupo_id = ? AND activo = 1 ORDER BY orden ASC, id ASC;',
    [grupoId]
  );
  const registros = await db.getAllAsync<Registro>(
    `SELECT r.* FROM registros r JOIN asistencias a ON a.id = r.asistencia_id WHERE a.grupo_id = ?;`,
    [grupoId]
  );

  const asistenciaIdAFecha = new Map(asistencias.map((a) => [a.id, a.fecha]));
  // presentePorAlumno[alumnoId][fecha] = boolean
  const presentePorAlumno = new Map<number, Map<string, boolean>>();
  for (const r of registros) {
    const fecha = asistenciaIdAFecha.get(r.asistencia_id);
    if (!fecha) continue;
    if (!presentePorAlumno.has(r.alumno_id)) presentePorAlumno.set(r.alumno_id, new Map());
    presentePorAlumno.get(r.alumno_id)!.set(fecha, r.presente === 1);
  }

  const fechas = asistencias.map((a) => a.fecha);
  const totalAsistencias = fechas.length;

  const filas = alumnos.map((alumno) => {
    const mapa = presentePorAlumno.get(alumno.id) ?? new Map<string, boolean>();
    const presentePorFecha: Record<string, boolean> = {};
    let presentes = 0;
    for (const fecha of fechas) {
      const p = mapa.get(fecha) ?? false;
      presentePorFecha[fecha] = p;
      if (p) presentes++;
    }
    const porcentaje = totalAsistencias > 0 ? Math.round((presentes / totalAsistencias) * 100) : 0;
    return { alumno, presentePorFecha, porcentaje };
  });

  return { fechas, filas };
}
