# stores/application/use-cases

Casos de uso del contexto de tiendas: orquestan el dominio (entidad `Store` y su repositorio) sin conocer
HTTP ni el almacenamiento concreto. Reciben las interfaces por constructor (inversión de dependencias) y
nunca instancian implementaciones.

- `create-store.use-case.ts` — alta de una tienda (id + fecha vía servicios, validación en la entidad).
- `find-store-by-id.use-case.ts` — lectura por id; lanza `NotFoundError` si no existe.
- `list-stores.use-case.ts` — listado completo.
- `delete-store.use-case.ts` — borrado por id; lanza `NotFoundError` si no existe.
