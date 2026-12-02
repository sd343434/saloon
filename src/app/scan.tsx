import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack, router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Banner, Btn, Loading, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { findSalonByCode } from '@/lib/store';

/** Accepts a full salon link (…/s/CODE) or a bare code. */
function codeFrom(data: string): string {
  const m = data.match(/\/s\/([A-Za-z0-9]+)/);
  return (m ? m[1] : data).trim();
}

export default function Scan() {
  const { t } = useT();
  const [permission, request] = useCameraPermissions();
  const [notFound, setNotFound] = useState(false);
  const handled = useRef(false);

  if (!permission) return <Loading />;

  if (!permission.granted) {
    return (
      <Screen>
        <Stack.Screen options={{ title: t('scanQr') }} />
        <Banner tone="info" icon="camera-outline" text={t('cameraDenied')} />
        <Btn title={t('allowCamera')} onPress={request} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Stack.Screen options={{ title: t('scanQr') }} />
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => {
          if (handled.current) return;
          const salon = findSalonByCode(codeFrom(data));
          if (!salon) return setNotFound(true);
          handled.current = true;
          router.replace(`/s/${salon.code}`);
        }}
      />
      <View style={styles.overlay}>
        <View style={styles.frame} />
        <Text style={styles.caption}>{notFound ? t('salonNotFound') : t('scanTitle')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', gap: 24 },
  frame: { width: 240, height: 240, borderRadius: 24, borderWidth: 3, borderColor: '#fff' },
  caption: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center', paddingHorizontal: 24 },
});
