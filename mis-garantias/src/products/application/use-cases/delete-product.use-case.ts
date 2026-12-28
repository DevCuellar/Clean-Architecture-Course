// Caso de uso: borra un producto y, en cascada, todo lo que cuelga de él (garantías, y de cada garantía sus
// reclamaciones y recordatorios, más los adjuntos de producto, garantía y reclamación). La entidad Product es
// la raíz del agregado, pero el repositorio solo borra su propia fila: esta coordinación entre repositorios
// vive aquí, en la capa de aplicación, para no dejar hijos huérfanos ni filtrar esa regla a la infraestructura.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";
import type { WarrantyRepository } from "../../../warranties/domain/repositories/warranty.repository.ts";
import type { ClaimRepository } from "../../../claims/domain/repositories/claim.repository.ts";
import type { ReminderRepository } from "../../../reminders/domain/repositories/reminder.repository.ts";
import type { AttachmentRepository } from "../../../attachments/domain/repositories/attachment.repository.ts";
import type { AttachmentOwner } from "../../../attachments/domain/entities/attachment.entity.ts";

export class DeleteProductUseCase {

    private readonly products: ProductRepository;
    private readonly warranties: WarrantyRepository;
    private readonly claims: ClaimRepository;
    private readonly reminders: ReminderRepository;
    private readonly attachments: AttachmentRepository;

    constructor({ products, warranties, claims, reminders, attachments }: {
        products: ProductRepository;
        warranties: WarrantyRepository;
        claims: ClaimRepository;
        reminders: ReminderRepository;
        attachments: AttachmentRepository;
    }) {
        this.products = products;
        this.warranties = warranties;
        this.claims = claims;
        this.reminders = reminders;
        this.attachments = attachments;
    }

    async execute(productId: string): Promise<void> {
        const product = await this.products.findById(productId);
        if (!product) {
            throw new NotFoundError('Producto no encontrado');
        }

        const warranties = await this.warranties.findByProductId(productId);
        for (const warranty of warranties) {
            const claims = await this.claims.findByWarrantyId(warranty.id);
            for (const claim of claims) {
                await this.deleteAttachmentsOf('claim', claim.id);
                await this.claims.delete(claim.id);
            }

            const reminders = await this.reminders.findByWarrantyId(warranty.id);
            for (const reminder of reminders) {
                await this.reminders.delete(reminder.id);
            }

            await this.deleteAttachmentsOf('warranty', warranty.id);
            await this.warranties.delete(warranty.id);
        }

        await this.deleteAttachmentsOf('product', productId);
        await this.products.delete(productId);
    }

    // Borra todos los adjuntos de un dueño concreto (producto, garantía o reclamación).
    private async deleteAttachmentsOf(ownerType: AttachmentOwner, ownerId: string): Promise<void> {
        const attachments = await this.attachments.findByOwner(ownerType, ownerId);
        for (const attachment of attachments) {
            await this.attachments.delete(attachment.id);
        }
    }

}
