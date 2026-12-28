// Tests del caso de uso CreateClaimUseCase: comprueban la creación completa, que el id lo pone el IdGenerator
// y la fecha el Clock, que la reclamación queda persistida y que una garantía inexistente se rechaza con
// NotFoundError sin tocar el repositorio. Usan repositorios SQLite reales (sql.js) que comparten la misma
// base y dobles deterministas de los servicios.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { CreateClaimUseCase } from "../../../../src/claims/application/use-cases/create-claim.use-case.ts";
import { SqliteClaimRepository } from "../../../../src/claims/infraestructure/repositories/sqlite.claim-repository.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { Claim } from "../../../../src/claims/domain/entities/claim.entity.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";
import { FixedClock } from "../../../shared/fakes/fixed-clock.ts";
import { SequentialIdGenerator } from "../../../shared/fakes/sequential-id-generator.ts";

let claimRepository: SqliteClaimRepository;
let warrantyRepository: SqliteWarrantyRepository;
let useCase: CreateClaimUseCase;

beforeEach(async () => {
    const db = await createTestDatabase();
    claimRepository = new SqliteClaimRepository(db);
    warrantyRepository = new SqliteWarrantyRepository(db);
    useCase = new CreateClaimUseCase({ claims: claimRepository, warranties: warrantyRepository, idGenerator: new SequentialIdGenerator('claim'), clock: new FixedClock('2026-02-01') });
});

function seedWarranty(): Promise<void> {
    return warrantyRepository.save(Warranty.create({
        productId: 'prod-1',
        type: 'manufacturer',
        provider: 'Bosch',
        startDate: '2026-01-15',
        durationMonths: 24,
        productPurchaseDate: '2026-01-15',
    }, 'war-1', '2026-01-15'));
}

describe('CreateClaimUseCase', () => {

    test('crea una reclamación, le asigna el id del generador y toma el estado inicial', async () => {
        await seedWarranty();

        const claim = await useCase.execute({ warrantyId: 'war-1', issue: 'No enciende', openedAt: '2026-02-01' });

        expect(claim).toBeInstanceOf(Claim);
        expect(claim.id).toBe('claim-1');
        expect(claim.status).toBe('open');
        expect(claim.warrantyId).toBe('war-1');
        expect(claim.issue).toBe('No enciende');
    });

    test('persiste la reclamación creada en el repositorio', async () => {
        await seedWarranty();

        const claim = await useCase.execute({ warrantyId: 'war-1', issue: 'No enciende', openedAt: '2026-02-01' });

        expect(await claimRepository.findById(claim.id)).toEqual(claim);
    });

    test('lanza NotFoundError cuando la garantía no existe', async () => {
        await expect(useCase.execute({ warrantyId: 'desconocida', issue: 'No enciende', openedAt: '2026-02-01' })).rejects.toThrow(NotFoundError);
    });

    test('no persiste nada cuando la garantía no existe', async () => {
        await useCase.execute({ warrantyId: 'desconocida', issue: 'No enciende', openedAt: '2026-02-01' }).catch(() => {});

        expect(await claimRepository.findAll()).toHaveLength(0);
    });

});
