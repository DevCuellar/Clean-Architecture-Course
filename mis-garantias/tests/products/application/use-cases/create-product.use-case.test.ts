// Tests del caso de uso CreateProductUseCase: comprueban la creación completa, que el id lo pone el
// IdGenerator y la fecha el Clock, que el producto queda persistido, que una entrada inválida se rechaza sin
// tocar el repositorio y que se exige integridad referencial (la categoría debe existir y, si se indica, la
// tienda). Usan repositorios SQLite reales (sql.js) que comparten la misma base y dobles deterministas.

import { beforeEach, describe, expect, test } from "@jest/globals";
import type { SQLiteDatabase } from "expo-sqlite";
import { CreateProductUseCase } from "../../../../src/products/application/use-cases/create-product.use-case.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { SqliteCategoryRepository } from "../../../../src/categories/infraestructure/repositories/sqlite.category-repository.ts";
import { SqliteStoreRepository } from "../../../../src/stores/infraestructure/repositories/sqlite.store-repository.ts";
import { Product, type CreateProductData } from "../../../../src/products/domain/entities/product.entity.ts";
import { Category } from "../../../../src/categories/domain/entities/category.entity.ts";
import { Store } from "../../../../src/stores/domain/entities/store.entity.ts";
import { NotFoundError, ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";
import { FixedClock } from "../../../shared/fakes/fixed-clock.ts";
import { SequentialIdGenerator } from "../../../shared/fakes/sequential-id-generator.ts";

let db: SQLiteDatabase;
let products: SqliteProductRepository;
let categories: SqliteCategoryRepository;
let stores: SqliteStoreRepository;
let useCase: CreateProductUseCase;

beforeEach(async () => {
    db = await createTestDatabase();
    products = new SqliteProductRepository(db);
    categories = new SqliteCategoryRepository(db);
    stores = new SqliteStoreRepository(db);

    // Referencias válidas que el caso de uso espera encontrar.
    await categories.save(Category.create({ name: 'Electrónica', icon: 'tv', color: '#FF0000', defaultWarrantyMonths: 24 }, 'cat-1', '2026-01-01'));
    await stores.save(Store.create({ name: 'MediaMarkt' }, 'store-1', '2026-01-01'));

    useCase = new CreateProductUseCase({ products, categories, stores, idGenerator: new SequentialIdGenerator('prod'), clock: new FixedClock('2026-02-01') });
});

function validInput(overrides: Partial<CreateProductData> = {}): CreateProductData {
    return {
        name: 'Lavadora Bosch',
        categoryId: 'cat-1',
        purchaseDate: '2026-01-15',
        purchasePrice: { amountCents: 59999, currency: 'EUR' },
        storeId: 'store-1',
        brand: 'Bosch',
        ...overrides,
    };
}

describe('CreateProductUseCase', () => {

    test('crea un producto, le asigna el id del generador y la fecha del reloj', async () => {
        const product = await useCase.execute(validInput());

        expect(product).toBeInstanceOf(Product);
        expect(product.id).toBe('prod-1');
        expect(product.name).toBe('Lavadora Bosch');
        expect(product.createdAt).toBe('2026-02-01');
        expect(product.updatedAt).toBe('2026-02-01');
    });

    test('persiste el producto creado en el repositorio', async () => {
        const product = await useCase.execute(validInput());

        expect(await products.findById(product.id)).toEqual(product);
    });

    test('rechaza la creación con datos inválidos', async () => {
        await expect(useCase.execute(validInput({ name: '' }))).rejects.toThrow(ValidationError);
    });

    test('no persiste nada cuando la validación falla', async () => {
        await useCase.execute(validInput({ name: '' })).catch(() => {});

        expect(await products.findAll()).toHaveLength(0);
    });

    test('rechaza la creación cuando la categoría no existe', async () => {
        await expect(useCase.execute(validInput({ categoryId: 'cat-inexistente' }))).rejects.toThrow(NotFoundError);
    });

    test('rechaza la creación cuando la tienda indicada no existe', async () => {
        await expect(useCase.execute(validInput({ storeId: 'store-inexistente' }))).rejects.toThrow(NotFoundError);
    });

    test('no persiste el producto cuando una referencia no existe', async () => {
        await useCase.execute(validInput({ categoryId: 'cat-inexistente' })).catch(() => {});

        expect(await products.findAll()).toHaveLength(0);
    });

});
