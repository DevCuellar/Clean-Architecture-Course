Las convenciones del proyecto están en un único sitio para que no se desincronicen:

@AGENTS.md

Reglas de cumplimiento estricto al crear cualquier archivo:

1. Sigue siempre la convención del file system actual (rutas por contexto/capa, nombres kebab-case con sufijo de tipo, README.md por carpeta nueva, comentario de cabecera en español).
2. Aplica siempre inversión de dependencias al crear casos de uso o repositorios: interfaz en `domain/repositories/` primero, implementación en `infraestructure/`, y los casos de uso reciben la interfaz por constructor — nunca instancian implementaciones concretas.
