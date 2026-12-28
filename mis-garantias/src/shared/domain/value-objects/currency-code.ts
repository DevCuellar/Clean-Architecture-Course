// Value object CurrencyCode: la moneda de un importe, restringida al conjunto cerrado de divisas
// que soporta la app (subconjunto de ISO-4217). Se modela como unión de literales en vez de enum
// (prohibido por erasableSyntaxOnly) para que el compilador impida valores inválidos.

import { ValidationError } from "../errors/domain.errors.ts";

const currencyCodes = ['MXN', 'USD', 'EUR', 'COP', 'ARS', 'CLP', 'PEN'] as const;
export type CurrencyCode = typeof currencyCodes[number];

export function isValidCurrencyCode(value: unknown): value is CurrencyCode {
    return typeof value === 'string' && (currencyCodes as readonly string[]).includes(value);
}

// Valida y devuelve la moneda; lanza ValidationError en español si no pertenece al conjunto soportado.
export function assertCurrencyCode(value: unknown, fieldName: string): CurrencyCode {
    if (!isValidCurrencyCode(value)) {
        throw new ValidationError(`${fieldName} debe ser una moneda válida (${currencyCodes.join(', ')})`);
    }
    return value;
}
