// Tests del repositorio SQLite de Claim: persistencia y consulta reales contra sql.js. Verifican el round-trip
// entidad -> fila -> entidad (con ticket, fecha y texto de resolución opcionales como NULL/undefined), la
// consulta por garantía, el upsert de save y el borrado.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Claim } from "../../../../src/claims/domain/entities/claim.entity.ts";
import { SqliteClaimRepository } from "../../../../src/claims/infraestructure/repositories/sqlite.claim-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteClaimRepository;

beforeEach(async () => {
    repository = new SqliteClaimRepository(await createTestDatabase());
});

function buildClaim(id: string, overrides: Partial<Parameters<typeof Claim.create>[0]> = {}): Claim {
    return Claim.create(
        {
            warrantyId: 'war-1',
            issue: 'No enciende',
            openedAt: '2026-02-01',
            warrantyEndDate: '2028-01-15',
            ...overrides,
        },
        id,
        '2026-02-01',
    );
}

describe('SqliteClaimRepository', () => {

    test('guarda una reclamación y la recupera por id conservando todos los campos', async () => {
        const claim = buildClaim('claim-1', { ticketNumber: 'TK-9' });
        await repository.save(claim);

        const found = await repository.findById('claim-1');

        expect(found).toBeInstanceOf(Claim);
        expect(found).toEqual(claim);
    });

    test('round-trip de una reclamación resuelta con fecha y texto de resolución', async () => {
        const claim = buildClaim('claim-1', {
            status: 'resolved',
            resolvedAt: '2026-02-20',
            resolution: 'Reparada en garantía',
        });
        await repository.save(claim);

        const found = await repository.findById('claim-1');

        expect(found).toEqual(claim);
        expect(found?.resolvedAt).toBe('2026-02-20');
    });

    test('los campos opcionales ausentes se recuperan como undefined', async () => {
        await repository.save(buildClaim('claim-1'));

        const found = await repository.findById('claim-1');

        expect(found?.ticketNumber).toBeUndefined();
        expect(found?.resolvedAt).toBeUndefined();
        expect(found?.resolution).toBeUndefined();
    });

    test('findById devuelve null cuando la reclamación no existe', async () => {
        expect(await repository.findById('desconocida')).toBeNull();
    });

    test('findByWarrantyId devuelve solo las reclamaciones de esa garantía', async () => {
        await repository.save(buildClaim('claim-1', { warrantyId: 'war-1' }));
        await repository.save(buildClaim('claim-2', { warrantyId: 'war-2' }));

        const found = await repository.findByWarrantyId('war-1');

        expect(found.map(c => c.id)).toEqual(['claim-1']);
    });

    test('save actúa como upsert: vuelve a guardar el mismo id sin duplicar', async () => {
        await repository.save(buildClaim('claim-1', { issue: 'Problema viejo' }));
        await repository.save(buildClaim('claim-1', { issue: 'Problema nuevo' }));

        const all = await repository.findAll();
        expect(all).toHaveLength(1);
        expect(all[0].issue).toBe('Problema nuevo');
    });

    test('delete elimina la reclamación', async () => {
        await repository.save(buildClaim('claim-1'));

        await repository.delete('claim-1');

        expect(await repository.findById('claim-1')).toBeNull();
    });
});
