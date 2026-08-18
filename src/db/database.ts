import * as SQLite from 'expo-sqlite';

// IMPORTANTE: se cachea la PROMESA completa (apertura + migraciones), no solo el
// resultado final. Si se cacheara únicamente el objeto `db` after abrir pero antes de
// terminar las migraciones, dos pantallas pidiendo la base casi al mismo tiempo al
// arrancar la app podrían "ganarle" a las migraciones. Cacheando la promesa, TODAS
// las llamadas esperan a que la apertura + migraciones terminen antes de recibir la
// conexión.
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const database = await SQLite.openDatabaseAsync('pasalista.db');
      await database.execAsync('PRAGMA journal_mode = WAL;');
      await database.execAsync('PRAGMA foreign_keys = ON;');
      await initSchema(database);
      return database;
    })();
  }
  return dbPromise;
}

async function initSchema(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS grupos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS alumnos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grupo_id INTEGER NOT NULL REFERENCES grupos(id),
      nombre TEXT NOT NULL,
      activo INTEGER NOT NULL DEFAULT 1,
      orden INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS asistencias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grupo_id INTEGER NOT NULL REFERENCES grupos(id),
      fecha TEXT NOT NULL,
      UNIQUE(grupo_id, fecha)
    );

    CREATE TABLE IF NOT EXISTS registros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asistencia_id INTEGER NOT NULL REFERENCES asistencias(id),
      alumno_id INTEGER NOT NULL REFERENCES alumnos(id),
      presente INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS configuracion (
      clave TEXT PRIMARY KEY,
      valor TEXT NOT NULL
    );
  `);
}
