// Tests del caso de uso FindAttachmentByIdUseCase: devuelve el adjunto cuando existe y lanza NotFoundError
// cuando no. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { FindAttachmentByIdUseCase } from "../../../../src/attachments/application/use-cases/find-attachment-by-id.use-case.ts";
import { SqliteAttachmentRepository } from "../../../../src/attachments/infraestructure/repositories/sqlite.attachment-repository.ts";
import { Attachment } from "../../../../src/attachments/domain/entities/attachment.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteAttachmentRepository;
let useCase: FindAttachmentByIdUseCase;

beforeEach(async () => {
    repository = new SqliteAttachmentRepository(await createTestDatabase());
    useCase = new FindAttachmentByIdUseCase({ repository });
});

describe('FindAttachmentByIdUseCase', () => {

    test('devuelve el adjunto cuando existe', async () => {
        const attachment = Attachment.create({ ownerType: 'product', ownerId: 'prod-1', kind: 'photo', fileUri: 'file:///x.jpg', fileName: 'x.jpg', mimeType: 'image/jpeg', sizeBytes: 1024 }, 'att-1', '2026-01-01');
        await repository.save(attachment);

        expect(await useCase.execute('att-1')).toEqual(attachment);
    });

    test('lanza NotFoundError cuando el adjunto no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
