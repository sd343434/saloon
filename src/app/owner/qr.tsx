import * as Clipboard from 'expo-clipboard';
import { Redirect, Stack, router } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Btn, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { salonLink, shareSalon } from '@/lib/share';
import { colors } from '@/lib/theme';

export default function OwnerQr() {
  const { salon } = useOwnerSalon();
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  if (!salon) return <Redirect href="/login" />;
  const link = salonLink(salon);

  return (
    <Screen>
      <Stack.Screen options={{ title: t('qrAndLink') }} />
      <View style={{ alignItems: 'center', gap: 16, paddingVertical: 16 }}>
        <QRCode value={link} size={220} color={colors.text} />
        <Txt weight="black" size={30} style={{ letterSpacing: 4 }}>{salon.code}</Txt>
        <Txt size={15} color={colors.muted} center>{t('shareHint')}</Txt>
      </View>
      <Btn
        title={copied ? t('copied') : t('copyLink')}
        onPress={async () => {
          await Clipboard.setStringAsync(link);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      />
      {Platform.OS === 'web' ? null : <Btn variant="outline" title={t('share')} onPress={() => shareSalon(salon)} />}
      <Btn variant="ghost" title={t('preview')} onPress={() => router.push(`/s/${salon.code}`)} />
    </Screen>
  );
}
