import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Badge, Card, P, Row } from './ui';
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
    <Card>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{title}</Text>
          {subtitle ? <P muted>{subtitle}</P> : null}
        </View>
        <Badge label={label} tone={tone[booking.status]} />
      </Row>
      <Row>
        <Ionicons name="calendar-outline" size={16} color={colors.muted} />
        <P>{`${T.date(booking.date)} · ${T.time(booking.start)}`}</P>
      </Row>
      <Row>
        <Ionicons name="cut-outline" size={16} color={colors.muted} />
        <P style={{ flex: 1 }}>{booking.items.map((i) => i.name).join(' + ')}</P>
      </Row>
      <Row style={{ justifyContent: 'space-between' }}>
        <P muted>{`${booking.staffName} · ${T.t('minutes', { n: booking.duration })}`}</P>
        <Text style={{ fontWeight: '800', color: colors.primary }}>{T.money(booking.total, currency)}</Text>
      </Row>
      {children ? <Row style={{ flexWrap: 'wrap', marginTop: 4 }}>{children}</Row> : null}
    </Card>
  );
}
