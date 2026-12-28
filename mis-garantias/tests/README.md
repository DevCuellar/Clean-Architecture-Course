# tests

Pruebas unitarias del proyecto. La estructura **espeja la de `src/`**: el test de una entidad vive
en la misma ruta relativa que su archivo fuente, con el sufijo `.test.ts`. Por ejemplo,
`src/warranties/domain/entities/warranty.entity.ts` →
`tests/warranties/domain/entities/warranty.entity.test.ts`.

Cubren las **8 entidades del dominio** (attachment, category, product, warranty, claim, reminder,
store, settings): creación y normalización, validaciones de negocio, cálculos derivados
(endDate, fireAt, getStatus/isExpired) e inmutabilidad en ejecución.

## Cómo ejecutar

```
npm test          # ejecuta todas las suites una vez
npm run test:watch  # modo watch
```

Framework: **Jest** con el preset **jest-expo**. Descripciones en español. Las variantes del mismo
caso usan `test.each([...])` y la inmutabilidad se comprueba con `Reflect.set(obj, campo, valor)`.
