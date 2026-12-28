# attachments/application/use-cases

Casos de uso del contexto de adjuntos: orquestan el dominio (entidad `Attachment` y su repositorio) sin
conocer HTTP ni el almacenamiento concreto. Reciben las interfaces por constructor (inversión de
dependencias) y nunca instancian implementaciones.

- `create-attachment.use-case.ts` — alta de un adjunto (id + fecha vía servicios, validación en la entidad).
- `find-attachment-by-id.use-case.ts` — lectura por id; lanza `NotFoundError` si no existe.
- `list-attachments-by-owner.use-case.ts` — adjuntos de un dueño (producto, garantía o reclamación).
- `delete-attachment.use-case.ts` — borrado; lanza `NotFoundError` si el adjunto no existe.
