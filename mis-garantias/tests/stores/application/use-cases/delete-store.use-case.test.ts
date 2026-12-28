// Tests del caso de uso DeleteStoreUseCase: borra una tienda existente y lanza NotFoundError cuando no
// existe. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { DeleteStoreUseCase } from "../../../../src/stores/application/use-cases/delete-store.use-case.ts";
import { SqliteStoreRepository } from "../../../../src/stores/infraestructure/repositories/sqlite.store-repository.ts";
import { Store } from "../../../../src/stores/domain/entities/store.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteStoreRepository;
let useCase: DeleteStoreUseCase;

beforeEach(async () => {
    repository = new SqliteStoreRepository(await createTestDatabase());
    useCase = new DeleteStoreUseCase({ repository });
});

describe('DeleteStoreUseCase', () => {

    test('borra una tienda existente', async () => {
        await repository.save(Store.create({ name: 'MediaMarkt' }, 'store-1', '2026-01-01'));

        await useCase.execute('store-1');

        expect(await repository.findById('store-1')).toBeNull();
    });

    test('lanza NotFoundError cuando la tienda no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
