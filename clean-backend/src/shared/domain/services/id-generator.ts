// Puerto compartido IdGenerator: contrato para obtener identificadores sin conocer la tecnología que los genera.
// Vive en shared porque cualquier contexto (users, payments, ...) necesita generar ids; sin él, cada dominio quedaría atado a una fuente concreta (node:crypto, una BBDD, etc.).

export interface IdGenerator {
    generate(): string;
}
