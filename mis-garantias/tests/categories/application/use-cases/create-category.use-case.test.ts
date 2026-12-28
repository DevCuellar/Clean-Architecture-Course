// Tests del caso de uso CreateCategoryUseCase: comprueban la creación completa, que el id lo pone el
// IdGenerator y la fecha el Clock, que la categoría queda persistida y que una entrada inválida se rechaza
// sin tocar el repositorio. Usan el repositorio SQLite real (sql.js) y dobles deterministas de los servicios.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { CreateCategoryUseCase } from "../../../../src/categories/application/use-cases/create-category.use-case.ts";
import { SqliteCategoryRepository } from "../../../../src/categories/infraestructure/repositories/sqlite.category-repository.ts";
import { Category, type CreateCategoryData } from "../../../../src/categories/domain/entities/category.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";
import { FixedClock } from "../../../shared/fakes/fixed-clock.ts";
import { SequentialIdGenerator } from "../../../shared/fakes/sequential-id-generator.ts";

let repository: SqliteCategoryRepository;
let useCase: CreateCategoryUseCase;

beforeEach(async () => {
    repository = new SqliteCategoryRepository(await createTestDatabase());
    useCase = new CreateCategoryUseCase({ repository, idGenerator: new SequentialIdGenerator('cat'), clock: new FixedClock('2026-02-01') });
});

function validInput(overrides: Partial<CreateCategoryData> = {}): CreateCategoryData {
    return {
        name: 'Electrónica',
        icon: 'tv',
        color: '#FF0000',
        defaultWarrantyMonths: 24,
        ...overrides,
    };
}

describe('CreateCategoryUseCase', () => {

    test('crea una categoría, le asigna el id del generador y la fecha del reloj', async () => {
        const category = await useCase.execute(validInput());

        expect(category).toBeInstanceOf(Category);
        expect(category.id).toBe('cat-1');
        expect(category.name).toBe('Electrónica');
        expect(category.createdAt).toBe('2026-02-01');
    });

    test('persiste la categoría creada en el repositorio', async () => {
        const category = await useCase.execute(validInput());

        expect(await repository.findById(category.id)).toEqual(category);
    });

    test('rechaza la creación con datos inválidos', async () => {
        await expect(useCase.execute(validInput({ name: '' }))).rejects.toThrow(ValidationError);
    });

    test('no persiste nada cuando la validación falla', async () => {
        await useCase.execute(validInput({ name: '' })).catch(() => {});

        expect(await repository.findAll()).toHaveLength(0);
    });

});
