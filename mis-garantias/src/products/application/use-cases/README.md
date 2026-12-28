# products/application/use-cases

Casos de uso del contexto de productos: orquestan el dominio (entidad `Product` y su repositorio) sin
conocer HTTP ni el almacenamiento concreto. Reciben las interfaces por constructor (inversión de
dependencias) y nunca instancian implementaciones.

- `create-product.use-case.ts` — alta de un producto (id + fecha vía servicios, validación en la entidad).
- `find-product-by-id.use-case.ts` — lectura por id; lanza `NotFoundError` si no existe.
- `list-products.use-case.ts` — listado completo.
- `list-products-by-category.use-case.ts` — productos de una categoría.
- `list-products-by-store.use-case.ts` — productos de una tienda.
- `delete-product.use-case.ts` — borrado con cascada de garantías, reclamaciones, recordatorios y adjuntos.
