// Modal "Nueva compra" (FAB +): asistente de alta en varios pasos (fuente → cámara/galería → leyendo recibo →
// formulario), igual que el prototipo. El estado del asistente vive en un store de Zustand; al guardar, crea la
// tienda (si es nueva), el producto y su garantía de fábrica a través de los casos de uso. La lectura del recibo
// (OCR) es simulada: rellena tienda/fecha/total con un recibo de ejemplo.

import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { PrimaryButton } from '@/shared/presentation/components/garantias/primary-button';
import { Chip } from '@/shared/presentation/components/garantias/chip';
import { useNewPurchaseStore, type NewPurchaseForm } from '@/products/presentation/stores/new-purchase-store';
import { usePreferencesStore } from '@/shared/presentation/stores/preferences-store';
import { useToastStore } from '@/shared/presentation/stores/toast-store';
import { useCategories } from '@/categories/presentation/hooks/use-categories';
import { useStores, useCreateStore } from '@/stores/presentation/hooks/use-stores';
import { useCreateProduct } from '@/products/presentation/hooks/use-products';
import { useCreateWarranty } from '@/warranties/presentation/hooks/use-warranties';
import { useSettings } from '@/settings/presentation/hooks/use-settings';
import { pickReceiptImage } from '@/attachments/presentation/lib/pick-receipt-image';
import { useToday } from '@/shared/presentation/composition/container-context';
import { formatDate } from '@/shared/presentation/lib/format';
import { addMonths, compareIsoDate, isValidIsoDate } from '@/shared/domain/value-objects/iso-date';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

// Recibo de ejemplo que "lee" el OCR simulado.
const MOCK_RECEIPT = { store: 'Falabella', item: 'Hervidor Oster', date: '2026-11-18', total: 34990 };

