// Implementación SQLite del contrato WarrantyRepository: persiste y consulta garantías en la tabla `warranties`
// usando expo-sqlite. Recibe la conexión por constructor (inversión de dependencias), traduce filas con el
// mapper y deja al caso de uso ajeno a SQL. Sin ella, el dominio no tendría dónde guardar las garantías.

import type { SQLiteDatabase } from "expo-sqlite";
import type { Warranty } from "../../domain/entities/warranty.entity.ts";
import type { WarrantyRepository } from "../../domain/repositories/warranty.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { toDomain, toRow, type WarrantyRow } from "../mappers/warranty.mapper.ts";

export class SqliteWarrantyRepository implements WarrantyRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async save(warranty: Warranty): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO warranties
                (id, product_id, type, provider, start_date, duration_months, end_date,
                 policy_number, coverage, contact_phone, contact_email, is_archived, created_at, updated_at)
             VALUES ($id, $product_id, $type, $provider, $start_date, $duration_months, $end_date,
                 $policy_number, $coverage, $contact_phone, $contact_email, $is_archived, $created_at, $updated_at)`,
            toNamedParams(toRow(warranty)),
        );
    }

    async findById(id: string): Promise<Warranty | null> {
        const row = await this.db.getFirstAsync<WarrantyRow>('SELECT * FROM warranties WHERE id = ?', id);
        return row ? toDomain(row) : null;
    }

    async findByProductId(productId: string): Promise<Warranty[]> {
        const rows = await this.db.getAllAsync<WarrantyRow>('SELECT * FROM warranties WHERE product_id = ? ORDER BY start_date DESC', productId);
        return rows.map(toDomain);
    }

    async findAll(): Promise<Warranty[]> {
        const rows = await this.db.getAllAsync<WarrantyRow>('SELECT * FROM warranties ORDER BY end_date');
        return rows.map(toDomain);
    }

    async delete(id: string): Promise<void> {
        await this.db.runAsync('DELETE FROM warranties WHERE id = ?', id);
    }
}
