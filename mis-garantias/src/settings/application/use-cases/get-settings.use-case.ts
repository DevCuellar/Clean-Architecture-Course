// Caso de uso: recupera la configuración única (singleton) de la app y señala con NotFoundError cuando aún
// no se ha inicializado. Reúne esa lectura y la comprobación en un solo lugar, sin conocer HTTP ni el
// almacenamiento concreto; al ser un singleton sin id, no recibe ningún identificador.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Settings } from "../../domain/entities/settings.entity.ts";
import type { SettingsRepository } from "../../domain/repositories/settings.repository.ts";

export class GetSettingsUseCase {

    private readonly repository: SettingsRepository;

    constructor({ repository }: { repository: SettingsRepository }) {
        this.repository = repository;
    }

    async execute(): Promise<Settings> {
        const settings = await this.repository.get();

        if (!settings) {
            throw new NotFoundError('La configuración no está inicializada');
        }

        return settings;
    }

}
