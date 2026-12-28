// Implementación SQLite del contrato ClaimRepository: persiste y consulta reclamaciones en la tabla `claims`
// usando expo-sqlite. Recibe la conexión por constructor (inversión de dependencias), traduce filas con el
// mapper y deja al caso de uso ajeno a SQL. Sin ella, el dominio no tendría dónde guardar las reclamaciones.

import type { SQLiteDatabase } from "expo-sqlite";
import type { Claim } from "../../domain/entities/claim.entity.ts";
import type { ClaimRepository } from "../../domain/repositories/claim.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { toDomain, toRow, type ClaimRow } from "../mappers/claim.mapper.ts";

export class SqliteClaimRepository implements ClaimRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async save(claim: Claim): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO claims
                (id, warranty_id, issue, status, ticket_number, opened_at, resolved_at, resolution, updated_at)
             VALUES ($id, $warranty_id, $issue, $status, $ticket_number, $opened_at, $resolved_at, $resolution, $updated_at)`,
            toNamedParams(toRow(claim)),
        );
    }

    async findById(id: string): Promise<Claim | null> {
        const row = await this.db.getFirstAsync<ClaimRow>('SELECT * FROM claims WHERE id = ?', id);
        return row ? toDomain(row) : null;
    }

    async findByWarrantyId(warrantyId: string): Promise<Claim[]> {
        const rows = await this.db.getAllAsync<ClaimRow>('SELECT * FROM claims WHERE warranty_id = ? ORDER BY opened_at DESC', warrantyId);
        return rows.map(toDomain);
    }

    async findAll(): Promise<Claim[]> {
        const rows = await this.db.getAllAsync<ClaimRow>('SELECT * FROM claims ORDER BY opened_at DESC');
        return rows.map(toDomain);
    }

    async delete(id: string): Promise<void> {
        await this.db.runAsync('DELETE FROM claims WHERE id = ?', id);
    }
}
