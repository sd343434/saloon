import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Share, Switch, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { CurrencyPicker, SubscriptionBadge } from '@/components/salon';
import { Btn, Card, Chip, Field, H, P, Row, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { logout, updateSalon } from '@/lib/store';
import { colors } from '@/lib/theme';
import type { DayHours, SalonType } from '@/lib/types';

const STEP = 30;

export default function OwnerSalon() {
  const { salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  const [name, setName] = useState(salon?.name ?? '');
  const [description, setDescription] = useState(salon?.description ?? '');
  const [address, setAddress] = useState(salon?.address ?? '');
  const [phone, setPhone] = useState(salon?.phone ?? '');
  const [cancelHours, setCancelHours] = useState(String(salon?.cancelHours ?? 2));
  const [note, setNote] = useState<'saved' | 'copied' | null>(null);
  if (!salon) return null;

  const link = Linking.createURL(`/s/${salon.code}`);
  const flash = (n: 'saved' | 'copied') => {
    setNote(n);
    setTimeout(() => setNote(null), 2000);
  };

  const saveInfo = () => {
    const hours = Number(cancelHours);
    updateSalon(salon.id, {
      name: name.trim() || salon.name,
      description: description.trim(),
      address: address.trim(),
      phone: phone.trim(),
      cancelHours: Number.isFinite(hours) && hours >= 0 ? hours : salon.cancelHours,
    });
    flash('saved');
  };

  const setDay = (i: number, patch: Partial<DayHours>) =>
    updateSalon(salon.id, { hours: salon.hours.map((h, j) => (j === i ? { ...h, ...patch } : h)) });

  return (
    <Screen>
      <Card style={{ alignItems: 'center', gap: 12 }}>
        <H>{t('shareTitle')}</H>
        <View style={{ padding: 12, backgroundColor: '#fff', borderRadius: 12 }}>
          <QRCode value={link} size={180} color={colors.text} />
        </View>
        <Text style={{ fontSize: 24, fontWeight: '800', letterSpacing: 3, color: colors.primary }}>{salon.code}</Text>
        <P muted style={{ textAlign: 'center' }}>{t('shareHint')}</P>
        <P muted style={{ textAlign: 'center', fontSize: 12, writingDirection: 'ltr' }}>{link}</P>
        <Row style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Btn
            small
            variant="outline"
            icon="copy-outline"
            title={note === 'copied' ? t('copied') : t('copyLink')}
            onPress={async () => {
              await Clipboard.setStringAsync(link);
              flash('copied');
            }}
          />
          {Platform.OS === 'web' ? null : (
            <Btn small variant="outline" icon="share-outline" title={t('share')} onPress={() => Share.share({ message: `${salon.name}\n${link}` })} />
          )}
          <Btn small variant="ghost" icon="eye-outline" title={t('preview')} onPress={() => router.push(`/s/${salon.code}`)} />
        </Row>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H>{t('subscription')}</H>
          <SubscriptionBadge salon={salon} />
        </Row>
        <P muted>{t('paidUntil', { date: T.dateFull(salon.paidUntil) })}</P>
      </Card>

      <H>{t('salonInfo')}</H>
      <Field label={t('salonName')} value={name} onChangeText={setName} />
      <Field label={t('description')} value={description} onChangeText={setDescription} multiline />
      <Field label={t('address')} value={address} onChangeText={setAddress} />
      <Field label={t('salonPhone')} hint={t('phoneHint')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label={t('cancelHours')} value={cancelHours} onChangeText={setCancelHours} keyboardType="number-pad" />
      <Btn title={note === 'saved' ? t('saved') : t('save')} icon={note === 'saved' ? 'checkmark' : undefined} onPress={saveInfo} />

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{t('salonType')}</Text>
        <Row>
          {(['men', 'women'] as SalonType[]).map((ty) => (
            <Chip key={ty} label={t(ty)} selected={salon.type === ty} onPress={() => updateSalon(salon.id, { type: ty })} />
          ))}
        </Row>
      </View>
      <CurrencyPicker value={salon.currency} onChange={(currency) => updateSalon(salon.id, { currency })} />

      <H>{t('hours')}</H>
      {salon.hours.map((h, i) => (
        <Card key={i}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{T.dayName(i)}</Text>
            <Row>
              {h.open ? null : <P muted>{t('closed')}</P>}
              <Switch value={h.open} onValueChange={(open) => setDay(i, { open })} trackColor={{ true: colors.primary }} />
            </Row>
          </Row>
          {h.open ? (
            <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <TimeStepper
                label={t('from')}
                text={T.time(h.from)}
                onMinus={() => setDay(i, { from: Math.max(0, h.from - STEP) })}
                onPlus={() => setDay(i, { from: Math.min(h.to - STEP, h.from + STEP) })}
              />
              <TimeStepper
                label={t('to')}
                text={T.time(h.to % 1440)}
                onMinus={() => setDay(i, { to: Math.max(h.from + STEP, h.to - STEP) })}
                onPlus={() => setDay(i, { to: Math.min(1440, h.to + STEP) })}
              />
            </Row>
          ) : null}
        </Card>
      ))}

      <Btn
        title={t('logout')}
        variant="danger"
        icon="log-out-outline"
        onPress={() => {
          router.dismissTo('/');
          logout();
        }}
      />
    </Screen>
  );
}

function TimeStepper({ label, text, onMinus, onPlus }: { label: string; text: string; onMinus: () => void; onPlus: () => void }) {
  return (
    <Row style={{ gap: 6 }}>
      <P muted>{label}</P>
      <Btn small variant="outline" title="−" onPress={onMinus} />
      <Text style={{ minWidth: 76, textAlign: 'center', fontWeight: '700', color: colors.text }}>{text}</Text>
      <Btn small variant="outline" title="+" onPress={onPlus} />
    </Row>
  );
}
