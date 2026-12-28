// Mapper de Category: traduce entre la fila de la tabla `categories` (columnas snake_case, booleano como 0/1)
// y la entidad de dominio. toDomain reconstituye vía fromPersistence (sin revalidar) y toRow prepara la fila
// para persistir. Aísla al repositorio del detalle de columnas y conversiones de tipo de SQLite.

import { Category } from "../../domain/entities/category.entity.ts";
import { fromSqlBoolean, toSqlBoolean } from "../../../shared/infraestructure/database/sqlite-mapping.ts";

export interface CategoryRow {
    id: string;
    name: string;
    icon: string;
    color: string;
    default_warranty_months: number;
    is_system: number;
    created_at: string;
}

export function toDomain(row: CategoryRow): Category {
    return Category.fromPersistence({
        id: row.id,
        name: row.name,
        icon: row.icon,
        color: row.color,
        defaultWarrantyMonths: row.default_warranty_months,
        isSystem: fromSqlBoolean(row.is_system),
        createdAt: row.created_at,
    });
}

export function toRow(category: Category): CategoryRow {
    return {
        id: category.id,
        name: category.name,
        icon: category.icon,
        color: category.color,
        default_warranty_months: category.defaultWarrantyMonths,
        is_system: toSqlBoolean(category.isSystem),
        created_at: category.createdAt,
    };
}
