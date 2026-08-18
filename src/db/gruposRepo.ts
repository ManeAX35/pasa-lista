import { getDb } from './database';
import { Grupo } from '../types';

export async function listarGrupos(): Promise<Grupo[]> {
  const db = await getDb();
  return db.getAllAsync<Grupo>('SELECT * FROM grupos ORDER BY nombre ASC;');
}

export async function crearGrupo(nombre: string): Promise<number> {
  const db = await getDb();
  const res = await db.runAsync('INSERT INTO grupos (nombre, created_at) VALUES (?, ?);', [
    nombre.trim(),
    new Date().toISOString(),
  ]);
  return res.lastInsertRowId;
}
