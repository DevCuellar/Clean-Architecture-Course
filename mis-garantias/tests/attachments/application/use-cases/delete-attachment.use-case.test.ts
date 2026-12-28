// Tests del caso de uso DeleteAttachmentUseCase: borra un adjunto existente y lanza NotFoundError cuando el
// adjunto no existe. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { DeleteAttachmentUseCase } from "../../../../src/attachments/application/use-cases/delete-attachment.use-case.ts";
import { SqliteAttachmentRepository } from "../../../../src/attachments/infraestructure/repositories/sqlite.attachment-repository.ts";
import { Attachment } from "../../../../src/attachments/domain/entities/attachment.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteAttachmentRepository;
let useCase: DeleteAttachmentUseCase;

beforeEach(async () => {
    repository = new SqliteAttachmentRepository(await createTestDatabase());
    useCase = new DeleteAttachmentUseCase({ repository });
});

describe('DeleteAttachmentUseCase', () => {

    test('borra el adjunto cuando existe', async () => {
        const attachment = Attachment.create({ ownerType: 'product', ownerId: 'prod-1', kind: 'photo', fileUri: 'file:///x.jpg', fileName: 'x.jpg', mimeType: 'image/jpeg', sizeBytes: 1024 }, 'att-1', '2026-01-01');
        await repository.save(attachment);

        await useCase.execute('att-1');

        expect(await repository.findById('att-1')).toBeNull();
    });

    test('lanza NotFoundError cuando el adjunto no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
