// Utilidades compartidas de mapeo entre SQLite y el dominio. SQLite solo entiende TEXT/INTEGER/NULL, así que
// cada repositorio repetiría las mismas conversiones (booleano <-> 0/1, opcional <-> NULL, fila -> parámetros
// con nombre). Centralizarlas aquí evita esa duplicación y mantiene coherente el estilo de todos los mappers.

// Valor admitido por una celda SQLite en este proyecto (no usamos BLOB).
export type SqlValue = string | number | null;

// Convierte una fila (claves snake_case) en los parámetros con nombre que espera runAsync: { $col: valor }.
// Acepta cualquier objeto-fila (las interfaces *Row no declaran índice de string) y confía en que sus valores
// son SqlValue, pues las construyen los `toRow` de los mappers.
export function toNamedParams(row: object): Record<string, SqlValue> {
    const params: Record<string, SqlValue> = {};
    for (const [column, value] of Object.entries(row)) {
        params[`$${column}`] = value as SqlValue;
    }
    return params;
}

// Booleano del dominio -> entero 0/1 de SQLite.
export function toSqlBoolean(value: boolean): number {
    return value ? 1 : 0;
}

// Entero 0/1 de SQLite -> booleano del dominio.
export function fromSqlBoolean(value: number): boolean {
    return value !== 0;
}

// String opcional del dominio -> TEXT o NULL.
export function toSqlText(value: string | undefined): string | null {
    return value ?? null;
}

// TEXT o NULL de SQLite -> string opcional del dominio (NULL se representa como undefined).
export function fromSqlText(value: string | null): string | undefined {
    return value ?? undefined;
}
