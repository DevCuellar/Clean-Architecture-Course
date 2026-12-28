// Implementación de IdGenerator basada en la Web Crypto API (crypto.randomUUID). Genera UUID v4 sin
// dependencias externas ni build nativo, disponible tanto en Node ≥24 como en el runtime de la app.
// Es el adaptador real que se inyecta en los casos de uso; en tests se usa un generador determinista.

import type { IdGenerator } from "../../domain/services/id-generator.ts";

export class CryptoIdGenerator implements IdGenerator {
    generate(): string {
        return globalThis.crypto.randomUUID();
    }
}
