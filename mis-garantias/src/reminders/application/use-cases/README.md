# reminders/application/use-cases

Casos de uso del contexto de recordatorios: orquestan el dominio (entidad `Reminder` y su repositorio) sin
conocer HTTP ni el almacenamiento concreto. Reciben las interfaces por constructor (inversión de
dependencias) y nunca instancian implementaciones.

- `create-reminder.use-case.ts` — alta de un recordatorio; busca la garantía y usa su `endDate` para calcular `fireAt`.
- `find-reminder-by-id.use-case.ts` — lectura por id; lanza `NotFoundError` si no existe.
- `list-reminders-by-warranty.use-case.ts` — recordatorios de una garantía.
- `list-reminders-by-status.use-case.ts` — recordatorios en un estado concreto.
- `delete-reminder.use-case.ts` — borrado; lanza `NotFoundError` si no existe.
