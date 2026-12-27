# shared/domain/services

Puertos del dominio compartidos entre contextos: colaboraciones que necesitan tecnología externa pero
cuyo contrato pertenece al negocio (solo interfaces, sin implementación).

- `id-generator.ts` — contrato para generar identificadores, reutilizable por cualquier contexto. La
  implementación concreta (p. ej. con `node:crypto`) vive en `shared/infraestructure/services/`.
