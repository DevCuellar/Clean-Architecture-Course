# tests

Pruebas unitarias del proyecto. La estructura **espeja la de `src/`**: el test de una entidad vive
en la misma ruta relativa que su archivo fuente, con el sufijo `.test.ts`. Por ejemplo,
`src/warranties/domain/entities/warranty.entity.ts` →
`tests/warranties/domain/entities/warranty.entity.test.ts`.

Cubren:

- Las **8 entidades del dominio** (attachment, category, product, warranty, claim, reminder,
  store, settings): creación y normalización, validaciones de negocio, cálculos derivados
  (endDate, fireAt, getStatus/isExpired) e inmutabilidad en ejecución.
- Los **8 repositorios SQLite** de infraestructura: round-trip entidad → fila → entidad (incluidos
  los campos derivados persistidos, el `Money` desmontado en dos columnas, los opcionales como
  NULL/undefined y las listas serializadas como JSON), el `save` como upsert y las consultas de cada
  contrato (findById, findByX, findAll, delete, get).

## Base de datos en los tests

`expo-sqlite` no corre de forma nativa en Jest, así que los repositorios se ejecutan contra
[**sql.js**](https://sql.js.org/) (SQLite real compilado a WebAssembly, sin build nativo). El helper
`tests/shared/infraestructure/database/test-database.ts` crea una base en memoria ya migrada con el
esquema real (`SCHEMA_V1_SQL`) y la envuelve en un adaptador que expone la misma API asíncrona que usan
los repos (`runAsync`, `getFirstAsync`, `getAllAsync`, `execAsync`). Así se prueba el SQL y los mappers
reales, no un simulacro.

## Cómo ejecutar

```
npm test          # ejecuta todas las suites una vez
npm run test:watch  # modo watch
```

Framework: **Jest** con el preset **jest-expo**. Descripciones en español. Las variantes del mismo
caso usan `test.each([...])` y la inmutabilidad se comprueba con `Reflect.set(obj, campo, valor)`.
