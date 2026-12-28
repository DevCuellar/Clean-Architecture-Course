// Función pura de presentación que agrega las filas de compra en los números del dashboard (dinero protegido,
// conteos por estado, vencimientos del mes, avisos próximos). La lógica de estado y fechas ya la da el dominio;
// esto solo suma. Se mantiene pura (sin hooks) para poder testearla y reutilizarla.

import { daysBetween, subtractDays, type IsoDate } from '@/shared/domain/value-objects/iso-date';
import type { PurchaseRow } from '@/products/presentation/hooks/use-purchase-rows';

export interface PurchaseSummary {
  total: number;
  active: number;
  expiring: number;
  expired: number;
  protectedCents: number;
  thisMonth: number;       // garantías que vencen dentro del mes natural actual
  remindersNext: number;   // avisos virtuales que caen en los próximos 30 días
}

// Calcula el resumen. `reminderOffsets` son los días-antes configurados (p. ej. [30, 7]); por cada compra no
// vencida se cuenta un aviso si su fecha (endDate - offset) cae entre hoy y hoy+30.
export function summarize(rows: PurchaseRow[], today: IsoDate, reminderOffsets: readonly number[]): PurchaseSummary {
  const summary: PurchaseSummary = {
    total: rows.length,
    active: 0,
    expiring: 0,
    expired: 0,
    protectedCents: 0,
    thisMonth: 0,
    remindersNext: 0,
  };

  const todayMonth = today.slice(0, 7);

  for (const row of rows) {
    summary[row.status] += 1;

    if (row.status !== 'expired') {
      summary.protectedCents += row.priceCents;
    }

    if (row.endDate.slice(0, 7) === todayMonth && row.daysLeft >= 0) {
      summary.thisMonth += 1;
    }

    if (row.status !== 'expired') {
      for (const offset of reminderOffsets) {
        const fireAt = subtractDays(row.endDate, offset);
        const until = daysBetween(today, fireAt);
        if (until >= 0 && until <= 30) {
          summary.remindersNext += 1;
        }
      }
    }
  }

  return summary;
}
