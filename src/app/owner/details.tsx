import { Redirect, Stack, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { CurrencyPicker } from '@/components/salon';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Chip, Field, Row, Screen, Txt } from '@/components/ui';
import { SALON_COLORS, salonColor } from '@/lib/subscription';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { updateSalon } from '@/lib/store';
import { colors } from '@/lib/theme';
import type { SalonType } from '@/lib/types';

export default function OwnerDetails() {
  const { salon } = useOwnerSalon();
  const { t } = useT();
  const [name, setName] = useState(salon?.name ?? '');
  const [description, setDescription] = useState(salon?.description ?? '');
  const [color, setColor] = useState(salon ? salonColor(salon) : SALON_COLORS[0]);
  const [address, setAddress] = useState(salon?.address ?? '');
  const [phone, setPhone] = useState(salon?.phone ?? '');
  const [mapUrl, setMapUrl] = useState(salon?.mapUrl ?? '');
  const [cancelHours, setCancelHours] = useState(String(salon?.cancelHours ?? 2));
  const [type, setType] = useState<SalonType>(salon?.type ?? 'men');
  const [currency, setCurrency] = useState(salon?.currency ?? 'USD');
  if (!salon) return <Redirect href="/login" />;

  const save = () => {
    const hours = Number(cancelHours);
    updateSalon(salon.id, {
      name: name.trim() || salon.name,
      description: description.trim(),
      color,
      address: address.trim(),
      phone: phone.trim(),
      mapUrl: mapUrl.trim(),
      cancelHours: Number.isFinite(hours) && hours >= 0 ? hours : salon.cancelHours,
      type,
      currency,
    });
    router.back();
  };

  return (
    <Screen footer={<Btn title={t('save')} onPress={save} />}>
      <Stack.Screen options={{ title: t('salonInfo') }} />
      <Field label={t('salonName')} value={name} onChangeText={setName} />
      <View style={{ gap: 8 }}>
        <Txt weight="medium" size={14} color={colors.muted}>{t('salonType')}</Txt>
        <Row>
          {(['men', 'women'] as SalonType[]).map((ty) => (
            <Chip key={ty} label={t(ty)} selected={type === ty} onPress={() => setType(ty)} />
          ))}
        </Row>
      </View>
      <Field label={t('salonDescription')} hint={t('salonDescriptionHint')} value={description} onChangeText={setDescription} multiline />
      <View style={{ gap: 8 }}>
        <Txt weight="medium" size={14} color={colors.muted}>{t('salonColor')}</Txt>
        <Row>
          {SALON_COLORS.map((c) => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={c}
              accessibilityState={{ selected: color === c }}
              onPress={() => setColor(c)}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}>
              {color === c ? <Ionicons name="checkmark" size={20} color="#fff" /> : null}
            </Pressable>
          ))}
        </Row>
      </View>
      <Field label={t('salonPhone')} hint={t('phoneHint')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label={t('address')} value={address} onChangeText={setAddress} />
      <Field label={t('mapUrl')} hint={t('mapUrlHint')} value={mapUrl} onChangeText={setMapUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" />
      <Field label={t('cancelHours')} value={cancelHours} onChangeText={setCancelHours} keyboardType="number-pad" />
      <CurrencyPicker value={currency} onChange={setCurrency} />
    </Screen>
  );
}
