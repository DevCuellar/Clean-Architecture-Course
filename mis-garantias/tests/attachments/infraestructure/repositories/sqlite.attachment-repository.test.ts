// Tests del repositorio SQLite de Attachment: persistencia y consulta reales contra sql.js. Verifican el
// round-trip entidad -> fila -> entidad y, sobre todo, la consulta polimórfica por dueño (owner_type +
// owner_id), además del upsert de save y el borrado.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Attachment } from "../../../../src/attachments/domain/entities/attachment.entity.ts";
import { SqliteAttachmentRepository } from "../../../../src/attachments/infraestructure/repositories/sqlite.attachment-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteAttachmentRepository;

beforeEach(async () => {
    repository = new SqliteAttachmentRepository(await createTestDatabase());
});

function buildAttachment(id: string, overrides: Partial<Parameters<typeof Attachment.create>[0]> = {}): Attachment {
    return Attachment.create(
        {
            ownerType: 'product',
            ownerId: 'prod-1',
            kind: 'receipt',
            fileUri: 'file:///ticket.png',
            fileName: 'ticket.png',
            mimeType: 'image/png',
            sizeBytes: 2048,
            ...overrides,
        },
        id,
        '2026-01-15',
    );
}

describe('SqliteAttachmentRepository', () => {

    test('guarda un adjunto y lo recupera por id conservando todos los campos', async () => {
        const attachment = buildAttachment('att-1');
        await repository.save(attachment);

        const found = await repository.findById('att-1');

        expect(found).toBeInstanceOf(Attachment);
        expect(found).toEqual(attachment);
    });

    test('findById devuelve null cuando el adjunto no existe', async () => {
        expect(await repository.findById('desconocido')).toBeNull();
    });

    test('findByOwner filtra por tipo e id de dueño', async () => {
        await repository.save(buildAttachment('att-1', { ownerType: 'product', ownerId: 'prod-1' }));
        await repository.save(buildAttachment('att-2', { ownerType: 'warranty', ownerId: 'prod-1' }));
        await repository.save(buildAttachment('att-3', { ownerType: 'product', ownerId: 'prod-2' }));

        const found = await repository.findByOwner('product', 'prod-1');

        expect(found.map(a => a.id)).toEqual(['att-1']);
    });

    test('save actúa como upsert: vuelve a guardar el mismo id sin duplicar', async () => {
        await repository.save(buildAttachment('att-1', { fileName: 'viejo.png' }));
        await repository.save(buildAttachment('att-1', { fileName: 'nuevo.png' }));

        const found = await repository.findByOwner('product', 'prod-1');
        expect(found).toHaveLength(1);
        expect(found[0].fileName).toBe('nuevo.png');
    });

    test('delete elimina el adjunto', async () => {
        await repository.save(buildAttachment('att-1'));

        await repository.delete('att-1');

        expect(await repository.findById('att-1')).toBeNull();
    });
});
