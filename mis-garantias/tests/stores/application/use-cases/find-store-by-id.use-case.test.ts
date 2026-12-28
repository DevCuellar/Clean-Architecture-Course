// Tests del caso de uso FindStoreByIdUseCase: devuelve la tienda cuando existe y lanza NotFoundError
// cuando no. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { FindStoreByIdUseCase } from "../../../../src/stores/application/use-cases/find-store-by-id.use-case.ts";
import { SqliteStoreRepository } from "../../../../src/stores/infraestructure/repositories/sqlite.store-repository.ts";
import { Store } from "../../../../src/stores/domain/entities/store.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteStoreRepository;
let useCase: FindStoreByIdUseCase;

beforeEach(async () => {
    repository = new SqliteStoreRepository(await createTestDatabase());
    useCase = new FindStoreByIdUseCase({ repository });
});

describe('FindStoreByIdUseCase', () => {

    test('devuelve la tienda cuando existe', async () => {
        const store = Store.create({ name: 'MediaMarkt' }, 'store-1', '2026-01-01');
        await repository.save(store);

        expect(await useCase.execute('store-1')).toEqual(store);
    });

    test('lanza NotFoundError cuando la tienda no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
