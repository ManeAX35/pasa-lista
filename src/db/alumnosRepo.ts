import { getDb } from './database';
import { Alumno } from '../types';

export async function listarAlumnosActivos(grupoId: number): Promise<Alumno[]> {
  const db = await getDb();
  return db.getAllAsync<Alumno>(
    'SELECT * FROM alumnos WHERE grupo_id = ? AND activo = 1 ORDER BY orden ASC, id ASC;',
    [grupoId]
  );
}

/** Alta masiva: un nombre por línea, todo en una sola transacción. */
export async function agregarAlumnosMasivo(grupoId: number, textoNombres: string): Promise<void> {
  const nombres = textoNombres
    .split('\n')
    .map((n) => n.trim())
    .filter((n) => n.length > 0);
  if (nombres.length === 0) return;

  const db = await getDb();
  const maxOrden = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(orden) as m FROM alumnos WHERE grupo_id = ?;',
    [grupoId]
  );
  let orden = (maxOrden?.m ?? -1) + 1;

  await db.withTransactionAsync(async () => {
    for (const nombre of nombres) {
      await db.runAsync('INSERT INTO alumnos (grupo_id, nombre, activo, orden) VALUES (?, ?, 1, ?);', [
        grupoId,
        nombre,
        orden++,
      ]);
    }
  });
}

export async function renombrarAlumno(id: number, nombre: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE alumnos SET nombre = ? WHERE id = ?;', [nombre.trim(), id]);
}

/** Soft delete: nunca borrar físico, rompería el histórico de asistencias ya tomadas. */
export async function desactivarAlumno(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE alumnos SET activo = 0 WHERE id = ?;', [id]);
}

export async function reordenarAlumnos(ordenIds: number[]): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < ordenIds.length; i++) {
      await db.runAsync('UPDATE alumnos SET orden = ? WHERE id = ?;', [i, ordenIds[i]]);
    }
  });
}