export default function NuevaCompraModal() {
  const router = useRouter();
  const today = useToday();
  const { defaultWarrantyMonths } = usePreferencesStore();
  const { step, form, errors, aiDetected, setStep, setField, setForm, setErrors, setAiDetected, reset } = useNewPurchaseStore();
  const flash = useToastStore((s) => s.flash);
  const { data: categories = [] } = useCategories();
  const { data: stores = [] } = useStores();
  const { data: settings } = useSettings();
  const createStore = useCreateStore();
  const createProduct = useCreateProduct();
  const createWarranty = useCreateWarranty();

  // Al abrir el modal, arranca en la pantalla de fuente con la fecha de hoy y los meses por defecto.
  useEffect(() => {
    reset({ date: today, months: defaultWarrantyMonths });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simula la lectura del recibo: tras una pausa, salta al formulario con datos detectados.
  useEffect(() => {
    if (step !== 'leyendo') return;
    const timer = setTimeout(() => {
      setForm({ store: MOCK_RECEIPT.store, date: MOCK_RECEIPT.date, price: String(MOCK_RECEIPT.total), receipt: true });
      setAiDetected({ store: true, date: true, price: true });
      setStep('form');
    }, 1700);
    return () => clearTimeout(timer);
  }, [step, setForm, setAiDetected, setStep]);

  const close = () => {
    reset({ date: today, months: defaultWarrantyMonths });
    router.back();
  };

  // Abre el selector real del sistema. Si el usuario elige una imagen, guarda sus datos en el store y pasa al
  // paso "leyendo" (OCR simulado); si cancela, no hace nada; si deniega el permiso, avisa con un toast.
  const pickGallery = async () => {
    const picked = await pickReceiptImage();
    if (picked.status === 'denied') {
      flash('Permite el acceso a tus fotos para adjuntar el recibo');
      return;
    }
    if (picked.status === 'cancelled') return;
    setForm({
      receipt: true,
      receiptUri: picked.fileUri,
      receiptName: picked.fileName,
      receiptMime: picked.mimeType,
      receiptSize: picked.sizeBytes,
    });
    setStep('leyendo');
  };

  const validate = (): Partial<Record<keyof NewPurchaseForm, string>> => {
    const errs: Partial<Record<keyof NewPurchaseForm, string>> = {};
    if (!form.product || form.product.trim().length < 2) errs.product = 'Escribe el nombre del producto';
    if (!form.store || !form.store.trim()) errs.store = 'Indica la tienda';
    if (!isValidIsoDate(form.date)) errs.date = 'Fecha inválida (AAAA-MM-DD)';
    else if (compareIsoDate(form.date, today) > 0) errs.date = 'La fecha no puede ser futura';
    if (!(Number(String(form.price).replace(/\D/g, '')) > 0)) errs.price = 'El precio debe ser mayor a 0';
    if (!form.categoryId) errs.categoryId = 'Elige una categoría';
    if (!Number.isInteger(form.months) || form.months < 0 || form.months > 120) errs.months = 'Entre 0 y 120 meses';
    return errs;
  };

  const save = async () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    try {
      const storeName = form.store.trim();
      const existingStore = stores.find((s) => s.name.toLowerCase() === storeName.toLowerCase());
      const storeId = existingStore?.id ?? (await createStore.mutateAsync({ name: storeName })).id;
      const amountCents = Number(String(form.price).replace(/\D/g, '')) * 100;

      const product = await createProduct.mutateAsync({
        name: form.product.trim(),
        categoryId: form.categoryId,
        storeId,
        purchaseDate: form.date,
        purchasePrice: { amountCents, currency: settings?.currency ?? 'CLP' },
      });

      await createWarranty.mutateAsync({
        productId: product.id,
        type: 'manufacturer',
        provider: storeName,
        startDate: form.date,
        durationMonths: form.months,
      });

      flash(`Compra guardada · vence el ${formatDate(addMonths(form.date, form.months))}`);
      reset({ date: today, months: defaultWarrantyMonths });
      router.replace({ pathname: '/producto/[id]', params: { id: product.id } });
    } catch {
      flash('No se pudo guardar la compra');
    }
  };

  if (step === 'fuente') return <SourceStep onClose={close} onCamera={() => setStep('camara')} onGallery={pickGallery} onManual={() => setStep('form')} />;
  if (step === 'camara') return <CameraStep onBack={() => setStep('fuente')} onCapture={() => setStep('leyendo')} />;
  if (step === 'galeria') return <GalleryStep onBack={() => setStep('fuente')} onPick={() => setStep('leyendo')} />;
  if (step === 'leyendo') return <ReadingStep />;

  // Paso formulario
  const previewText = isValidIsoDate(form.date)
    ? `Cubierta hasta el ${formatDate(addMonths(form.date, form.months || 0))}`
    : 'Indica la fecha para calcular el vencimiento';

  const aiBanner = aiDetected.store || aiDetected.date || aiDetected.price;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.formContent} showsVerticalScrollIndicator={false}>
        <View style={styles.formHead}>
          <Pressable onPress={close}><Text style={styles.cancel}>Cancelar</Text></Pressable>
          <Text style={styles.formHeadTitle}>Registrar compra</Text>
          <View style={{ width: 60 }} />
        </View>

        {aiBanner && (
          <View style={styles.aiBanner}>
            <Text style={styles.aiBannerText}>Detectamos tienda, fecha y total en el recibo. Revisa y completa el producto.</Text>
          </View>
        )}

        <Field label="Producto" value={form.product} onChange={(v) => setField('product', v)} placeholder="Ej. Hervidor eléctrico" error={errors.product} />
        <Field label="Tienda" value={form.store} onChange={(v) => setField('store', v)} placeholder="Ej. Falabella" error={errors.store} ai={aiDetected.store} />
        <Field label="Fecha de compra" value={form.date} onChange={(v) => setField('date', v)} placeholder="AAAA-MM-DD" error={errors.date} ai={aiDetected.date} />
        <Field label="Precio" value={form.price} onChange={(v) => setField('price', v)} placeholder="0" error={errors.price} ai={aiDetected.price} keyboardType="numeric" />

        {/* Categoría */}
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Categoría</Text>
          <View style={styles.chipWrap}>
            {categories.map((category) => (
              <Chip key={category.id} label={category.name} selected={form.categoryId === category.id} onPress={() => setField('categoryId', category.id)} />
            ))}
          </View>
          {!!errors.categoryId && <Text style={styles.error}>{errors.categoryId}</Text>}
        </View>

        {/* Meses de garantía */}
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Meses de garantía</Text>
          <View style={styles.stepper}>
            <Pressable style={styles.stepBtn} onPress={() => setField('months', Math.max(0, form.months - 1))}><Text style={styles.stepBtnText}>−</Text></Pressable>
            <View style={styles.stepValue}>
              <Text style={styles.stepNumber}>{form.months} </Text>
              <Text style={styles.stepUnit}>meses</Text>
            </View>
            <Pressable style={styles.stepBtn} onPress={() => setField('months', Math.min(120, form.months + 1))}><Text style={styles.stepBtnText}>+</Text></Pressable>
          </View>
          <View style={styles.presets}>
            {[6, 12, 24, 36].map((preset) => (
              <Pressable
                key={preset}
                onPress={() => setField('months', preset)}
                style={[styles.preset, { borderColor: form.months === preset ? Palette.ink : Palette.borderStrong, backgroundColor: form.months === preset ? Palette.ink : Palette.surface }]}>
                <Text style={[styles.presetText, { color: form.months === preset ? Palette.inkInverse : Palette.textTertiary }]}>{preset}m</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.preview}>{previewText}</Text>
          {!!errors.months && <Text style={styles.error}>{errors.months}</Text>}
        </View>

        <PrimaryButton label="Guardar compra" onPress={save} style={{ marginTop: 6 }} />
      </ScrollView>
    </View>
  );
}

// ───────────────────────── Campo de texto con etiqueta y marca "DETECTADO" ─────────────────────────
function Field({ label, value, onChange, placeholder, error, ai, keyboardType }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; error?: string; ai?: boolean; keyboardType?: 'numeric' | 'default' }) {
  return (
    <View style={styles.field}>
      <View style={styles.fieldHead}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {ai && <Text style={styles.fieldAi}>DETECTADO</Text>}
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Palette.textSecondary}
        keyboardType={keyboardType ?? 'default'}
        style={[styles.input, { borderColor: error ? '#B5432F' : ai ? Palette.greenSoft : Palette.borderStrong }]}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

// ───────────────────────── Paso: elegir fuente ─────────────────────────
function SourceStep({ onClose, onCamera, onGallery, onManual }: { onClose: () => void; onCamera: () => void; onGallery: () => void; onManual: () => void }) {
  return (
    <View style={[styles.root, styles.sourcePad]}>
      <View style={styles.sourceHead}>
        <Text style={styles.sourceTitle}>Nueva compra</Text>
        <Pressable accessibilityLabel="Cerrar" style={styles.closeCircle} onPress={onClose}><Icon name="close" size={18} color={Palette.ink} /></Pressable>
      </View>
      <Text style={styles.sourceDesc}>Toma una foto del recibo y la leemos por ti: tienda, fecha y total.</Text>
      <Pressable style={styles.sourceDark} onPress={onCamera}>
        <Icon name="camera-outline" size={24} color={Palette.inkInverse} />
        <View style={styles.sourceCardText}>
          <Text style={styles.sourceDarkTitle}>Cámara</Text>
          <Text style={styles.sourceDarkSub}>Fotografía el recibo ahora</Text>
        </View>
      </Pressable>
      <Pressable style={styles.sourceLight} onPress={onGallery}>
        <Icon name="images-outline" size={24} color={Palette.ink} />
        <View style={styles.sourceCardText}>
          <Text style={styles.sourceLightTitle}>Galería</Text>
          <Text style={styles.sourceLightSub}>Elige una foto guardada</Text>
        </View>
      </Pressable>
      <Pressable onPress={onManual} style={styles.manual}><Text style={styles.manualText}>Ingresar a mano, sin recibo</Text></Pressable>
    </View>
  );
}

// ───────────────────────── Paso: cámara (simulada) ─────────────────────────
function CameraStep({ onBack, onCapture }: { onBack: () => void; onCapture: () => void }) {
  return (
    <View style={styles.cameraRoot}>
      <View style={styles.cameraHead}>
        <Pressable style={styles.cameraCancel} onPress={onBack}><Text style={styles.cameraCancelText}>Cancelar</Text></Pressable>
        <Text style={styles.cameraHint}>Encuadra el recibo</Text>
      </View>
      <View style={styles.cameraViewport}>
        <View style={styles.cameraReceipt}>
          <Text style={styles.cameraReceiptStore}>{MOCK_RECEIPT.store.toUpperCase()}</Text>
          <Text style={styles.cameraReceiptLine}>{MOCK_RECEIPT.item}</Text>
          <Text style={styles.cameraReceiptLine}>TOTAL {MOCK_RECEIPT.total}</Text>
        </View>
      </View>
      <View style={styles.shutterWrap}>
        <Pressable style={styles.shutter} onPress={onCapture}><View style={styles.shutterInner} /></Pressable>
      </View>
    </View>
  );
}

// ───────────────────────── Paso: galería (simulada) ─────────────────────────
function GalleryStep({ onBack, onPick }: { onBack: () => void; onPick: () => void }) {
  const colors = ['#6B6458', '#8A8172', '#4F4A42', '#A39886', '#5E584E', '#7A7265', '#94897A', '#565047', '#837A6C'];
  return (
    <View style={[styles.root, styles.galleryPad]}>
      <View style={styles.galleryHead}>
        <Pressable onPress={onBack}><Text style={styles.cancel}>Cancelar</Text></Pressable>
        <Text style={styles.galleryTitle}>Fotos recientes</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.galleryGrid}>
        {colors.map((bg, i) => (
          <Pressable key={i} style={[styles.galleryCell, { backgroundColor: bg }]} onPress={onPick}>
            <View style={styles.galleryPhoto} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ───────────────────────── Paso: leyendo recibo ─────────────────────────
function ReadingStep() {
  return (
    <View style={styles.readingRoot}>
      <View style={styles.readingReceipt}>
        <Text style={styles.cameraReceiptStore}>{MOCK_RECEIPT.store.toUpperCase()}</Text>
        <Text style={styles.cameraReceiptLine}>{formatDate(MOCK_RECEIPT.date)}</Text>
        <Text style={styles.cameraReceiptLine}>{MOCK_RECEIPT.item}</Text>
        <Text style={styles.cameraReceiptLine}>TOTAL {MOCK_RECEIPT.total}</Text>
      </View>
      <View style={styles.readingText}>
        <Text style={styles.readingTitle}>Leyendo el recibo…</Text>
        <Text style={styles.readingSub}>Extrayendo tienda, fecha y total</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  // Formulario
  formContent: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  formHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  formHeadTitle: {
    fontFamily: Font.display,
    fontWeight: '600',
    fontSize: 17,
    color: Palette.ink,
  },
  cancel: {
    fontFamily: Font.sans,
    fontSize: 15,
    color: Palette.green,
  },
  aiBanner: {
    backgroundColor: Palette.greenBg,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 13,
  },
  aiBannerText: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.green,
  },
  field: { gap: 6 },
  fieldHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    fontFamily: Font.sans,
    fontSize: 13,
    fontWeight: '500',
    color: Palette.textTertiary,
  },
  fieldAi: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 10,
    color: Palette.green,
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: Palette.surface,
    paddingHorizontal: 13,
    fontFamily: Font.sans,
    fontSize: 16,
    color: Palette.ink,
    // @ts-expect-error: outline solo existe en react-native-web.
    outlineStyle: 'none',
  },
  error: {
    fontFamily: Font.sans,
    fontSize: 12.5,
    color: Palette.redInk,
  },
  block: { gap: 8 },
  blockLabel: {
    fontFamily: Font.sans,
    fontSize: 13,
    fontWeight: '500',
    color: Palette.textTertiary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 20,
    color: Palette.ink,
  },
  stepValue: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
  },
  stepNumber: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 22,
    color: Palette.ink,
  },
  stepUnit: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  presets: {
    flexDirection: 'row',
    gap: 6,
  },
  preset: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  presetText: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 13,
  },
  preview: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  // Fuente
  sourcePad: {
    paddingTop: 66,
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 18,
  },
  sourceHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sourceTitle: {
    fontFamily: Font.display,
    fontWeight: '700',
    fontSize: 28,
    letterSpacing: -0.6,
    color: Palette.ink,
  },
  closeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceDesc: {
    fontFamily: Font.sans,
    fontSize: 15,
    color: Palette.textTertiary,
  },
  sourceCardText: {
    flex: 1,
    gap: 4,
  },
  sourceDark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Palette.ink,
    borderRadius: 20,
    paddingVertical: 22,
    paddingHorizontal: 18,
  },
  sourceDarkTitle: {
    fontFamily: Font.display,
    fontWeight: '600',
    fontSize: 19,
    color: Palette.inkInverse,
  },
  sourceDarkSub: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.mutedOnDark,
  },
  sourceLight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    borderRadius: 20,
    paddingVertical: 22,
    paddingHorizontal: 18,
  },
  sourceLightTitle: {
    fontFamily: Font.display,
    fontWeight: '600',
    fontSize: 19,
    color: Palette.ink,
  },
  sourceLightSub: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  manual: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  manualText: {
    fontFamily: Font.sans,
    fontSize: 15,
    fontWeight: '500',
    color: Palette.green,
  },
  // Cámara
  cameraRoot: {
    flex: 1,
    backgroundColor: '#111',
  },
  cameraHead: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cameraCancel: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 999,
    height: 36,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  cameraCancelText: {
    fontFamily: Font.sans,
    color: '#fff',
    fontSize: 14,
  },
  cameraHint: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 12,
    color: '#bbb',
  },
  cameraViewport: {
    flex: 1,
    marginHorizontal: 28,
    marginVertical: 10,
    borderRadius: 18,
    backgroundColor: '#2A2824',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraReceipt: {
    width: 170,
    height: 270,
    backgroundColor: '#F7F5EF',
    transform: [{ rotate: '-4deg' }],
    padding: 16,
    gap: 7,
  },
  cameraReceiptStore: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  cameraReceiptLine: {
    fontFamily: Font.mono,
    fontSize: 9,
    color: '#333',
  },
  shutterWrap: {
    paddingTop: 22,
    paddingBottom: 48,
    alignItems: 'center',
  },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#fff',
    padding: 4,
  },
  shutterInner: {
    flex: 1,
    borderRadius: 34,
    backgroundColor: '#fff',
  },
  // Galería
  galleryPad: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  galleryHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  galleryTitle: {
    fontFamily: Font.display,
    fontWeight: '600',
    fontSize: 17,
    color: Palette.ink,
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  galleryCell: {
    width: '32.4%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryPhoto: {
    width: '46%',
    height: '72%',
    backgroundColor: '#F7F5EF',
  },
  // Leyendo
  readingRoot: {
    flex: 1,
    backgroundColor: Palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 26,
    padding: 40,
  },
  readingReceipt: {
    width: 180,
    height: 280,
    backgroundColor: '#F7F5EF',
    padding: 16,
    gap: 7,
    shadowColor: 'rgba(27,26,23,0.25)',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 6,
  },
  readingText: {
    alignItems: 'center',
    gap: 6,
  },
  readingTitle: {
    fontFamily: Font.display,
    fontWeight: '600',
    fontSize: 20,
    color: Palette.ink,
  },
  readingSub: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.textSecondary,
  },
});
