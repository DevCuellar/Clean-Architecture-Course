// Caso de uso: guarda la configuración única (singleton) de la app. Delega la validación en la entidad
// Settings y la persiste entera. Al no tener identidad, no usa IdGenerator ni Clock; reúne esa secuencia en
// un solo sitio, independiente de HTTP y del almacenamiento concreto.

import { Settings, type CreateSettingsData } from "../../domain/entities/settings.entity.ts";
import type { SettingsRepository } from "../../domain/repositories/settings.repository.ts";

export class SaveSettingsUseCase {

    // Dependencia tipada con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly repository: SettingsRepository;

    constructor({ repository }: { repository: SettingsRepository }) {
        this.repository = repository;
    }

    async execute(input: CreateSettingsData): Promise<Settings> {
        const settings = Settings.create(input);

        await this.repository.save(settings);
        return settings;
    }

}
