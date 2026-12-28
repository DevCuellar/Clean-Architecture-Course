// Caso de uso: registra un adjunto nuevo. Coordina la generación del id y de la fecha actual, delega la
// validación de forma (MIME, tamaño) en la entidad Attachment y comprueba la integridad referencial: el dueño
// polimórfico (producto, garantía o reclamación) debe existir antes de persistir. Reúne esa secuencia en un
// único sitio, independiente de HTTP y del almacenamiento concreto; sin él podrían colarse adjuntos huérfanos.

import { Attachment, type CreateAttachmentData, type AttachmentOwner } from "../../domain/entities/attachment.entity.ts";
import type { AttachmentRepository } from "../../domain/repositories/attachment.repository.ts";
import type { ProductRepository } from "../../../products/domain/repositories/product.repository.ts";
import type { WarrantyRepository } from "../../../warranties/domain/repositories/warranty.repository.ts";
import type { ClaimRepository } from "../../../claims/domain/repositories/claim.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";
import type { Clock } from "../../../shared/domain/services/clock.ts";
import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";

export class CreateAttachmentUseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly attachments: AttachmentRepository;
    private readonly products: ProductRepository;
    private readonly warranties: WarrantyRepository;
    private readonly claims: ClaimRepository;
    private readonly idGenerator: IdGenerator;
    private readonly clock: Clock;

    constructor({ attachments, products, warranties, claims, idGenerator, clock }: {
        attachments: AttachmentRepository;
        products: ProductRepository;
        warranties: WarrantyRepository;
        claims: ClaimRepository;
        idGenerator: IdGenerator;
        clock: Clock;
    }) {
        this.attachments = attachments;
        this.products = products;
        this.warranties = warranties;
        this.claims = claims;
        this.idGenerator = idGenerator;
        this.clock = clock;
    }

    async execute(input: CreateAttachmentData): Promise<Attachment> {
        const attachment = Attachment.create(input, this.idGenerator.generate(), this.clock.today());

        // Integridad referencial: el dueño al que se asocia el adjunto debe existir.
        const owner = await this.findOwner(attachment.ownerType, attachment.ownerId);
        if (!owner) {
            throw new NotFoundError('El dueño del adjunto no existe');
        }

        await this.attachments.save(attachment);
        return attachment;
    }

    // Resuelve el dueño según su tipo. Devuelve null si no existe.
    private async findOwner(ownerType: AttachmentOwner, ownerId: string): Promise<unknown> {
        if (ownerType === 'product') return this.products.findById(ownerId);
        if (ownerType === 'warranty') return this.warranties.findById(ownerId);
        return this.claims.findById(ownerId);
    }

}
