// Tests del caso de uso ListClaimsByWarrantyUseCase: filtra las reclamaciones por garantía y devuelve lista
// vacía cuando ninguna coincide. Usa el repositorio SQLite real sembrado con entidades construidas directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListClaimsByWarrantyUseCase } from "../../../../src/claims/application/use-cases/list-claims-by-warranty.use-case.ts";
import { SqliteClaimRepository } from "../../../../src/claims/infraestructure/repositories/sqlite.claim-repository.ts";
import { Claim } from "../../../../src/claims/domain/entities/claim.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteClaimRepository;
let useCase: ListClaimsByWarrantyUseCase;

beforeEach(async () => {
    repository = new SqliteClaimRepository(await createTestDatabase());
    useCase = new ListClaimsByWarrantyUseCase({ repository });
});

function seed(id: string, warrantyId: string): Promise<void> {
    return repository.save(Claim.create({ warrantyId, issue: 'X', openedAt: '2026-02-01', warrantyEndDate: '2028-01-15' }, id, '2026-02-01'));
}

describe('ListClaimsByWarrantyUseCase', () => {

    test('devuelve solo las reclamaciones de la garantía indicada', async () => {
        await seed('claim-1', 'war-1');
        await seed('claim-2', 'war-1');
        await seed('claim-3', 'war-2');

        const claims = await useCase.execute('war-1');

        expect(claims.map(c => c.id).sort()).toEqual(['claim-1', 'claim-2']);
    });

    test('devuelve una lista vacía cuando ninguna reclamación coincide', async () => {
        await seed('claim-1', 'war-1');

        expect(await useCase.execute('war-9')).toEqual([]);
    });

});
