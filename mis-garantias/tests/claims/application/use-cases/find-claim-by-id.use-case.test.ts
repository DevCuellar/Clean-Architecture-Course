// Tests del caso de uso FindClaimByIdUseCase: devuelve la reclamación cuando existe y lanza NotFoundError
// cuando no. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { FindClaimByIdUseCase } from "../../../../src/claims/application/use-cases/find-claim-by-id.use-case.ts";
import { SqliteClaimRepository } from "../../../../src/claims/infraestructure/repositories/sqlite.claim-repository.ts";
import { Claim } from "../../../../src/claims/domain/entities/claim.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteClaimRepository;
let useCase: FindClaimByIdUseCase;

beforeEach(async () => {
    repository = new SqliteClaimRepository(await createTestDatabase());
    useCase = new FindClaimByIdUseCase({ repository });
});

describe('FindClaimByIdUseCase', () => {

    test('devuelve la reclamación cuando existe', async () => {
        const claim = Claim.create({ warrantyId: 'war-1', issue: 'X', openedAt: '2026-02-01', warrantyEndDate: '2028-01-15' }, 'claim-1', '2026-02-01');
        await repository.save(claim);

        expect(await useCase.execute('claim-1')).toEqual(claim);
    });

    test('lanza NotFoundError cuando la reclamación no existe', async () => {
        await expect(useCase.execute('desconocida')).rejects.toThrow(NotFoundError);
    });

});
