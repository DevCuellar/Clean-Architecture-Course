// Tests del caso de uso DeleteWarrantyUseCase: borra una garantía existente y lanza NotFoundError cuando no
// existe. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { DeleteWarrantyUseCase } from "../../../../src/warranties/application/use-cases/delete-warranty.use-case.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteWarrantyRepository;
let useCase: DeleteWarrantyUseCase;

beforeEach(async () => {
    repository = new SqliteWarrantyRepository(await createTestDatabase());
    useCase = new DeleteWarrantyUseCase({ repository });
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

describe('DeleteWarrantyUseCase', () => {

    test('borra la garantía cuando existe', async () => {
        await seed('war-1');

        await useCase.execute('war-1');

        expect(await repository.findById('war-1')).toBeNull();
    });

    test('lanza NotFoundError cuando la garantía no existe', async () => {
        await expect(useCase.execute('desconocida')).rejects.toThrow(NotFoundError);
    });

});
