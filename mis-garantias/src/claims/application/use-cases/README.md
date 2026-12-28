# claims/application/use-cases

Casos de uso del contexto de reclamaciones: orquestan el dominio (entidad `Claim` y su repositorio) sin
conocer HTTP ni el almacenamiento concreto. Reciben las interfaces por constructor (inversión de
dependencias) y nunca instancian implementaciones.

- `create-claim.use-case.ts` — alta de una reclamación; busca la garantía y toma su `endDate` para validar la vigencia (id + fecha vía servicios).
- `find-claim-by-id.use-case.ts` — lectura por id; lanza `NotFoundError` si no existe.
- `list-claims.use-case.ts` — listado completo.
- `list-claims-by-warranty.use-case.ts` — reclamaciones de una garantía.
- `delete-claim.use-case.ts` — borrado por id; lanza `NotFoundError` si no existe.
