// Tests del caso de uso ListCategoriesUseCase: devuelve lista vacía sin categorías y todas las guardadas
// cuando las hay. Usa el repositorio SQLite real sembrado con entidades construidas directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListCategoriesUseCase } from "../../../../src/categories/application/use-cases/list-categories.use-case.ts";
import { SqliteCategoryRepository } from "../../../../src/categories/infraestructure/repositories/sqlite.category-repository.ts";
import { Category } from "../../../../src/categories/domain/entities/category.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteCategoryRepository;
let useCase: ListCategoriesUseCase;

beforeEach(async () => {
    repository = new SqliteCategoryRepository(await createTestDatabase());
    useCase = new ListCategoriesUseCase({ repository });
});

function seed(id: string): Promise<void> {
    return repository.save(Category.create({ name: 'Electrónica', icon: 'tv', color: '#FF0000', defaultWarrantyMonths: 24 }, id, '2026-01-01'));
}

describe('ListCategoriesUseCase', () => {

    test('devuelve una lista vacía cuando no hay categorías', async () => {
        expect(await useCase.execute()).toEqual([]);
    });

    test('devuelve todas las categorías guardadas', async () => {
        await seed('cat-1');
        await seed('cat-2');

        const categories = await useCase.execute();

        expect(categories.map(c => c.id).sort()).toEqual(['cat-1', 'cat-2']);
    });

});
