# shared/infraestructure/database

Bootstrap de la base de datos SQLite (expo-sqlite) compartido por todos los módulos.

- `schema.ts`: nombre del fichero, versión del esquema y el DDL (`CREATE TABLE`/índices) de todas las tablas.
- `database.ts`: `openDatabase()` para abrir+migrar fuera de React y `migrateDbIfNeeded()` para usar como
  `onInit` de `<SQLiteProvider>`. La migración compara `PRAGMA user_version` con `DATABASE_VERSION`.
- `sqlite-mapping.ts`: utilidades que comparten los mappers (booleano ↔ 0/1, opcional ↔ NULL, fila → parámetros
  con nombre).

Es el único punto que conoce el detalle de SQLite; los repositorios reciben la conexión ya migrada por constructor.
