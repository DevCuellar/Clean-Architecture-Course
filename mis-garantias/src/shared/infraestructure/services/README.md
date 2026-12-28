# shared/infraestructure/services

Adaptadores reales de los puertos declarados en `shared/domain/services`. Son el único lugar donde el
código toca tecnología no determinista (generación de UUID, reloj del sistema), de modo que el dominio y
los casos de uso permanecen puros y testeables.

- `crypto.id-generator.ts` — implementa `IdGenerator` con `crypto.randomUUID()`.
- `system.clock.ts` — implementa `Clock` leyendo la fecha actual del sistema.
