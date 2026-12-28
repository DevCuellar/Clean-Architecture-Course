// Tests del repositorio SQLite de Store: persistencia y consulta reales contra sql.js. Verifican el round-trip
// entidad -> fila -> entidad (con los contactos opcionales guardados como NULL y recuperados como undefined),
// el upsert de save, el listado y el borrado.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Store } from "../../../../src/stores/domain/entities/store.entity.ts";
import { SqliteStoreRepository } from "../../../../src/stores/infraestructure/repositories/sqlite.store-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteStoreRepository;

beforeEach(async () => {
    repository = new SqliteStoreRepository(await createTestDatabase());
});

function buildStore(id: string, overrides: Partial<Parameters<typeof Store.create>[0]> = {}): Store {
    return Store.create(
        { name: 'MediaMarkt', email: 'ventas@mediamarkt.es', phone: '600123123', ...overrides },
        id,
        '2026-01-01',
    );
}

describe('SqliteStoreRepository', () => {

    test('guarda una tienda y la recupera por id conservando todos los campos', async () => {
        const store = buildStore('store-1');
        await repository.save(store);

        const found = await repository.findById('store-1');

        expect(found).toBeInstanceOf(Store);
        expect(found).toEqual(store);
    });

    test('los contactos opcionales ausentes se recuperan como undefined', async () => {
        await repository.save(buildStore('store-1', { email: undefined, phone: undefined }));

        const found = await repository.findById('store-1');

        expect(found?.email).toBeUndefined();
        expect(found?.phone).toBeUndefined();
        expect(found?.website).toBeUndefined();
    });

    test('findById devuelve null cuando la tienda no existe', async () => {
        expect(await repository.findById('desconocida')).toBeNull();
    });

    test('save actúa como upsert: vuelve a guardar el mismo id sin duplicar', async () => {
        await repository.save(buildStore('store-1', { name: 'Vieja' }));
        await repository.save(buildStore('store-1', { name: 'Nueva' }));

        const all = await repository.findAll();
        expect(all).toHaveLength(1);
        expect(all[0].name).toBe('Nueva');
    });

    test('findAll devuelve todas las tiendas', async () => {
        await repository.save(buildStore('store-1'));
        await repository.save(buildStore('store-2'));

        const all = await repository.findAll();

        expect(all.map(s => s.id).sort()).toEqual(['store-1', 'store-2']);
    });

    test('delete elimina la tienda', async () => {
        await repository.save(buildStore('store-1'));

        await repository.delete('store-1');

        expect(await repository.findById('store-1')).toBeNull();
    });
});
