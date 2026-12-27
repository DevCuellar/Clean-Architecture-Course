// Tests de CryptoIdGenerator: verifican que genera UUID v4 válidos y distintos en cada llamada.
// Sin ellos, un cambio en la implementación del puerto IdGenerator podría devolver ids malformados o repetidos sin avisar.

import { describe, expect, test } from "vitest";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('CryptoIdGenerator', () => {

    test('Genera un identificador con formato UUID v4', () => {
        const generator = new CryptoIdGenerator();

        expect(generator.generate()).toMatch(UUID_V4);
    });

    test('Genera un identificador distinto en cada llamada', () => {
        const generator = new CryptoIdGenerator();

        expect(generator.generate()).not.toBe(generator.generate());
    });

})
