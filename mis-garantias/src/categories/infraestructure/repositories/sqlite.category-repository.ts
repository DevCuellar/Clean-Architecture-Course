// Implementación SQLite del contrato CategoryRepository: persiste y consulta categorías en la tabla `categories`
// usando expo-sqlite. Recibe la conexión por constructor (inversión de dependencias), traduce filas con el
// mapper y deja al caso de uso ajeno a SQL. Sin ella, el dominio no tendría dónde guardar las categorías.

import type { SQLiteDatabase } from "expo-sqlite";
import type { Category } from "../../domain/entities/category.entity.ts";
import type { CategoryRepository } from "../../domain/repositories/category.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { toDomain, toRow, type CategoryRow } from "../mappers/category.mapper.ts";

export class SqliteCategoryRepository implements CategoryRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async save(category: Category): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO categories
                (id, name, icon, color, default_warranty_months, is_system, created_at)
             VALUES ($id, $name, $icon, $color, $default_warranty_months, $is_system, $created_at)`,
            toNamedParams(toRow(category)),
        );
    }

    async findById(id: string): Promise<Category | null> {
        const row = await this.db.getFirstAsync<CategoryRow>('SELECT * FROM categories WHERE id = ?', id);
        return row ? toDomain(row) : null;
    }

    async findAll(): Promise<Category[]> {
        const rows = await this.db.getAllAsync<CategoryRow>('SELECT * FROM categories ORDER BY name');
        return rows.map(toDomain);
    }

    async delete(id: string): Promise<void> {
        await this.db.runAsync('DELETE FROM categories WHERE id = ?', id);
    }
}
