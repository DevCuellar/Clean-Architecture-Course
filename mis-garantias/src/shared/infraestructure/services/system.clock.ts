// Implementación de Clock que lee la fecha real del sistema y la devuelve como IsoDate 'YYYY-MM-DD'.
// Aísla el único punto donde el código toca el reloj, de modo que el dominio y los casos de uso siguen
// siendo deterministas: en tests se inyecta un reloj fijo en su lugar.

import type { Clock } from "../../domain/services/clock.ts";
import type { IsoDate } from "../../domain/value-objects/iso-date.ts";

export class SystemClock implements Clock {
    today(): IsoDate {
        return new Date().toISOString().slice(0, 10);
    }
}
