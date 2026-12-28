// Doble de test SequentialIdGenerator: implementación real (no mock) de IdGenerator que emite ids
// predecibles ('id-1', 'id-2'…). Permite a los tests de casos de uso afirmar sobre el id asignado y
// relacionar entidades entre sí sin depender de UUID aleatorios.

import type { IdGenerator } from "../../../src/shared/domain/services/id-generator.ts";

export class SequentialIdGenerator implements IdGenerator {

    private counter: number;
    private readonly prefix: string;

    constructor(prefix = 'id') {
        this.counter = 0;
        this.prefix = prefix;
    }

    generate(): string {
        this.counter += 1;
        return `${this.prefix}-${this.counter}`;
    }
}
