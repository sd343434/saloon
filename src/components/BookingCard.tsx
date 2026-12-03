import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Badge, Row, Txt } from './ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/lib/theme';
import type { Booking, BookingStatus } from '@/lib/types';

const tone: Record<BookingStatus, 'warning' | 'success' | 'muted' | 'danger'> = {
  pending: 'warning', confirmed: 'success', completed: 'muted', cancelled: 'danger',
};

/** One booking as a list entry: who/where, when, what, then optional actions. */
export function BookingCard({
  booking, title, currency, children,
}: { booking: Booking; title: string; currency: string; children?: ReactNode }) {
  const T = useT();
  const label =
    booking.status === 'cancelled' && booking.cancelledBy === 'salon' ? T.t('cancelledBySalon') : T.status(booking.status);
  return (
    <View style={{ paddingVertical: 16, gap: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt weight="bold" size={17} style={{ flex: 1 }}>{title}</Txt>
        <Badge label={label} tone={tone[booking.status]} />
      </Row>
      <Txt>{`${T.date(booking.date)} · ${T.time(booking.start)}`}</Txt>
      <Txt size={14} color={colors.muted}>
        {`${booking.items.map((i) => i.name).join(' + ')} · ${booking.staffName} · ${T.money(booking.total, currency)}`}
      </Txt>
      {children ? <Row style={{ flexWrap: 'wrap', marginTop: 8 }}>{children}</Row> : null}
    </View>
  );
}
