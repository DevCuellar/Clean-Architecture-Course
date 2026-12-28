// Tests del caso de uso FindWarrantyByIdUseCase: devuelve la garantía cuando existe y lanza NotFoundError
// cuando no. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { FindWarrantyByIdUseCase } from "../../../../src/warranties/application/use-cases/find-warranty-by-id.use-case.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteWarrantyRepository;
let useCase: FindWarrantyByIdUseCase;

beforeEach(async () => {
    repository = new SqliteWarrantyRepository(await createTestDatabase());
    useCase = new FindWarrantyByIdUseCase({ repository });
});

describe('FindWarrantyByIdUseCase', () => {

    test('devuelve la garantía cuando existe', async () => {
        const warranty = Warranty.create({
            productId: 'prod-1',
            type: 'manufacturer',
            provider: 'Bosch',
            startDate: '2026-01-15',
            durationMonths: 24,
            productPurchaseDate: '2026-01-15',
        }, 'war-1', '2026-01-15');
        await repository.save(warranty);

        expect(await useCase.execute('war-1')).toEqual(warranty);
    });

    test('lanza NotFoundError cuando la garantía no existe', async () => {
        await expect(useCase.execute('desconocida')).rejects.toThrow(NotFoundError);
    });

});
