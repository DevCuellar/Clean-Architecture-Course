# warranties/application/use-cases

Casos de uso del contexto de garantías: orquestan el dominio (entidad `Warranty` y su repositorio) sin
conocer HTTP ni el almacenamiento concreto. Reciben las interfaces por constructor (inversión de
dependencias) y nunca instancian implementaciones.

- `create-warranty.use-case.ts` — alta de una garantía; busca el producto para tomar su fecha de compra
  (lanza `NotFoundError` si no existe), id + fecha vía servicios, validación en la entidad.
- `find-warranty-by-id.use-case.ts` — lectura por id; lanza `NotFoundError` si no existe.
- `list-warranties.use-case.ts` — listado completo.
- `list-warranties-by-product.use-case.ts` — garantías de un producto.
- `delete-warranty.use-case.ts` — borrado por id; lanza `NotFoundError` si no existe.
