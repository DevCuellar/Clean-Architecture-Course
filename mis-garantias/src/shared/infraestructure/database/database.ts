// Apertura y migración de la base de datos SQLite. Es el único punto que conoce expo-sqlite y la versión del
// esquema: abre la conexión, aplica las migraciones pendientes comparando PRAGMA user_version con
// DATABASE_VERSION y devuelve un SQLiteDatabase listo para inyectar en los repositorios de cada módulo.

import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import { DATABASE_NAME, DATABASE_VERSION, SCHEMA_V1_SQL } from "./schema.ts";

// Lleva la base de datos a la última versión del esquema. Idempotente: si ya está al día no hace nada. Pensada
// para usarse como callback onInit de <SQLiteProvider>, pero también se invoca desde openDatabase().
export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    let currentVersion = row?.user_version ?? 0;

    if (currentVersion >= DATABASE_VERSION) return;

    // v0 -> v1: creación inicial de todas las tablas e índices.
    if (currentVersion === 0) {
        await db.execAsync(SCHEMA_V1_SQL);
        currentVersion = 1;
    }

    // Próximas versiones: añade aquí los bloques `if (currentVersion === N)` que transformen el esquema.

    await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

// Abre la base de datos de la app y garantiza que el esquema está migrado antes de devolverla. Útil fuera del
// árbol de React (scripts, tests, cableado manual); en la UI se prefiere <SQLiteProvider databaseName=... onInit=migrateDbIfNeeded>.
export async function openDatabase(): Promise<SQLiteDatabase> {
    const db = await openDatabaseAsync(DATABASE_NAME);
    await migrateDbIfNeeded(db);
    return db;
}
