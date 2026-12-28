// Tests del repositorio SQLite de Warranty: persistencia y consulta reales contra sql.js. Verifican el
// round-trip entidad -> fila -> entidad (incluido el campo derivado endDate que sí se persiste y el booleano
// isArchived como 0/1), la consulta por producto, el upsert de save y el borrado.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteWarrantyRepository;

beforeEach(async () => {
    repository = new SqliteWarrantyRepository(await createTestDatabase());
});

function buildWarranty(id: string, overrides: Partial<Parameters<typeof Warranty.create>[0]> = {}): Warranty {
    return Warranty.create(
        {
            productId: 'prod-1',
            type: 'manufacturer',
            provider: 'Bosch',
            startDate: '2026-01-15',
            durationMonths: 24,
            productPurchaseDate: '2026-01-10',
            policyNumber: 'POL-123',
            ...overrides,
        },
        id,
        '2026-01-15',
    );
}

describe('SqliteWarrantyRepository', () => {

    test('guarda una garantía y la recupera por id conservando todos los campos', async () => {
        const warranty = buildWarranty('war-1');
        await repository.save(warranty);

        const found = await repository.findById('war-1');

        expect(found).toBeInstanceOf(Warranty);
        expect(found).toEqual(warranty);
    });

    test('restaura el endDate derivado tal como se calculó al crear', async () => {
        const warranty = buildWarranty('war-1');
        await repository.save(warranty);

        const found = await repository.findById('war-1');

        expect(found?.endDate).toBe('2028-01-15');
    });

    test('conserva el booleano isArchived', async () => {
        await repository.save(buildWarranty('war-1', { isArchived: true }));

        const found = await repository.findById('war-1');

        expect(found?.isArchived).toBe(true);
    });

    test('findById devuelve null cuando la garantía no existe', async () => {
        expect(await repository.findById('desconocida')).toBeNull();
    });

    test('findByProductId devuelve solo las garantías de ese producto', async () => {
        await repository.save(buildWarranty('war-1', { productId: 'prod-1' }));
        await repository.save(buildWarranty('war-2', { productId: 'prod-2' }));

        const found = await repository.findByProductId('prod-1');

        expect(found.map(w => w.id)).toEqual(['war-1']);
    });

    test('save actúa como upsert: vuelve a guardar el mismo id sin duplicar', async () => {
        await repository.save(buildWarranty('war-1', { provider: 'Bosch' }));
        await repository.save(buildWarranty('war-1', { provider: 'Samsung' }));

        const all = await repository.findAll();
        expect(all).toHaveLength(1);
        expect(all[0].provider).toBe('Samsung');
    });

    test('delete elimina la garantía', async () => {
        await repository.save(buildWarranty('war-1'));

        await repository.delete('war-1');

        expect(await repository.findById('war-1')).toBeNull();
    });
});
