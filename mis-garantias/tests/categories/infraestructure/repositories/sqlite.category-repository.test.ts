// Tests del repositorio SQLite de Category: persistencia y consulta reales contra sql.js. Verifican el
// round-trip entidad -> fila -> entidad (incluido el booleano isSystem guardado como 0/1), el upsert de save,
// el listado y el borrado.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Category } from "../../../../src/categories/domain/entities/category.entity.ts";
import { SqliteCategoryRepository } from "../../../../src/categories/infraestructure/repositories/sqlite.category-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteCategoryRepository;

beforeEach(async () => {
    repository = new SqliteCategoryRepository(await createTestDatabase());
});

function buildCategory(id: string, overrides: Partial<Parameters<typeof Category.create>[0]> = {}): Category {
    return Category.create(
        { name: 'Electrodomésticos', icon: 'washer', color: '#FF8800', defaultWarrantyMonths: 24, ...overrides },
        id,
        '2026-01-01',
    );
}

describe('SqliteCategoryRepository', () => {

    test('guarda una categoría y la recupera por id conservando todos los campos', async () => {
        const category = buildCategory('cat-1', { isSystem: true });
        await repository.save(category);

        const found = await repository.findById('cat-1');

        expect(found).toBeInstanceOf(Category);
        expect(found).toEqual(category);
    });

    test('conserva el booleano isSystem en false', async () => {
        await repository.save(buildCategory('cat-1', { isSystem: false }));

        const found = await repository.findById('cat-1');

        expect(found?.isSystem).toBe(false);
    });

    test('findById devuelve null cuando la categoría no existe', async () => {
        expect(await repository.findById('desconocida')).toBeNull();
    });

    test('save actúa como upsert: vuelve a guardar el mismo id sin duplicar', async () => {
        await repository.save(buildCategory('cat-1', { name: 'Vieja' }));
        await repository.save(buildCategory('cat-1', { name: 'Nueva' }));

        const all = await repository.findAll();
        expect(all).toHaveLength(1);
        expect(all[0].name).toBe('Nueva');
    });

    test('findAll devuelve todas las categorías', async () => {
        await repository.save(buildCategory('cat-1'));
        await repository.save(buildCategory('cat-2'));

        const all = await repository.findAll();

        expect(all.map(c => c.id).sort()).toEqual(['cat-1', 'cat-2']);
    });

    test('delete elimina la categoría', async () => {
        await repository.save(buildCategory('cat-1'));

        await repository.delete('cat-1');

        expect(await repository.findById('cat-1')).toBeNull();
    });
});
