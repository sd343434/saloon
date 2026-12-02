import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Badge, Card, Divider, Row, Txt } from './ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/lib/theme';
import type { Booking, BookingStatus } from '@/lib/types';

const tone: Record<BookingStatus, 'warning' | 'success' | 'muted' | 'danger'> = {
  pending: 'warning', confirmed: 'success', completed: 'muted', cancelled: 'danger',
};

export function BookingCard({
  booking, title, subtitle, currency, children,
}: { booking: Booking; title: string; subtitle?: string; currency: string; children?: ReactNode }) {
  const T = useT();
  const label =
    booking.status === 'cancelled' && booking.cancelledBy === 'salon' ? T.t('cancelledBySalon') : T.status(booking.status);
  return (
    <Card style={{ gap: 12 }}>
      <Row style={{ alignItems: 'flex-start', gap: 12 }}>
        <View style={{ width: 58, paddingVertical: 8, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center' }}>
          <Txt weight="black" size={22} color={colors.primary} style={{ lineHeight: 26 }}>{T.dayNum(booking.date)}</Txt>
          <Txt weight="medium" size={12} color={colors.primary} style={{ lineHeight: 16 }}>{T.month(booking.date)}</Txt>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt weight="bold" size={16}>{title}</Txt>
          {subtitle ? <Txt size={13} color={colors.muted}>{subtitle}</Txt> : null}
          <Row style={{ gap: 6, marginTop: 2 }}>
            <Ionicons name="time-outline" size={15} color={colors.primary} />
            <Txt weight="medium" size={14} color={colors.primary}>{`${T.dayName(new Date(booking.date + 'T00:00').getDay())} · ${T.time(booking.start)}`}</Txt>
          </Row>
          <View style={{ marginTop: 6 }}>
            <Badge label={label} tone={tone[booking.status]} />
          </View>
        </View>
      </Row>
      <Divider />
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={14}>{booking.items.map((i) => i.name).join(' + ')}</Txt>
          <Txt size={13} color={colors.muted}>{`${booking.staffName} · ${T.t('minutes', { n: booking.duration })}`}</Txt>
        </View>
        <Txt weight="black" size={16} color={colors.primary}>{T.money(booking.total, currency)}</Txt>
      </Row>
      {children ? <Row style={{ flexWrap: 'wrap' }}>{children}</Row> : null}
    </Card>
  );
}
