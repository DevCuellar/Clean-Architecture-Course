// Tests del caso de uso ListClaimsUseCase: devuelve lista vacía sin reclamaciones y todas las guardadas cuando
// las hay. Usa el repositorio SQLite real sembrado con entidades construidas directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListClaimsUseCase } from "../../../../src/claims/application/use-cases/list-claims.use-case.ts";
import { SqliteClaimRepository } from "../../../../src/claims/infraestructure/repositories/sqlite.claim-repository.ts";
import { Claim } from "../../../../src/claims/domain/entities/claim.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteClaimRepository;
let useCase: ListClaimsUseCase;

beforeEach(async () => {
    repository = new SqliteClaimRepository(await createTestDatabase());
    useCase = new ListClaimsUseCase({ repository });
});

function seed(id: string): Promise<void> {
    return repository.save(Claim.create({ warrantyId: 'war-1', issue: 'X', openedAt: '2026-02-01', warrantyEndDate: '2028-01-15' }, id, '2026-02-01'));
}

describe('ListClaimsUseCase', () => {

    test('devuelve una lista vacía cuando no hay reclamaciones', async () => {
        expect(await useCase.execute()).toEqual([]);
    });

    test('devuelve todas las reclamaciones guardadas', async () => {
        await seed('claim-1');
        await seed('claim-2');

        const claims = await useCase.execute();

        expect(claims.map(c => c.id).sort()).toEqual(['claim-1', 'claim-2']);
    });

});
