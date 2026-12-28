// Tests del caso de uso ListAttachmentsByOwnerUseCase: filtra los adjuntos por dueño (tipo + id) y devuelve
// una lista vacía cuando ningún adjunto coincide. Usa el repositorio SQLite real sembrado con entidades de
// dueños distintos para comprobar que el filtro es correcto.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListAttachmentsByOwnerUseCase } from "../../../../src/attachments/application/use-cases/list-attachments-by-owner.use-case.ts";
import { SqliteAttachmentRepository } from "../../../../src/attachments/infraestructure/repositories/sqlite.attachment-repository.ts";
import { Attachment } from "../../../../src/attachments/domain/entities/attachment.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteAttachmentRepository;
let useCase: ListAttachmentsByOwnerUseCase;

beforeEach(async () => {
    repository = new SqliteAttachmentRepository(await createTestDatabase());
    useCase = new ListAttachmentsByOwnerUseCase({ repository });

    await repository.save(Attachment.create({ ownerType: 'product', ownerId: 'prod-1', kind: 'photo', fileUri: 'file:///a.jpg', fileName: 'a.jpg', mimeType: 'image/jpeg', sizeBytes: 1024 }, 'att-1', '2026-01-01'));
    await repository.save(Attachment.create({ ownerType: 'warranty', ownerId: 'war-1', kind: 'warranty_card', fileUri: 'file:///b.pdf', fileName: 'b.pdf', mimeType: 'application/pdf', sizeBytes: 2048 }, 'att-2', '2026-01-02'));
});

describe('ListAttachmentsByOwnerUseCase', () => {

    test('devuelve solo los adjuntos del dueño indicado', async () => {
        const attachments = await useCase.execute('product', 'prod-1');

        expect(attachments).toHaveLength(1);
        expect(attachments[0].id).toBe('att-1');
        expect(attachments[0].ownerType).toBe('product');
        expect(attachments[0].ownerId).toBe('prod-1');
    });

    test('devuelve una lista vacía cuando ningún adjunto coincide con el dueño', async () => {
        expect(await useCase.execute('claim', 'claim-1')).toEqual([]);
    });

});
