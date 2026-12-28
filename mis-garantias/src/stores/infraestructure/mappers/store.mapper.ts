// Mapper de Store: traduce entre la fila de la tabla `stores` (columnas snake_case, contactos opcionales como
// NULL) y la entidad de dominio. toDomain reconstituye vía fromPersistence (sin revalidar) y toRow prepara la
// fila para persistir. Aísla al repositorio del detalle de columnas y conversiones de tipo de SQLite.

import { Store } from "../../domain/entities/store.entity.ts";
import { fromSqlText, toSqlText } from "../../../shared/infraestructure/database/sqlite-mapping.ts";

export interface StoreRow {
    id: string;
    name: string;
    website: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    created_at: string;
}

export function toDomain(row: StoreRow): Store {
    return Store.fromPersistence({
        id: row.id,
        name: row.name,
        website: fromSqlText(row.website),
        phone: fromSqlText(row.phone),
        email: fromSqlText(row.email),
        address: fromSqlText(row.address),
        createdAt: row.created_at,
    });
}

export function toRow(store: Store): StoreRow {
    return {
        id: store.id,
        name: store.name,
        website: toSqlText(store.website),
        phone: toSqlText(store.phone),
        email: toSqlText(store.email),
        address: toSqlText(store.address),
        created_at: store.createdAt,
    };
}
