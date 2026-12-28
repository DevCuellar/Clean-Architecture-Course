// Tests de la entidad Attachment: creación/normalización, tipos de dueño y de adjunto válidos,
// restricción de MIME (solo imágenes o PDF) y el límite de tamaño de 10 MB.
// Sin ellos, podrían registrarse adjuntos que la app no podría mostrar.

import { describe, expect, test } from "@jest/globals";
import { Attachment } from "../../../../src/attachments/domain/entities/attachment.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const baseInput = {
    ownerType: 'product' as const,
    ownerId: 'prod-1',
    kind: 'invoice' as const,
    fileUri: 'file://doc.pdf',
    fileName: 'doc.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1024,
};

describe('Attachment entity', () => {

    test('crea un adjunto, normaliza sus campos y asigna el id', () => {
        const attachment = Attachment.create(
            { ...baseInput, ownerId: '  prod-1 ', fileName: '  doc.pdf ', mimeType: 'APPLICATION/PDF' },
            'att-1',
            '2026-01-01',
        );

        expect(attachment).toBeInstanceOf(Attachment);
        expect(attachment.id).toBe('att-1');
        expect(attachment.ownerId).toBe('prod-1');
        expect(attachment.fileName).toBe('doc.pdf');
        expect(attachment.mimeType).toBe('application/pdf');
        expect(attachment.createdAt).toBe('2026-01-01');
    });

    test('Rechaza el id vacío', () => {
        expect(() => Attachment.create(baseInput, '', '2026-01-01')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test('Rechaza un tipo de dueño no válido', () => {
        expect(() => Attachment.create({ ...baseInput, ownerType: 'order' as never }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('El tipo de dueño order no es válido'));
    });

    test('Rechaza el dueño vacío', () => {
        expect(() => Attachment.create({ ...baseInput, ownerId: '  ' }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('El dueño del adjunto es obligatorio'));
    });

    test('Rechaza un tipo de adjunto no válido', () => {
        expect(() => Attachment.create({ ...baseInput, kind: 'contract' as never }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('El tipo de adjunto contract no es válido'));
    });

    test('Rechaza la ruta del archivo vacía', () => {
        expect(() => Attachment.create({ ...baseInput, fileUri: '  ' }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('La ruta del archivo es obligatoria'));
    });

    test('Rechaza el nombre del archivo vacío', () => {
        expect(() => Attachment.create({ ...baseInput, fileName: '  ' }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('El nombre del archivo es obligatorio'));
    });

    test.each(['text/plain', 'application/msword', 'video/mp4', ''])('Rechaza el MIME no permitido %j', mimeType => {
        expect(() => Attachment.create({ ...baseInput, mimeType }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('El tipo de archivo debe ser una imagen (image/*) o un PDF (application/pdf)'));
    });

    test.each(['image/png', 'image/jpeg', 'application/pdf'])('Acepta el MIME permitido %j', mimeType => {
        expect(() => Attachment.create({ ...baseInput, mimeType }, 'att-1', '2026-01-01')).not.toThrow();
    });

    test.each([0, -1, 1024.5])('Rechaza el tamaño no válido %j', sizeBytes => {
        expect(() => Attachment.create({ ...baseInput, sizeBytes }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('El tamaño del archivo debe ser un entero mayor que cero'));
    });

    test('Rechaza un archivo que supera los 10 MB', () => {
        expect(() => Attachment.create({ ...baseInput, sizeBytes: MAX_SIZE_BYTES + 1 }, 'att-1', '2026-01-01'))
            .toThrow(new ValidationError('El archivo no puede superar los 10 MB'));
    });

    test('Acepta un archivo justo en el límite de 10 MB', () => {
        expect(() => Attachment.create({ ...baseInput, sizeBytes: MAX_SIZE_BYTES }, 'att-1', '2026-01-01')).not.toThrow();
    });

    test('Impide modificar los datos del adjunto en ejecución', () => {
        const attachment = Attachment.create(baseInput, 'att-1', '2026-01-01');

        expect(Reflect.set(attachment, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(attachment, 'sizeBytes', 999)).toBe(false);
        expect(attachment.id).toBe('att-1');
        expect(attachment.sizeBytes).toBe(1024);
    });
});
