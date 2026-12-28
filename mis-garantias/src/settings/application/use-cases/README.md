# settings/application/use-cases

Casos de uso del contexto de configuración: orquestan el dominio (entidad `Settings` y su repositorio) sin
conocer HTTP ni el almacenamiento concreto. Reciben la interfaz por constructor (inversión de dependencias)
y nunca instancian implementaciones. Al ser `Settings` un singleton sin identidad, no usan `IdGenerator`
ni `Clock` ni reciben id.

- `save-settings.use-case.ts` — guarda (crea o reemplaza) la configuración; validación en la entidad.
- `get-settings.use-case.ts` — lectura de la configuración; lanza `NotFoundError` si aún no se ha inicializado.
