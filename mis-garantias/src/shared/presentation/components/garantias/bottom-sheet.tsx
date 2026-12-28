// Hoja inferior (bottom sheet) genérica sobre un Modal nativo: fondo oscurecido que cierra al tocar y un panel
// con esquinas superiores redondeadas y asa. La usan los sheets de extender garantía y de PDF del detalle.

import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';

import { Palette } from '@/shared/presentation/constants/garantias-theme';

export function BottomSheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(27,26,23,0.4)',
  },
  sheet: {
    backgroundColor: Palette.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    maxHeight: '86%',
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 5,
    backgroundColor: 'rgba(27,26,23,0.2)',
    alignSelf: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 16,
  },
});
