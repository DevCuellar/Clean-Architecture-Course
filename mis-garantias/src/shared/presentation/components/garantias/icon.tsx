// Componente central de iconos: único punto de uso de iconografía en la app.
// Envuelve Ionicons de @expo/vector-icons para que todos los iconos compartan familia, tamaño y color
// por defecto, y para poder cambiar de librería en el futuro tocando solo este archivo.

import { Ionicons } from '@expo/vector-icons';

import { Palette } from '@/shared/presentation/constants/garantias-theme';

type IconProps = {
  name: React.ComponentProps<typeof Ionicons>['name'];
  size?: number; // por defecto 20
  color?: string; // por defecto Palette.ink
};

export function Icon({ name, size = 20, color = Palette.ink }: IconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
