// Mapper de Claim: traduce entre la fila de la tabla `claims` y la entidad. Los campos opcionales (número de
// ticket, fecha y texto de resolución) viajan como NULL. toDomain reconstituye vía fromPersistence (sin
// revalidar la vigencia ni el estado) y toRow prepara la fila para persistir.

import { Claim, type ClaimStatus } from "../../domain/entities/claim.entity.ts";
import { fromSqlText, toSqlText } from "../../../shared/infraestructure/database/sqlite-mapping.ts";

export interface ClaimRow {
    id: string;
    warranty_id: string;
    issue: string;
    status: string;
    ticket_number: string | null;
    opened_at: string;
    resolved_at: string | null;
    resolution: string | null;
    updated_at: string;
}

export function toDomain(row: ClaimRow): Claim {
    return Claim.fromPersistence({
        id: row.id,
        warrantyId: row.warranty_id,
        issue: row.issue,
        status: row.status as ClaimStatus,
        ticketNumber: fromSqlText(row.ticket_number),
        openedAt: row.opened_at,
        resolvedAt: fromSqlText(row.resolved_at),
        resolution: fromSqlText(row.resolution),
        updatedAt: row.updated_at,
    });
}

export function toRow(claim: Claim): ClaimRow {
    return {
        id: claim.id,
        warranty_id: claim.warrantyId,
        issue: claim.issue,
        status: claim.status,
        ticket_number: toSqlText(claim.ticketNumber),
        opened_at: claim.openedAt,
        resolved_at: toSqlText(claim.resolvedAt),
        resolution: toSqlText(claim.resolution),
        updated_at: claim.updatedAt,
    };
}
