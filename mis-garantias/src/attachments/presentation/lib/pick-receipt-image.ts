// Helper de presentación para elegir la imagen de un recibo desde la galería del sistema. Pide permiso de
// fototeca, abre el selector real (expo-image-picker) y devuelve los datos del adjunto listos para crear un
// Attachment. En nativo copia el archivo elegido a almacenamiento permanente (el URI del picker en iOS apunta
// a caché y puede caducar); en web el URI del picker se usa tal cual, porque expo-file-system no expone un
// documentDirectory útil allí. El dominio (Attachment) valida MIME y tamaño, así que aquí solo recopilamos.

import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

export type PickedReceipt =
  | { status: 'picked'; fileUri: string; fileName: string; mimeType: string; sizeBytes: number }
  | { status: 'cancelled' }
  | { status: 'denied' };

const RECEIPTS_DIR = 'recibos/';

// Deriva un MIME de imagen a partir de la extensión cuando el asset no lo trae.
function mimeFromName(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'png') return 'image/png';
  if (ext === 'gif') return 'image/gif';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'heic' || ext === 'heif') return 'image/heic';
  return 'image/jpeg';
}

export async function pickReceiptImage(): Promise<PickedReceipt> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return { status: 'denied' };

  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: 'images' });
  if (result.canceled || !result.assets?.length) return { status: 'cancelled' };

  const asset = result.assets[0];
  const fileName = asset.fileName?.trim() || asset.uri.split('/').pop() || 'recibo.jpg';
  const mimeType = asset.mimeType?.trim() || mimeFromName(fileName);

  // En web no copiamos: el URI del picker (data URI) se guarda directamente.
  if (Platform.OS === 'web') {
    const sizeBytes = asset.fileSize ?? 0;
    return { status: 'picked', fileUri: asset.uri, fileName, mimeType, sizeBytes };
  }

  // En nativo copiamos a documentDirectory para que el recibo sobreviva entre sesiones.
  const dir = `${FileSystem.documentDirectory}${RECEIPTS_DIR}`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const destUri = `${dir}${fileName}`;
  await FileSystem.copyAsync({ from: asset.uri, to: destUri });

  // El tamaño puede no venir en el asset; lo completamos desde el archivo ya copiado.
  let sizeBytes = asset.fileSize ?? 0;
  if (!sizeBytes) {
    const info = await FileSystem.getInfoAsync(destUri, { size: true });
    if (info.exists && typeof info.size === 'number') sizeBytes = info.size;
  }

  return { status: 'picked', fileUri: destUri, fileName, mimeType, sizeBytes };
}
