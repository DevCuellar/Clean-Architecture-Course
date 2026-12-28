// Value object Money: un importe monetario como entero de centavos más su moneda.
// Usar centavos evita los errores de redondeo de los decimales en coma flotante. La función de
// construcción valida que el monto sea un entero no negativo y que la moneda sea válida.

import { ValidationError } from "../errors/domain.errors.ts";
import { assertCurrencyCode, type CurrencyCode } from "./currency-code.ts";

export interface Money {
    readonly amountCents: number;
    readonly currency: CurrencyCode;
}

// Construye un Money válido e inmutable a partir de datos sin confiar. Lanza ValidationError en
// español si el monto no es un entero >= 0 o si la moneda no está soportada.
export function createMoney(amountCents: unknown, currency: unknown, fieldName = 'El importe'): Money {
    if (typeof amountCents !== 'number' || !Number.isInteger(amountCents) || amountCents < 0) {
        throw new ValidationError(`${fieldName} debe ser un entero de centavos mayor o igual que cero`);
    }

    const validCurrency = assertCurrencyCode(currency, `${fieldName}: la moneda`);

    return Object.freeze({ amountCents, currency: validCurrency });
}
