// Helper de tests para la capa SQLite. expo-sqlite no corre de forma nativa en Jest, así que ejecutamos los
// repositorios contra sql.js (SQLite real compilado a WebAssembly, 100% JS, sin build nativo). Un adaptador
// envuelve la base de datos de sql.js y expone la misma API asíncrona que usan los repos (runAsync,
// getFirstAsync, getAllAsync, execAsync), de modo que se prueba el SQL y los mappers reales, no un simulacro.

import initSqlJs from "sql.js";
import type { SQLiteDatabase } from "expo-sqlite";
import { SCHEMA_V1_SQL } from "../../../../src/shared/infraestructure/database/schema.ts";

// Valor que admite una celda/parámetro de sql.js (coincide con el subconjunto que persistimos).
type SqlBindValue = number | string | Uint8Array | null;
type SqlBindParams = SqlBindValue[] | Record<string, SqlBindValue> | null;

// El módulo WASM de sql.js es caro de inicializar: se carga una sola vez y se reutiliza entre tests.
let sqlModulePromise: ReturnType<typeof initSqlJs> | undefined;

async function getSqlModule(): Promise<Awaited<ReturnType<typeof initSqlJs>>> {
    if (!sqlModulePromise) {
        // require.resolve existe en tiempo de ejecución (Jest/CommonJS), pero el tipo de `require` en un
        // proyecto Expo no lo declara; lo tipamos localmente para localizar el binario WASM de sql.js.
        const resolver = require as unknown as { resolve(id: string): string };
        const wasmPath = resolver.resolve("sql.js/dist/sql-wasm.wasm");
        sqlModulePromise = initSqlJs({ locateFile: () => wasmPath });
    }
    return sqlModulePromise;
}

// Traduce los argumentos variádicos de la API de expo-sqlite a los parámetros que espera sql.js.
// - un único objeto -> parámetros con nombre ($col), tal como los produce toNamedParams.
// - un único array   -> parámetros posicionales (?).
// - resto            -> variádicos posicionales (?).
function normalizeParams(params: unknown[]): SqlBindParams | undefined {
    if (params.length === 0) return undefined;
    if (params.length === 1) {
        const single = params[0];
        if (single !== null && typeof single === "object" && !Array.isArray(single)) {
            return single as Record<string, SqlBindValue>;
        }
        if (Array.isArray(single)) return single as SqlBindValue[];
        return [single as SqlBindValue];
    }
    return params as SqlBindValue[];
}

// Crea una base de datos SQLite en memoria, ya migrada al esquema vigente, lista para inyectar en un repo.
// El valor devuelto imita a SQLiteDatabase en los métodos que usan los repositorios.
export async function createTestDatabase(): Promise<SQLiteDatabase> {
    const SQL = await getSqlModule();
    const db = new SQL.Database();

    const adapter = {
        async execAsync(source: string): Promise<void> {
            db.exec(source);
        },

        async runAsync(source: string, ...params: unknown[]): Promise<{ lastInsertRowId: number; changes: number }> {
            const bound = normalizeParams(params);
            db.run(source, bound ?? undefined);
            return { lastInsertRowId: 0, changes: db.getRowsModified() };
        },

        async getFirstAsync<T>(source: string, ...params: unknown[]): Promise<T | null> {
            const statement = db.prepare(source);
            try {
                const bound = normalizeParams(params);
                if (bound) statement.bind(bound);
                return statement.step() ? (statement.getAsObject() as T) : null;
            } finally {
                statement.free();
            }
        },

        async getAllAsync<T>(source: string, ...params: unknown[]): Promise<T[]> {
            const statement = db.prepare(source);
            try {
                const bound = normalizeParams(params);
                if (bound) statement.bind(bound);
                const rows: T[] = [];
                while (statement.step()) rows.push(statement.getAsObject() as T);
                return rows;
            } finally {
                statement.free();
            }
        },
    };

    await adapter.execAsync(SCHEMA_V1_SQL);

    return adapter as unknown as SQLiteDatabase;
}
