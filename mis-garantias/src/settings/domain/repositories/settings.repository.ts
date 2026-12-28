// Contrato del repositorio de Settings: puerto de salida para la configuración única (singleton) de la app.
// Al no tener identidad, el acceso no usa id: se lee la configuración actual y se guarda entera. El dominio
// lo define; la infraestructura lo implementa (almacenamiento clave-valor).

import type { Settings } from "../entities/settings.entity.ts";

export interface SettingsRepository {
    // Devuelve la configuración guardada, o null si aún no se ha inicializado.
    get(): Promise<Settings | null>;

    // Guarda (crea o reemplaza) la configuración completa.
    save(settings: Settings): Promise<void>;
}
