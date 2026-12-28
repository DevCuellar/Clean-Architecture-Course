// Implementación SQLite del contrato AttachmentRepository: persiste y consulta adjuntos en la tabla
// `attachments` usando expo-sqlite. Recibe la conexión por constructor (inversión de dependencias), traduce
// filas con el mapper y deja al caso de uso ajeno a SQL. La consulta principal es por dueño (tipo + id).

import type { SQLiteDatabase } from "expo-sqlite";
import type { Attachment, AttachmentOwner } from "../../domain/entities/attachment.entity.ts";
import type { AttachmentRepository } from "../../domain/repositories/attachment.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { toDomain, toRow, type AttachmentRow } from "../mappers/attachment.mapper.ts";

export class SqliteAttachmentRepository implements AttachmentRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async save(attachment: Attachment): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO attachments
                (id, owner_type, owner_id, kind, file_uri, file_name, mime_type, size_bytes, created_at)
             VALUES ($id, $owner_type, $owner_id, $kind, $file_uri, $file_name, $mime_type, $size_bytes, $created_at)`,
            toNamedParams(toRow(attachment)),
        );
    }

    async findById(id: string): Promise<Attachment | null> {
        const row = await this.db.getFirstAsync<AttachmentRow>('SELECT * FROM attachments WHERE id = ?', id);
        return row ? toDomain(row) : null;
    }

    async findByOwner(ownerType: AttachmentOwner, ownerId: string): Promise<Attachment[]> {
        const rows = await this.db.getAllAsync<AttachmentRow>(
            'SELECT * FROM attachments WHERE owner_type = ? AND owner_id = ? ORDER BY created_at DESC',
            ownerType,
            ownerId,
        );
        return rows.map(toDomain);
    }

    async delete(id: string): Promise<void> {
        await this.db.runAsync('DELETE FROM attachments WHERE id = ?', id);
    }
}
