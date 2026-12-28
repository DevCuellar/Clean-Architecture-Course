// Tests del caso de uso FindCategoryByIdUseCase: devuelve la categoría cuando existe y lanza NotFoundError
// cuando no. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { FindCategoryByIdUseCase } from "../../../../src/categories/application/use-cases/find-category-by-id.use-case.ts";
import { SqliteCategoryRepository } from "../../../../src/categories/infraestructure/repositories/sqlite.category-repository.ts";
import { Category } from "../../../../src/categories/domain/entities/category.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteCategoryRepository;
let useCase: FindCategoryByIdUseCase;

beforeEach(async () => {
    repository = new SqliteCategoryRepository(await createTestDatabase());
    useCase = new FindCategoryByIdUseCase({ repository });
});

describe('FindCategoryByIdUseCase', () => {

    test('devuelve la categoría cuando existe', async () => {
        const category = Category.create({ name: 'Electrónica', icon: 'tv', color: '#FF0000', defaultWarrantyMonths: 24 }, 'cat-1', '2026-01-01');
        await repository.save(category);

        expect(await useCase.execute('cat-1')).toEqual(category);
    });

    test('lanza NotFoundError cuando la categoría no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
