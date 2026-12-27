// Implementación del puerto compartido IdGenerator usando la biblioteca estándar de Node (node:crypto).
// randomUUID() genera un UUID v4 sin dependencias de terceros; sin esta clase, cada dominio tendría que conocer node:crypto directamente.

import { randomUUID } from "node:crypto";
import type { IdGenerator } from "../../domain/services/id-generator.ts";

export class CryptoIdGenerator implements IdGenerator {
    generate(): string {
        return randomUUID();
    }
}
