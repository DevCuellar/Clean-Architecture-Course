// Implementación SQLite del contrato StoreRepository: persiste y consulta tiendas en la tabla `stores` usando
// expo-sqlite. Recibe la conexión por constructor (inversión de dependencias), traduce filas con el mapper y
// deja al caso de uso ajeno a SQL. Sin ella, el dominio no tendría dónde guardar las tiendas.

import type { SQLiteDatabase } from "expo-sqlite";
import type { Store } from "../../domain/entities/store.entity.ts";
import type { StoreRepository } from "../../domain/repositories/store.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { toDomain, toRow, type StoreRow } from "../mappers/store.mapper.ts";

export class SqliteStoreRepository implements StoreRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async save(store: Store): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO stores
                (id, name, website, phone, email, address, created_at)
             VALUES ($id, $name, $website, $phone, $email, $address, $created_at)`,
            toNamedParams(toRow(store)),
        );
    }

    async findById(id: string): Promise<Store | null> {
        const row = await this.db.getFirstAsync<StoreRow>('SELECT * FROM stores WHERE id = ?', id);
        return row ? toDomain(row) : null;
    }

    async findAll(): Promise<Store[]> {
        const rows = await this.db.getAllAsync<StoreRow>('SELECT * FROM stores ORDER BY name');
        return rows.map(toDomain);
    }

    async delete(id: string): Promise<void> {
        await this.db.runAsync('DELETE FROM stores WHERE id = ?', id);
    }
}
