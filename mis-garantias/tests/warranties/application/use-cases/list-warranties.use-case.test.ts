// Tests del caso de uso ListWarrantiesUseCase: devuelve lista vacía sin garantías y todas las guardadas cuando
// las hay. Usa el repositorio SQLite real sembrado con entidades construidas directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListWarrantiesUseCase } from "../../../../src/warranties/application/use-cases/list-warranties.use-case.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteWarrantyRepository;
let useCase: ListWarrantiesUseCase;

beforeEach(async () => {
    repository = new SqliteWarrantyRepository(await createTestDatabase());
    useCase = new ListWarrantiesUseCase({ repository });
});

function seed(id: string): Promise<void> {
    return repository.save(Warranty.create({
        productId: 'prod-1',
        type: 'manufacturer',
        provider: 'Bosch',
        startDate: '2026-01-15',
        durationMonths: 24,
        productPurchaseDate: '2026-01-15',
    }, id, '2026-01-15'));
}

describe('ListWarrantiesUseCase', () => {

    test('devuelve una lista vacía cuando no hay garantías', async () => {
        expect(await useCase.execute()).toEqual([]);
    });

    test('devuelve todas las garantías guardadas', async () => {
        await seed('war-1');
        await seed('war-2');

        const result = await useCase.execute();

        expect(result.map(w => w.id).sort()).toEqual(['war-1', 'war-2']);
    });

});
