// Tests del caso de uso ListStoresUseCase: devuelve lista vacía sin tiendas y todas las guardadas cuando
// las hay. Usa el repositorio SQLite real sembrado con entidades construidas directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListStoresUseCase } from "../../../../src/stores/application/use-cases/list-stores.use-case.ts";
import { SqliteStoreRepository } from "../../../../src/stores/infraestructure/repositories/sqlite.store-repository.ts";
import { Store } from "../../../../src/stores/domain/entities/store.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteStoreRepository;
let useCase: ListStoresUseCase;

beforeEach(async () => {
    repository = new SqliteStoreRepository(await createTestDatabase());
    useCase = new ListStoresUseCase({ repository });
});

function seed(id: string): Promise<void> {
    return repository.save(Store.create({ name: 'Tienda' }, id, '2026-01-01'));
}

describe('ListStoresUseCase', () => {

    test('devuelve una lista vacía cuando no hay tiendas', async () => {
        expect(await useCase.execute()).toEqual([]);
    });

    test('devuelve todas las tiendas guardadas', async () => {
        await seed('store-1');
        await seed('store-2');

        const stores = await useCase.execute();

        expect(stores.map(s => s.id).sort()).toEqual(['store-1', 'store-2']);
    });

});
