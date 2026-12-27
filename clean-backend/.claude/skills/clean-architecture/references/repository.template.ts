// Contrato del dominio: define cómo guardar y consultar __entity__ sin elegir una tecnología de almacenamiento.
// Invierte la dependencia hacia una abstracción.
// Sin él, los casos de uso quedarían acoplados a un repositorio concreto.

import type { __Entity__ } from "../entities/__entity__.entity.ts";

export interface __Entity__Repository {
    save(__entity__: __Entity__): Promise<void>;
    findById(id: string): Promise<__Entity__ | undefined>;
    findAll(): Promise<__Entity__[]>;
}
