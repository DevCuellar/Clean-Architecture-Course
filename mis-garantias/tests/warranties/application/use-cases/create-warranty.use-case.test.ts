// Tests del caso de uso CreateWarrantyUseCase: comprueban que la garantía se crea tomando la fecha de compra
// del producto, que el id lo pone el IdGenerator y la fecha el Clock, que endDate se calcula (startDate +
// durationMonths), que queda persistida y que rechaza sin persistir cuando el producto no existe. Usan los
// repositorios SQLite reales (misma base compartida) y dobles deterministas de los servicios.

import { beforeEach, describe, expect, test } from "@jest/globals";
import type { SQLiteDatabase } from "expo-sqlite";
import { CreateWarrantyUseCase } from "../../../../src/warranties/application/use-cases/create-warranty.use-case.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";
import { FixedClock } from "../../../shared/fakes/fixed-clock.ts";
import { SequentialIdGenerator } from "../../../shared/fakes/sequential-id-generator.ts";

let db: SQLiteDatabase;
let warranties: SqliteWarrantyRepository;
let products: SqliteProductRepository;
let useCase: CreateWarrantyUseCase;

beforeEach(async () => {
    db = await createTestDatabase();
    warranties = new SqliteWarrantyRepository(db);
    products = new SqliteProductRepository(db);
    useCase = new CreateWarrantyUseCase({ warranties, products, idGenerator: new SequentialIdGenerator('war'), clock: new FixedClock('2026-02-01') });
    await products.save(Product.create({ name: 'Lavadora', categoryId: 'cat-1', purchaseDate: '2026-01-15' }, 'prod-1', '2026-01-15'));
});

function validInput() {
    return { productId: 'prod-1', type: 'manufacturer' as const, provider: 'Bosch', startDate: '2026-01-15', durationMonths: 24 };
}

describe('CreateWarrantyUseCase', () => {

    test('crea una garantía tomando la fecha de compra del producto, con el id del generador y la fecha del reloj', async () => {
        const warranty = await useCase.execute(validInput());

        expect(warranty).toBeInstanceOf(Warranty);
        expect(warranty.id).toBe('war-1');
        expect(warranty.endDate).toBe('2028-01-15');
        expect(warranty.createdAt).toBe('2026-02-01');
        expect(warranty.updatedAt).toBe('2026-02-01');
    });

    test('persiste la garantía creada en el repositorio', async () => {
        const warranty = await useCase.execute(validInput());

        expect(await warranties.findById(warranty.id)).toEqual(warranty);
    });

    test('lanza NotFoundError cuando el producto no existe y no persiste nada', async () => {
        await expect(useCase.execute({ ...validInput(), productId: 'desconocido' })).rejects.toThrow(NotFoundError);

        expect(await warranties.findAll()).toHaveLength(0);
    });

});
