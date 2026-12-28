// Helpers de formato para la capa de presentación: convierten los value objects del dominio (Money en centavos,
// IsoDate 'YYYY-MM-DD') en los textos que ve el usuario, replicando el estilo del prototipo. Vive en
// presentación porque es puro formato de interfaz; el dominio no sabe de locales ni de símbolos de moneda.

import type { CurrencyCode } from '@/shared/domain/value-objects/currency-code';
import type { Money } from '@/shared/domain/value-objects/money';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Prefijo de símbolo y locale por moneda soportada, igual que el prototipo.
const CURRENCY: Record<CurrencyCode, { prefix: string; locale: string }> = {
  CLP: { prefix: '$', locale: 'es-CL' },
  USD: { prefix: 'US$', locale: 'en-US' },
  EUR: { prefix: '€', locale: 'es-ES' },
  MXN: { prefix: 'MX$', locale: 'es-MX' },
  COP: { prefix: 'COL$', locale: 'es-CO' },
  ARS: { prefix: 'AR$', locale: 'es-AR' },
  PEN: { prefix: 'S/', locale: 'es-PE' },
};

// Formatea un importe (centavos + moneda) como "MX$12.999". Redondea al entero de la unidad monetaria.
export function formatMoney(money: Money | undefined, fallbackCurrency: CurrencyCode = 'MXN'): string {
  const currency = money?.currency ?? fallbackCurrency;
  const units = money ? money.amountCents / 100 : 0;
  const { prefix, locale } = CURRENCY[currency];
  return prefix + Math.round(units).toLocaleString(locale);
}

// Formatea un importe en unidades enteras (no centavos) con una moneda dada. Útil para previews de formulario.
export function formatAmount(units: number, currency: CurrencyCode): string {
  const { prefix, locale } = CURRENCY[currency];
  return prefix + Math.round(units).toLocaleString(locale);
}

// Formatea una fecha ISO como "28 nov 2026".
export function formatDate(date: IsoDate): string {
  const [year, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
