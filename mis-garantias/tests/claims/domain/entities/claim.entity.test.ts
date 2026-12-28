// Tests de la entidad Claim: creación/normalización, estado por defecto, la regla de garantía vigente
// al abrir, y las reglas de resolución (los estados resuelto/rechazado exigen fecha de resolución,
// que no puede ser anterior a la apertura). Sin ellos, podrían registrarse reclamaciones imposibles.

import { describe, expect, test } from "@jest/globals";
import { Claim } from "../../../../src/claims/domain/entities/claim.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const baseInput = {
    warrantyId: 'war-1',
    issue: 'No enciende',
    openedAt: '2026-01-01',
    warrantyEndDate: '2027-01-01',
};

describe('Claim entity', () => {

    test('crea una reclamación, normaliza sus campos y usa "open" por defecto', () => {
        const claim = Claim.create({ ...baseInput, warrantyId: '  war-1 ', issue: '  No enciende ' }, 'claim-1', '2026-01-02');

        expect(claim).toBeInstanceOf(Claim);
        expect(claim.id).toBe('claim-1');
        expect(claim.warrantyId).toBe('war-1');
        expect(claim.issue).toBe('No enciende');
        expect(claim.status).toBe('open');
        expect(claim.updatedAt).toBe('2026-01-02');
    });

    test('Rechaza el id vacío', () => {
        expect(() => Claim.create(baseInput, '', '2026-01-02')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test.each(['', '   '])('Rechaza la garantía vacía %j', warrantyId => {
        expect(() => Claim.create({ ...baseInput, warrantyId }, 'claim-1', '2026-01-02'))
            .toThrow(new ValidationError('La garantía es obligatoria'));
    });

    test.each(['', '   '])('Rechaza la descripción del problema vacía %j', issue => {
        expect(() => Claim.create({ ...baseInput, issue }, 'claim-1', '2026-01-02'))
            .toThrow(new ValidationError('La descripción del problema es obligatoria'));
    });

    test('Rechaza un estado no válido', () => {
        expect(() => Claim.create({ ...baseInput, status: 'closed' as never }, 'claim-1', '2026-01-02'))
            .toThrow(new ValidationError('El estado closed no es válido'));
    });

    test('Rechaza abrir una reclamación de una garantía vencida', () => {
        expect(() => Claim.create({ ...baseInput, openedAt: '2027-01-02' }, 'claim-1', '2027-01-02'))
            .toThrow(new ValidationError('No se puede abrir una reclamación de una garantía vencida'));
    });

    test.each(['resolved', 'rejected'] as const)('El estado %s exige una fecha de resolución', status => {
        expect(() => Claim.create({ ...baseInput, status }, 'claim-1', '2026-01-02'))
            .toThrow(new ValidationError('Una reclamación resuelta o rechazada requiere una fecha de resolución'));
    });

    test('Rechaza una fecha de resolución anterior a la de apertura', () => {
        expect(() => Claim.create(
            { ...baseInput, status: 'resolved', openedAt: '2026-06-01', resolvedAt: '2026-05-01' },
            'claim-1',
            '2026-06-02',
        )).toThrow(new ValidationError('La fecha de resolución no puede ser anterior a la de apertura'));
    });

    test('Acepta una reclamación resuelta con fecha de resolución válida', () => {
        const claim = Claim.create(
            { ...baseInput, status: 'resolved', resolvedAt: '2026-02-01' },
            'claim-1',
            '2026-02-02',
        );
        expect(claim.status).toBe('resolved');
        expect(claim.resolvedAt).toBe('2026-02-01');
    });

    test('Impide modificar los datos de la reclamación en ejecución', () => {
        const claim = Claim.create(baseInput, 'claim-1', '2026-01-02');

        expect(Reflect.set(claim, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(claim, 'status', 'resolved')).toBe(false);
        expect(claim.id).toBe('claim-1');
        expect(claim.status).toBe('open');
    });
});
