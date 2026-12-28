// Puerto de dominio IdGenerator: abstrae la generación de identificadores únicos para las entidades.
// El dominio y los casos de uso dependen de esta interfaz, no de una librería concreta (uuid, crypto…);
// así la asignación de id es sustituible y determinista en tests sin acoplar el núcleo a la tecnología.

export interface IdGenerator {
    // Devuelve un identificador único nuevo (no vacío).
    generate(): string;
}
