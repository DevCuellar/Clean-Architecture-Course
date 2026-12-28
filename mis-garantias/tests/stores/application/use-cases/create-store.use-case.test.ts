// Tests del caso de uso CreateStoreUseCase: comprueban la creación completa, que el id lo pone el
// IdGenerator y la fecha el Clock, que la tienda queda persistida y que una entrada inválida se rechaza
// sin tocar el repositorio. Usan el repositorio SQLite real (sql.js) y dobles deterministas de los servicios.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { CreateStoreUseCase } from "../../../../src/stores/application/use-cases/create-store.use-case.ts";
import { SqliteStoreRepository } from "../../../../src/stores/infraestructure/repositories/sqlite.store-repository.ts";
import { Store, type CreateStoreData } from "../../../../src/stores/domain/entities/store.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";
import { FixedClock } from "../../../shared/fakes/fixed-clock.ts";
import { SequentialIdGenerator } from "../../../shared/fakes/sequential-id-generator.ts";

let repository: SqliteStoreRepository;
let useCase: CreateStoreUseCase;

beforeEach(async () => {
    repository = new SqliteStoreRepository(await createTestDatabase());
    useCase = new CreateStoreUseCase({ repository, idGenerator: new SequentialIdGenerator('store'), clock: new FixedClock('2026-02-01') });
});

function validInput(overrides: Partial<CreateStoreData> = {}): CreateStoreData {
    return {
        name: 'MediaMarkt',
        ...overrides,
    };
}

describe('CreateStoreUseCase', () => {

    test('crea una tienda, le asigna el id del generador y la fecha del reloj', async () => {
        const store = await useCase.execute(validInput());

        expect(store).toBeInstanceOf(Store);
        expect(store.id).toBe('store-1');
        expect(store.name).toBe('MediaMarkt');
        expect(store.createdAt).toBe('2026-02-01');
    });

    test('persiste la tienda creada en el repositorio', async () => {
        const store = await useCase.execute(validInput());

        expect(await repository.findById(store.id)).toEqual(store);
    });

    test('rechaza la creación con datos inválidos', async () => {
        await expect(useCase.execute(validInput({ name: '' }))).rejects.toThrow(ValidationError);
    });

    test('no persiste nada cuando la validación falla', async () => {
        await useCase.execute(validInput({ name: '' })).catch(() => {});

        expect(await repository.findAll()).toHaveLength(0);
    });

    test('rechaza la creación con un email con formato inválido', async () => {
        await expect(useCase.execute(validInput({ name: 'X', email: 'noesemail' }))).rejects.toThrow(ValidationError);
    });

});
