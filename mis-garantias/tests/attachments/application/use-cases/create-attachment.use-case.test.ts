// Tests del caso de uso CreateAttachmentUseCase: comprueban la creación completa, que el id lo pone el
// IdGenerator y la fecha el Clock, que el adjunto queda persistido, que una entrada inválida se rechaza sin
// tocar el repositorio y que se exige integridad referencial (el dueño debe existir). Usan repositorios SQLite
// reales (sql.js) que comparten la misma base y dobles deterministas de los servicios.

import { beforeEach, describe, expect, test } from "@jest/globals";
import type { SQLiteDatabase } from "expo-sqlite";
import { CreateAttachmentUseCase } from "../../../../src/attachments/application/use-cases/create-attachment.use-case.ts";
import { SqliteAttachmentRepository } from "../../../../src/attachments/infraestructure/repositories/sqlite.attachment-repository.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { SqliteClaimRepository } from "../../../../src/claims/infraestructure/repositories/sqlite.claim-repository.ts";
import { Attachment, type CreateAttachmentData } from "../../../../src/attachments/domain/entities/attachment.entity.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { NotFoundError, ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";
import { FixedClock } from "../../../shared/fakes/fixed-clock.ts";
import { SequentialIdGenerator } from "../../../shared/fakes/sequential-id-generator.ts";

let db: SQLiteDatabase;
let attachments: SqliteAttachmentRepository;
let products: SqliteProductRepository;
let warranties: SqliteWarrantyRepository;
let claims: SqliteClaimRepository;
let useCase: CreateAttachmentUseCase;

beforeEach(async () => {
    db = await createTestDatabase();
    attachments = new SqliteAttachmentRepository(db);
    products = new SqliteProductRepository(db);
    warranties = new SqliteWarrantyRepository(db);
    claims = new SqliteClaimRepository(db);

    // Dueño válido que el caso de uso espera encontrar.
    await products.save(Product.create({ name: 'Lavadora', categoryId: 'cat-1', purchaseDate: '2026-01-15' }, 'prod-1', '2026-01-15'));

    useCase = new CreateAttachmentUseCase({ attachments, products, warranties, claims, idGenerator: new SequentialIdGenerator('att'), clock: new FixedClock('2026-02-01') });
});

function validInput(overrides: Partial<CreateAttachmentData> = {}): CreateAttachmentData {
    return {
        ownerType: 'product',
        ownerId: 'prod-1',
        kind: 'photo',
        fileUri: 'file:///x.jpg',
        fileName: 'x.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 1024,
        ...overrides,
    };
}

describe('CreateAttachmentUseCase', () => {

    test('crea un adjunto, le asigna el id del generador y la fecha del reloj', async () => {
        const attachment = await useCase.execute(validInput());

        expect(attachment).toBeInstanceOf(Attachment);
        expect(attachment.id).toBe('att-1');
        expect(attachment.ownerId).toBe('prod-1');
        expect(attachment.createdAt).toBe('2026-02-01');
    });

    test('persiste el adjunto creado en el repositorio', async () => {
        const attachment = await useCase.execute(validInput());

        expect(await attachments.findById(attachment.id)).toEqual(attachment);
    });

    test('rechaza la creación con datos inválidos', async () => {
        await expect(useCase.execute(validInput({ mimeType: 'text/plain' }))).rejects.toThrow(ValidationError);
    });

    test('no persiste nada cuando la validación falla', async () => {
        await useCase.execute(validInput({ sizeBytes: 0 })).catch(() => {});

        expect(await attachments.findByOwner('product', 'prod-1')).toHaveLength(0);
    });

    test('rechaza la creación cuando el dueño no existe', async () => {
        await expect(useCase.execute(validInput({ ownerId: 'prod-inexistente' }))).rejects.toThrow(NotFoundError);
    });

    test('no persiste el adjunto cuando el dueño no existe', async () => {
        await useCase.execute(validInput({ ownerId: 'prod-inexistente' })).catch(() => {});

        expect(await attachments.findByOwner('product', 'prod-inexistente')).toHaveLength(0);
    });

});
