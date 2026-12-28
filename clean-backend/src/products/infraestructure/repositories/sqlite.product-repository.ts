// Implementación SQLite del contrato ProductRepository: persiste productos en una base de datos SQLite con better-sqlite3.
// A diferencia de la versión en memoria, conserva los productos entre reinicios; sin ella, el dominio no tendría una persistencia real.

// Recibe la conexión por constructor (inversión de dependencias): no sabe de dónde sale el fichero ni gestiona su ciclo de vida.
// El array de imágenes se guarda serializado como JSON porque SQLite no almacena listas.

import type Database from "better-sqlite3";
import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import { Product } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";


interface ProductRow {
    id: string;
    name: string;
    price: number;
    stock: number;
    description: string;
    category: string;
    images: string;
}

export class SqliteProductRepository implements ProductRepository {

    private readonly db: Database.Database;

    constructor(database: Database.Database) {
        this.db = database;

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS products (
                id          TEXT PRIMARY KEY,
                name        TEXT NOT NULL,
                price       REAL NOT NULL,
                stock       INTEGER NOT NULL,
                description TEXT NOT NULL,
                category    TEXT NOT NULL,
                images      TEXT NOT NULL
            );
        `);
    }

    async save(product: Product): Promise<void> {
        try {
            this.db
                .prepare('INSERT INTO products (id, name, price, stock, description, category, images) VALUES (?, ?, ?, ?, ?, ?, ?)')
                .run(
                    product.id,
                    product.name,
                    product.price,
                    product.stock,
                    product.description,
                    product.category,
                    JSON.stringify(product.images),
                );
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
                throw new ConflictError('El producto ya está registrado');
            }
            throw error;
        }
    }

    async findById(id: string): Promise<Product | undefined> {
        const row = this.db
            .prepare('SELECT id, name, price, stock, description, category, images FROM products WHERE id = ?')
            .get(id) as ProductRow | undefined;

        if (!row) return undefined;

        return this.toProduct(row);
    }

    async findAll(): Promise<Product[]> {
        const rows = this.db
            .prepare('SELECT id, name, price, stock, description, category, images FROM products')
            .all() as ProductRow[];

        return rows.map((row) => this.toProduct(row));
    }

    // Rehidrata una instancia de dominio desde una fila: la factoría vuelve a validar y normalizar.
    private toProduct(row: ProductRow): Product {
        return Product.create({
            name: row.name,
            price: row.price,
            stock: row.stock,
            description: row.description,
            category: row.category,
            images: JSON.parse(row.images),
        }, row.id);
    }

}
