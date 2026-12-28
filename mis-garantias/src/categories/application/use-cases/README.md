# categories/application/use-cases

Casos de uso del contexto de categorías: orquestan el dominio (entidad `Category` y su repositorio) sin
conocer HTTP ni el almacenamiento concreto. Reciben las interfaces por constructor (inversión de
dependencias) y nunca instancian implementaciones.

- `create-category.use-case.ts` — alta de una categoría (id + fecha vía servicios, validación en la entidad).
- `find-category-by-id.use-case.ts` — lectura por id; lanza `NotFoundError` si no existe.
- `list-categories.use-case.ts` — listado completo.
- `delete-category.use-case.ts` — borrado; lanza `ConflictError` si la categoría es del sistema (`isSystem`).
