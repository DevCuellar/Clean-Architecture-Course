// Doble de test FixedClock: implementación real (no mock) de Clock que siempre devuelve la misma fecha.
// Da determinismo a los tests de casos de uso que sellan createdAt/updatedAt, de modo que las aserciones
// sobre fechas no dependan del día en que se ejecuten.

import type { Clock } from "../../../src/shared/domain/services/clock.ts";
import { assertIsoDate, type IsoDate } from "../../../src/shared/domain/value-objects/iso-date.ts";

export class FixedClock implements Clock {

    private readonly fixedDate: IsoDate;

    constructor(fixedDate: IsoDate) {
        this.fixedDate = assertIsoDate(fixedDate, 'La fecha fija del reloj');
    }

    today(): IsoDate {
        return this.fixedDate;
    }
}
