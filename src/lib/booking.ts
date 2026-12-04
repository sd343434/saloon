import type { AppState, Booking, Offer, Salon, Staff } from './types';
import { addDays, nowMinutes, weekdayOf } from './dates';

/** A salon takes bookings while paid, and for `graceDays` after the paid period ends. */
export function isSalonActive(salon: Salon, today: string, graceDays = 0): boolean {
  return !salon.suspended && addDays(salon.paidUntil, graceDays) >= today;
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

/** The biggest discount currently running at a salon, if any. */
export function activeOffer(offers: Offer[], salonId: string, today: string): Offer | undefined {
  return offers
    .filter((o) => o.salonId === salonId && o.active && o.until >= today && o.percent > 0)
    .sort((a, b) => b.percent - a.percent)[0];
}

export function discounted(price: number, offer: Offer | undefined): number {
  return offer ? Math.round(price * (100 - offer.percent)) / 100 : price;
}

export function ratingOf(state: AppState, salonId: string): { avg: number; count: number } {
  const list = state.reviews.filter((r) => r.salonId === salonId);
  if (!list.length) return { avg: 0, count: 0 };
  return { avg: list.reduce((n, r) => n + r.rating, 0) / list.length, count: list.length };
}
