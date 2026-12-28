// Implementación SQLite del contrato ProductRepository: persiste y consulta productos en la tabla `products`
// usando expo-sqlite. Recibe la conexión por constructor (inversión de dependencias), traduce filas con el
// mapper y deja al caso de uso ajeno a SQL. Sin ella, el dominio no tendría dónde guardar los productos.

import type { SQLiteDatabase } from "expo-sqlite";
import type { Product } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { toDomain, toRow, type ProductRow } from "../mappers/product.mapper.ts";

export class SqliteProductRepository implements ProductRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async save(product: Product): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO products
                (id, name, brand, model, serial_number, category_id, store_id, purchase_date,
                 purchase_price_amount_cents, purchase_price_currency, image_uri, notes, created_at, updated_at)
             VALUES ($id, $name, $brand, $model, $serial_number, $category_id, $store_id, $purchase_date,
                 $purchase_price_amount_cents, $purchase_price_currency, $image_uri, $notes, $created_at, $updated_at)`,
            toNamedParams(toRow(product)),
        );
    }

    async findById(id: string): Promise<Product | null> {
        const row = await this.db.getFirstAsync<ProductRow>('SELECT * FROM products WHERE id = ?', id);
        return row ? toDomain(row) : null;
    }

    async findAll(): Promise<Product[]> {
        const rows = await this.db.getAllAsync<ProductRow>('SELECT * FROM products ORDER BY created_at DESC');
        return rows.map(toDomain);
    }

    async findByCategoryId(categoryId: string): Promise<Product[]> {
        const rows = await this.db.getAllAsync<ProductRow>('SELECT * FROM products WHERE category_id = ? ORDER BY created_at DESC', categoryId);
        return rows.map(toDomain);
    }

    async findByStoreId(storeId: string): Promise<Product[]> {
        const rows = await this.db.getAllAsync<ProductRow>('SELECT * FROM products WHERE store_id = ? ORDER BY created_at DESC', storeId);
        return rows.map(toDomain);
    }

    async delete(id: string): Promise<void> {
        await this.db.runAsync('DELETE FROM products WHERE id = ?', id);
    }
}
