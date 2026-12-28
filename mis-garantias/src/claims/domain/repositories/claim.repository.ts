// Contrato del repositorio de Claim: puerto de salida para persistir y recuperar reclamaciones. El dominio
// lo define; la infraestructura lo implementa. Expone la consulta por garantía, ya que una garantía puede
// acumular varias reclamaciones a lo largo de su vida.

import type { Claim } from "../entities/claim.entity.ts";

export interface ClaimRepository {
    // Inserta una reclamación nueva o actualiza la existente según su id.
    save(claim: Claim): Promise<void>;

    // Devuelve la reclamación con ese id, o null si no existe.
    findById(id: string): Promise<Claim | null>;

    // Reclamaciones asociadas a una garantía.
    findByWarrantyId(warrantyId: string): Promise<Claim[]>;

    // Devuelve todas las reclamaciones.
    findAll(): Promise<Claim[]>;

    // Elimina la reclamación con ese id.
    delete(id: string): Promise<void>;
}
