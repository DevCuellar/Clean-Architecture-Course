// Errores del dominio: tipos de fallo propios del negocio, sin acoplarse a HTTP ni a librerías externas.
// Centralizarlos aquí permite que la capa de presentación los traduzca a códigos (400/404/409) en un solo sitio.

// ValidationError: datos de entrada que incumplen una regla de negocio (→ 400).
export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ValidationError';
    }
}

// NotFoundError: se pidió una entidad que no existe (→ 404).
export class NotFoundError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'NotFoundError';
    }
}

// ConflictError: la operación choca con el estado actual (p. ej. duplicado) (→ 409).
export class ConflictError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ConflictError';
    }
}
