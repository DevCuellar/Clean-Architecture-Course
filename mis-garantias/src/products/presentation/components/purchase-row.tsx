// Fila de compra: la tarjeta-renglón que representa una compra con su código, producto, tienda, estado y
// vencimiento. Se reutiliza en "Próximos vencimientos" (Resumen) y en la lista de Compras, con una pequeña
// variante de estilo (borde vs. separador). Recibe una PurchaseRow ya derivada; no calcula nada de dominio.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { StatusBadge } from '@/shared/presentation/components/garantias/status-badge';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';
import type { PurchaseRow as PurchaseRowData } from '@/products/presentation/hooks/use-purchase-rows';

interface PurchaseRowProps {
  row: PurchaseRowData;
  onPress: () => void;
  // "card": tarjeta independiente con borde (lista de Compras). "list": renglón dentro de un contenedor.
  variant?: 'card' | 'list';
  // Segunda línea: tienda + precio (Compras) o tienda + vence (Resumen).
  subtitle: string;
  showDivider?: boolean;
}

export function PurchaseRow({ row, onPress, variant = 'list', subtitle, showDivider = true }: PurchaseRowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        variant === 'card' ? styles.card : showDivider && styles.divider,
      ]}>
      <View style={styles.code}>
        <Text style={styles.codeText}>{row.categoryCode}</Text>
      </View>

      <View style={styles.middle}>
        <Text style={styles.product} numberOfLines={1}>
          {row.product}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <View style={styles.right}>
        <StatusBadge label={row.statusLabel} fg={row.statusFg} bg={row.statusBg} />
        <Text style={styles.due}>{row.dueText}</Text>
      </View>

      <Icon name="chevron-forward" size={16} color={Palette.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 16,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.divider,
  },
  code: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Palette.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeText: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 11,
    color: Palette.textTertiary,
  },
  middle: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  product: {
    fontFamily: Font.sans,
    fontWeight: '500',
    fontSize: 15,
    color: Palette.ink,
  },
  subtitle: {
    fontFamily: Font.sans,
    fontSize: 12.5,
    color: Palette.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  due: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.textTertiary,
  },
});
