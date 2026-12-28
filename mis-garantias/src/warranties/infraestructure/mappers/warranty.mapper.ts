// Mapper de Warranty: traduce entre la fila de la tabla `warranties` y la entidad. endDate es un campo derivado
// que sí se persiste (columna end_date) y se restaura tal cual; isArchived viaja como 0/1. toDomain reconstituye
// vía fromPersistence (sin recalcular endDate) y toRow prepara la fila para persistir.

import { Warranty, type WarrantyType } from "../../domain/entities/warranty.entity.ts";
import { fromSqlBoolean, fromSqlText, toSqlBoolean, toSqlText } from "../../../shared/infraestructure/database/sqlite-mapping.ts";

export interface WarrantyRow {
    id: string;
    product_id: string;
    type: string;
    provider: string;
    start_date: string;
    duration_months: number;
    end_date: string;
    policy_number: string | null;
    coverage: string | null;
    contact_phone: string | null;
    contact_email: string | null;
    is_archived: number;
    created_at: string;
    updated_at: string;
}

export function toDomain(row: WarrantyRow): Warranty {
    return Warranty.fromPersistence({
        id: row.id,
        productId: row.product_id,
        type: row.type as WarrantyType,
        provider: row.provider,
        startDate: row.start_date,
        durationMonths: row.duration_months,
        endDate: row.end_date,
        isArchived: fromSqlBoolean(row.is_archived),
        policyNumber: fromSqlText(row.policy_number),
        coverage: fromSqlText(row.coverage),
        contactPhone: fromSqlText(row.contact_phone),
        contactEmail: fromSqlText(row.contact_email),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    });
}

export function toRow(warranty: Warranty): WarrantyRow {
    return {
        id: warranty.id,
        product_id: warranty.productId,
        type: warranty.type,
        provider: warranty.provider,
        start_date: warranty.startDate,
        duration_months: warranty.durationMonths,
        end_date: warranty.endDate,
        policy_number: toSqlText(warranty.policyNumber),
        coverage: toSqlText(warranty.coverage),
        contact_phone: toSqlText(warranty.contactPhone),
        contact_email: toSqlText(warranty.contactEmail),
        is_archived: toSqlBoolean(warranty.isArchived),
        created_at: warranty.createdAt,
        updated_at: warranty.updatedAt,
    };
}
