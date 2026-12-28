// Puerto de dominio Clock: abstrae la lectura de la fecha actual. El dominio no lee el reloj del sistema
// (sería no determinista e intestable); la fecha de hoy llega por este servicio. Los casos de uso lo
// inyectan para sellar createdAt/updatedAt, y los tests lo sustituyen por un reloj fijo.

import type { IsoDate } from "../value-objects/iso-date.ts";

export interface Clock {
    // Devuelve la fecha de hoy en formato ISO 'YYYY-MM-DD'.
    today(): IsoDate;
}
