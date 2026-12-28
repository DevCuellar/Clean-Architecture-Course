// Value object IsoDate: una fecha de calendario en formato 'YYYY-MM-DD' (ISO-8601, sin hora ni zona).
// El dominio no lee el reloj del sistema; la fecha actual llega por un servicio Clock. Aquí solo viven
// la validación del formato y la aritmética pura (determinista) que necesitan las reglas de negocio.

import { ValidationError } from "../errors/domain.errors.ts";

// Un string con forma 'YYYY-MM-DD'. Se mantiene como alias de string para interoperar sin fricción,
// pero toda construcción debe pasar por assertIsoDate para garantizar que es una fecha real.
export type IsoDate = string;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Comprueba que el string tiene el formato correcto y representa una fecha de calendario existente
// (rechaza '2026-02-30', '2026-13-01', etc.).
export function isValidIsoDate(value: unknown): value is IsoDate {
    if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value)) return false;

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year
        && date.getUTCMonth() === month - 1
        && date.getUTCDate() === day;
}

// Valida y devuelve la fecha; lanza ValidationError en español si no es una IsoDate válida.
export function assertIsoDate(value: unknown, fieldName: string): IsoDate {
    if (!isValidIsoDate(value)) {
        throw new ValidationError(`${fieldName} debe ser una fecha válida con formato YYYY-MM-DD`);
    }
    return value;
}

// Compara dos fechas ISO. Devuelve <0 si a es anterior, 0 si son iguales, >0 si a es posterior.
// Al estar en formato 'YYYY-MM-DD' el orden lexicográfico coincide con el cronológico.
export function compareIsoDate(a: IsoDate, b: IsoDate): number {
    return a < b ? -1 : a > b ? 1 : 0;
}

function toUtcDate(date: IsoDate): Date {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day));
}

function toIsoDate(date: Date): IsoDate {
    return date.toISOString().slice(0, 10);
}

// Suma meses a una fecha conservando el formato ISO. Si el día no existe en el mes destino
// (p. ej. 31 de enero + 1 mes), se ajusta al último día válido de ese mes.
export function addMonths(date: IsoDate, months: number): IsoDate {
    const base = toUtcDate(date);
    const day = base.getUTCDate();

    const shifted = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + months, 1));
    const lastDayOfMonth = new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 0)).getUTCDate();
    shifted.setUTCDate(Math.min(day, lastDayOfMonth));

    return toIsoDate(shifted);
}

// Resta días a una fecha conservando el formato ISO.
export function subtractDays(date: IsoDate, days: number): IsoDate {
    const base = toUtcDate(date);
    base.setUTCDate(base.getUTCDate() - days);
    return toIsoDate(base);
}

// Número de días (enteros) entre dos fechas; positivo si 'to' es posterior a 'from'.
export function daysBetween(from: IsoDate, to: IsoDate): number {
    const millisPerDay = 24 * 60 * 60 * 1000;
    return Math.round((toUtcDate(to).getTime() - toUtcDate(from).getTime()) / millisPerDay);
}
