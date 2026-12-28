// Provider de la raíz de composición: toma la conexión SQLite (ya migrada por <SQLiteProvider>), construye el
// contenedor una sola vez, siembra datos de ejemplo la primera vez y expone los casos de uso a toda la UI vía
// contexto. Mantiene la pantalla en estado de carga hasta que el bootstrap termina, de modo que ninguna query
// se ejecute contra una base a medio preparar. Es el puente entre el cableado (container.ts) y los componentes.

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { createContainer, type AppContainer, type AppUseCases, type AppServices } from '@/shared/presentation/composition/container';
import { seedIfEmpty } from '@/shared/infraestructure/database/seed';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date';

interface ContainerContextValue {
  container: AppContainer;
  today: IsoDate;
}

const ContainerContext = createContext<ContainerContextValue | null>(null);

export function ContainerProvider({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const db = useSQLiteContext();
  const container = useMemo(() => createContainer(db), [db]);
  const [ready, setReady] = useState(false);
  // "Hoy" se fija una vez por sesión: el dominio no lee el reloj, la presentación lo obtiene del servicio Clock.
  const [today] = useState<IsoDate>(() => container.services.clock.today());

  useEffect(() => {
    let active = true;
    seedIfEmpty(container)
      .catch((error) => {
        console.error('Fallo al sembrar datos de ejemplo', error);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [container]);

  const value = useMemo<ContainerContextValue>(() => ({ container, today }), [container, today]);

  if (!ready) {
    return <>{fallback ?? null}</>;
  }

  return <ContainerContext.Provider value={value}>{children}</ContainerContext.Provider>;
}

function useContainerContext(): ContainerContextValue {
  const value = useContext(ContainerContext);
  if (!value) {
    throw new Error('useContainerContext debe usarse dentro de <ContainerProvider>');
  }
  return value;
}

// Acceso al contenedor completo (casos de uso + servicios). Lo usa el bootstrap de datos de ejemplo.
export function useContainer(): AppContainer {
  return useContainerContext().container;
}

// Acceso a los casos de uso cableados. La UI nunca instancia repositorios ni casos de uso: los recibe de aquí.
export function useUseCases(): AppUseCases {
  return useContainerContext().container.useCases;
}

// Acceso a los servicios compartidos (reloj, generador de id) cuando la UI los necesita directamente.
export function useServices(): AppServices {
  return useContainerContext().container.services;
}

// Fecha de hoy (IsoDate) para calcular estados de garantía en presentación.
export function useToday(): IsoDate {
  return useContainerContext().today;
}
