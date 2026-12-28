// Tests del caso de uso DeleteProductUseCase: verifican el borrado en cascada real contra SQLite. Siembran un
// producto con garantía, reclamación, recordatorio y adjuntos (de producto, garantía y reclamación) más un
// segundo producto intacto, borran el primero y comprueban que desaparece con todos sus hijos sin tocar el otro.

import { beforeEach, describe, expect, test } from "@jest/globals";
import type { SQLiteDatabase } from "expo-sqlite";
import { DeleteProductUseCase } from "../../../../src/products/application/use-cases/delete-product.use-case.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { SqliteClaimRepository } from "../../../../src/claims/infraestructure/repositories/sqlite.claim-repository.ts";
import { SqliteReminderRepository } from "../../../../src/reminders/infraestructure/repositories/sqlite.reminder-repository.ts";
import { SqliteAttachmentRepository } from "../../../../src/attachments/infraestructure/repositories/sqlite.attachment-repository.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { Claim } from "../../../../src/claims/domain/entities/claim.entity.ts";
import { Reminder } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { Attachment, type AttachmentOwner } from "../../../../src/attachments/domain/entities/attachment.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let db: SQLiteDatabase;
let products: SqliteProductRepository;
let warranties: SqliteWarrantyRepository;
let claims: SqliteClaimRepository;
let reminders: SqliteReminderRepository;
let attachments: SqliteAttachmentRepository;
let useCase: DeleteProductUseCase;

const NOW = '2026-02-01';

beforeEach(async () => {
    db = await createTestDatabase();
    products = new SqliteProductRepository(db);
    warranties = new SqliteWarrantyRepository(db);
    claims = new SqliteClaimRepository(db);
    reminders = new SqliteReminderRepository(db);
    attachments = new SqliteAttachmentRepository(db);
    useCase = new DeleteProductUseCase({ products, warranties, claims, reminders, attachments });
});

function seedAttachment(id: string, ownerType: AttachmentOwner, ownerId: string): Promise<void> {
    return attachments.save(Attachment.create({
        ownerType,
        ownerId,
        kind: 'photo',
        fileUri: `file:///${id}.jpg`,
        fileName: `${id}.jpg`,
        mimeType: 'image/jpeg',
        sizeBytes: 1024,
    }, id, NOW));
}

// Siembra un producto con una garantía y, colgando de ella, una reclamación y un recordatorio, más un
// adjunto por cada nivel (producto, garantía, reclamación). Devuelve los ids creados.
async function seedProductTree(suffix: string) {
    const productId = `prod-${suffix}`;
    const warrantyId = `war-${suffix}`;
    const claimId = `claim-${suffix}`;
    const reminderId = `rem-${suffix}`;

    await products.save(Product.create({ name: 'Lavadora', categoryId: 'cat-1', purchaseDate: '2026-01-15' }, productId, NOW));
    await warranties.save(Warranty.create({
        productId,
        type: 'manufacturer',
        provider: 'Bosch',
        startDate: '2026-01-15',
        durationMonths: 24,
        productPurchaseDate: '2026-01-15',
    }, warrantyId, NOW));
    const warrantyEndDate = '2028-01-15';
    await claims.save(Claim.create({ warrantyId, issue: 'No enciende', openedAt: NOW, warrantyEndDate }, claimId, NOW));
    await reminders.save(Reminder.create({ warrantyId, offsetDays: 30, warrantyEndDate }, reminderId, NOW));
    await seedAttachment(`att-prod-${suffix}`, 'product', productId);
    await seedAttachment(`att-war-${suffix}`, 'warranty', warrantyId);
    await seedAttachment(`att-claim-${suffix}`, 'claim', claimId);

    return { productId, warrantyId, claimId, reminderId };
}

describe('DeleteProductUseCase', () => {

    test('lanza NotFoundError cuando el producto no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

    test('borra el producto y toda su descendencia (garantía, reclamación, recordatorio y adjuntos)', async () => {
        const { productId, warrantyId, claimId } = await seedProductTree('1');

        await useCase.execute(productId);

        expect(await products.findById(productId)).toBeNull();
        expect(await warranties.findByProductId(productId)).toHaveLength(0);
        expect(await claims.findByWarrantyId(warrantyId)).toHaveLength(0);
        expect(await reminders.findByWarrantyId(warrantyId)).toHaveLength(0);
        expect(await attachments.findByOwner('product', productId)).toHaveLength(0);
        expect(await attachments.findByOwner('warranty', warrantyId)).toHaveLength(0);
        expect(await attachments.findByOwner('claim', claimId)).toHaveLength(0);
    });

    test('no afecta a otros productos ni a su descendencia', async () => {
        const first = await seedProductTree('1');
        const second = await seedProductTree('2');

        await useCase.execute(first.productId);

        expect(await products.findById(second.productId)).not.toBeNull();
        expect(await warranties.findByProductId(second.productId)).toHaveLength(1);
        expect(await claims.findByWarrantyId(second.warrantyId)).toHaveLength(1);
        expect(await reminders.findByWarrantyId(second.warrantyId)).toHaveLength(1);
        expect(await attachments.findByOwner('product', second.productId)).toHaveLength(1);
    });

});
