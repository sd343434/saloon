import type { AppState, Booking, Salon, Staff } from './types';
import { nowMinutes, weekdayOf } from './dates';

export function isSalonActive(salon: Salon, today: string): boolean {
  return !salon.suspended && salon.paidUntil >= today;
}

/** Active staff who can perform every selected service. */
export function staffFor(state: AppState, salonId: string, serviceIds: string[]): Staff[] {
  return state.staff.filter(
    (m) => m.salonId === salonId && m.active && serviceIds.every((id) => m.serviceIds.includes(id)),
  );
}

const holdsSlot = (b: Booking) => b.status === 'pending' || b.status === 'confirmed';

export function isStaffFree(
  bookings: Booking[],
  staffId: string,
  date: string,
  start: number,
  duration: number,
): boolean {
  return !bookings.some(
    (b) =>
      b.staffId === staffId &&
      b.date === date &&
      holdsSlot(b) &&
      start < b.start + b.duration &&
      b.start < start + duration,
  );
}

export function firstFreeStaff(
  bookings: Booking[],
  candidates: Staff[],
  date: string,
  start: number,
  duration: number,
): Staff | undefined {
  return candidates.find((m) => isStaffFree(bookings, m.id, date, start, duration));
}

/** Start times on `date` where at least one candidate can take the whole appointment. */
export function availableSlots(
  bookings: Booking[],
  salon: Salon,
  candidates: Staff[],
  date: string,
  duration: number,
  today: string,
  nowMin: number,
): number[] {
  const day = salon.hours[weekdayOf(date)];
  if (!day || !day.open || duration <= 0 || date < today) return [];
  const out: number[] = [];
  for (let t = day.from; t + duration <= day.to; t += salon.slotStep) {
    if (date === today && t <= nowMin) continue;
    if (firstFreeStaff(bookings, candidates, date, t, duration)) out.push(t);
  }
  return out;
}

/** Hours until the appointment starts (negative when it has passed). */
export function hoursUntil(b: Booking, now: Date = new Date()): number {
  const [y, m, d] = b.date.split('-').map(Number);
  const at = new Date(y, m - 1, d, Math.floor(b.start / 60), b.start % 60);
  return (at.getTime() - now.getTime()) / 3600000;
}

export function canCustomerCancel(b: Booking, salon: Salon | undefined): boolean {
  if (b.status !== 'pending' && b.status !== 'confirmed') return false;
  return hoursUntil(b) >= (salon?.cancelHours ?? 0);
}

export function isOpenNow(salon: Salon): boolean {
  const day = salon.hours[new Date().getDay()];
  const now = nowMinutes();
  return !!day && day.open && now >= day.from && now < day.to;
}
