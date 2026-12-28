// Caso de uso: abre una reclamación nueva. No recibe la fecha de fin de la garantía: busca la garantía por su
// id y usa su endDate para que la entidad Claim pueda validar la vigencia. Coordina id, fecha actual y
// persistencia en un único sitio, ajeno a HTTP y al almacenamiento concreto.

import { Claim, type CreateClaimData } from "../../domain/entities/claim.entity.ts";
import type { ClaimRepository } from "../../domain/repositories/claim.repository.ts";
import type { WarrantyRepository } from "../../../warranties/domain/repositories/warranty.repository.ts";
import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";
import type { Clock } from "../../../shared/domain/services/clock.ts";

// Entrada del caso de uso: igual que CreateClaimData pero sin warrantyEndDate, que se obtiene de la garantía.
export type CreateClaimInput = Omit<CreateClaimData, 'warrantyEndDate'>;

export class CreateClaimUseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly claims: ClaimRepository;
    private readonly warranties: WarrantyRepository;
    private readonly idGenerator: IdGenerator;
    private readonly clock: Clock;

    constructor({ claims, warranties, idGenerator, clock }: {
        claims: ClaimRepository;
        warranties: WarrantyRepository;
        idGenerator: IdGenerator;
        clock: Clock;
    }) {
        this.claims = claims;
        this.warranties = warranties;
        this.idGenerator = idGenerator;
        this.clock = clock;
    }

    async execute(input: CreateClaimInput): Promise<Claim> {
        const warranty = await this.warranties.findById(input.warrantyId);
        if (!warranty) {
            throw new NotFoundError('Garantía no encontrada');
        }

        const claim = Claim.create({ ...input, warrantyEndDate: warranty.endDate }, this.idGenerator.generate(), this.clock.today());

        await this.claims.save(claim);
        return claim;
    }

}
