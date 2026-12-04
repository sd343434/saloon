import { addDays, daysBetween } from './dates';
import type { AppState, Salon } from './types';

/** Days before expiry at which a subscription counts as "expiring soon". */
export const EXPIRY_WARNING_DAYS = 7;
/** Renewal lengths an owner can pick, in months. */
export const PLAN_MONTHS = [1, 3, 6, 12] as const;
/** Dark enough for white text; the owner picks one for the salon page header. */
export const SALON_COLORS = ['#111111', '#12897B', '#2F4858', '#8E3B62', '#C8553D', '#5B4B8A'];

export const salonColor = (salon: Salon) => salon.color ?? (salon.type === 'women' ? '#8E3B62' : '#111111');

export type SubState = 'trial' | 'active' | 'expiring' | 'grace' | 'expired' | 'suspended';

export type SubInfo = {
  state: SubState;
  /** Days until the paid period ends; negative once it has passed. */
  daysLeft: number;
  /** Days of grace still available after the paid period ended. */
  graceLeft: number;
  /** Last day on which the salon still takes bookings. */
  lastDay: string;
  accepting: boolean;
};

export function subInfo(salon: Salon, platform: AppState['platform'], today: string): SubInfo {
  const daysLeft = daysBetween(today, salon.paidUntil);
  const lastDay = addDays(salon.paidUntil, platform.graceDays);
  const graceLeft = Math.max(0, daysBetween(today, lastDay));
  let state: SubState;
  if (salon.suspended) state = 'suspended';
  else if (daysLeft >= 0) state = daysLeft <= EXPIRY_WARNING_DAYS ? 'expiring' : salon.trial ? 'trial' : 'active';
  else state = today <= lastDay ? 'grace' : 'expired';
  return { state, daysLeft, graceLeft, lastDay, accepting: state !== 'suspended' && state !== 'expired' };
}

/** How urgently the admin should look at a salon; lower comes first. */
export function subUrgency(info: SubInfo): number {
  return { grace: 0, expired: 1, expiring: 2, suspended: 3, trial: 4, active: 5 }[info.state] * 1000 + info.daysLeft;
}
