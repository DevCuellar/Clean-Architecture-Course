# products/infraestructure/mappers

Traducción entre la fila de la tabla `products` (SQLite) y la entidad `Product` del dominio.

- `toDomain(row)`: reconstituye la entidad con `Product.fromPersistence` (sin revalidar); vuelve a montar el
  `Money` del precio a partir de las columnas `purchase_price_amount_cents` y `purchase_price_currency`.
- `toRow(product)`: desmonta el `Money` en esas dos columnas y manda los opcionales como NULL.

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
