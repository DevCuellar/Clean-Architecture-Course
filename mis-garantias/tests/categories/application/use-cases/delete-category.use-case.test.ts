// Tests del caso de uso DeleteCategoryUseCase: borra una categoría normal, rechaza con ConflictError las
// categorías del sistema (isSystem) y lanza NotFoundError cuando no existe. Usa el repositorio SQLite real
// sembrado con entidades construidas directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { DeleteCategoryUseCase } from "../../../../src/categories/application/use-cases/delete-category.use-case.ts";
import { SqliteCategoryRepository } from "../../../../src/categories/infraestructure/repositories/sqlite.category-repository.ts";
import { Category } from "../../../../src/categories/domain/entities/category.entity.ts";
import { ConflictError, NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteCategoryRepository;
let useCase: DeleteCategoryUseCase;

beforeEach(async () => {
    repository = new SqliteCategoryRepository(await createTestDatabase());
    useCase = new DeleteCategoryUseCase({ repository });
});

function seed(id: string, isSystem = false): Promise<void> {
    return repository.save(Category.create({ name: 'Electrónica', icon: 'tv', color: '#FF0000', defaultWarrantyMonths: 24, isSystem }, id, '2026-01-01'));
}

describe('DeleteCategoryUseCase', () => {

    test('borra una categoría normal', async () => {
        await seed('cat-1');

        await useCase.execute('cat-1');

        expect(await repository.findById('cat-1')).toBeNull();
    });

    test('rechaza con ConflictError una categoría del sistema', async () => {
        await seed('cat-1', true);

        await expect(useCase.execute('cat-1')).rejects.toThrow(ConflictError);
        expect(await repository.findById('cat-1')).not.toBeNull();
    });

    test('lanza NotFoundError cuando la categoría no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
