// Tests del caso de uso ListWarrantiesByProductUseCase: devuelve solo las garantías del producto pedido.
// Usa el repositorio SQLite real sembrado con garantías de distintos productos.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListWarrantiesByProductUseCase } from "../../../../src/warranties/application/use-cases/list-warranties-by-product.use-case.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteWarrantyRepository;
let useCase: ListWarrantiesByProductUseCase;

beforeEach(async () => {
    repository = new SqliteWarrantyRepository(await createTestDatabase());
    useCase = new ListWarrantiesByProductUseCase({ repository });
});

function seed(id: string, productId: string): Promise<void> {
    return repository.save(Warranty.create({
        productId,
        type: 'manufacturer',
        provider: 'Bosch',
        startDate: '2026-01-15',
        durationMonths: 24,
        productPurchaseDate: '2026-01-15',
    }, id, '2026-01-15'));
}

describe('ListWarrantiesByProductUseCase', () => {

    test('devuelve solo las garantías del producto indicado', async () => {
        await seed('war-1', 'prod-1');
        await seed('war-2', 'prod-2');

        const result = await useCase.execute('prod-1');

        expect(result.map(w => w.id)).toEqual(['war-1']);
    });

    test('devuelve una lista vacía cuando ningún producto coincide', async () => {
        await seed('war-1', 'prod-1');

        expect(await useCase.execute('prod-inexistente')).toEqual([]);
    });

});
