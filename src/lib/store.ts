import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';

import { activeOffer, discounted, firstFreeStaff, isSalonActive, staffFor } from './booking';
import { addDays, addMonths, todayStr } from './dates';
import type { AppState, Booking, DayHours, Lang, Message, Offer, Review, Salon, Service, Staff } from './types';

const KEY = 'saloon/state/v1';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function defaultHours(): DayHours[] {
  // Friday closed by default; owners change this in settings.
  return Array.from({ length: 7 }, (_, i) => ({ open: i !== 5, from: 10 * 60, to: 22 * 60 }));
}

function randomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

const PLATFORM_DEFAULTS: AppState['platform'] = {
  monthlyFee: 30, currency: 'USD', adminPin: '0000', graceDays: 5, trialDays: 14, supportPhone: '', payInfo: '',
};

function seed(lang: Lang): AppState {
  const L = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  const today = todayStr();
  const base = { hours: defaultHours(), cancelHours: 2, slotStep: 30, suspended: false, createdAt: today };
  const salons: Salon[] = [
    {
      ...base, id: 's1', code: 'MEN101', type: 'men', currency: 'SAR',
      name: L('صالون الأناقة للرجال', 'Elegance Barbershop'),
      description: L('حلاقة عصرية وعناية باللحية والبشرة.', 'Modern cuts, beard care and skin care.'),
      address: L('شارع الملك فهد، الرياض', 'King Fahd Road, Riyadh'),
      phone: '+966500000001', ownerPhone: '0500000001', ownerPin: '1234', paidUntil: addDays(today, 20),
    },
    {
      ...base, id: 's2', code: 'LADY22', type: 'women', currency: 'AED',
      name: L('صالون لمسة للسيدات', 'Lamsa Ladies Salon'),
      description: L('شعر، مكياج، أظافر وعناية كاملة.', 'Hair, makeup, nails and full care.'),
      address: L('الجميرا، دبي', 'Jumeirah, Dubai'),
      phone: '+971500000002', ownerPhone: '0500000002', ownerPin: '1234', paidUntil: addDays(today, 4),
    },
    {
      ...base, id: 's3', code: 'ELITE7', type: 'men', currency: 'JOD', color: '#2F4858',
      name: L('صالون النخبة', 'Elite Barbers'),
      description: L('حلاقة سريعة بدون انتظار.', 'Quick cuts with no waiting.'),
      address: L('شارع مكة، عمّان', 'Mecca Street, Amman'),
      phone: '+962790000003', ownerPhone: '0790000003', ownerPin: '1234', paidUntil: addDays(today, -2),
      renewRequest: { date: today, months: 3 },
    },
  ];
  const svc = (id: string, salonId: string, name: string, price: number, duration: number): Service => ({
    id, salonId, name, price, duration, active: true,
  });
  const services: Service[] = [
    svc('v1', 's1', L('قص شعر', 'Haircut'), 40, 30),
    svc('v2', 's1', L('تهذيب اللحية', 'Beard trim'), 25, 30),
    svc('v3', 's1', L('قص شعر + لحية', 'Haircut + beard'), 60, 60),
    svc('v4', 's1', L('تنظيف بشرة', 'Facial'), 80, 30),
    svc('v5', 's2', L('قص وتصفيف', 'Cut & style'), 120, 60),
    svc('v6', 's2', L('صبغة شعر', 'Hair color'), 300, 120),
    svc('v7', 's2', L('مكياج سهرة', 'Evening makeup'), 350, 90),
    svc('v8', 's2', L('مانيكير وباديكير', 'Manicure & pedicure'), 150, 60),
    svc('v9', 's3', L('قص شعر', 'Haircut'), 5, 30),
    svc('v10', 's3', L('حلاقة ذقن', 'Shave'), 3, 30),
  ];
  const staff: Staff[] = [
    { id: 'm1', salonId: 's1', name: L('أحمد', 'Ahmed'), serviceIds: ['v1', 'v2', 'v3', 'v4'], active: true },
    { id: 'm2', salonId: 's1', name: L('خالد', 'Khaled'), serviceIds: ['v1', 'v2', 'v3'], active: true },
    { id: 'm3', salonId: 's2', name: L('سارة', 'Sara'), serviceIds: ['v5', 'v6', 'v7'], active: true },
    { id: 'm4', salonId: 's2', name: L('نور', 'Nour'), serviceIds: ['v5', 'v8'], active: true },
    { id: 'm5', salonId: 's3', name: L('رامي', 'Rami'), serviceIds: ['v9', 'v10'], active: true },
  ];
  const review = (id: string, salonId: string, customerName: string, rating: number, comment: string, daysAgo: number): Review => ({
    id, salonId, bookingId: `seed-${id}`, customerName, rating, comment, createdAt: addDays(today, -daysAgo),
  });
  const reviews: Review[] = [
    review('r1', 's1', L('فهد', 'Fahad'), 5, L('أفضل حلاق تعاملت معه، دقيق في المواعيد.', 'Best barber I have been to, always on time.'), 2),
    review('r2', 's1', L('عبدالله', 'Abdullah'), 4, L('خدمة ممتازة والمكان نظيف.', 'Great service and a clean place.'), 9),
    review('r3', 's1', L('ياسر', 'Yasser'), 5, L('قصة مرتبة وسعر مناسب.', 'Neat cut at a fair price.'), 15),
    review('r4', 's2', L('ريم', 'Reem'), 5, L('المكياج كان رائعاً والتعامل راقٍ.', 'The makeup was wonderful and the staff were lovely.'), 3),
    review('r5', 's2', L('هند', 'Hind'), 4, L('صبغة جميلة، سأعود بالتأكيد.', 'Lovely color, I will be back.'), 11),
  ];
  const offers: Offer[] = [
    { id: 'o1', salonId: 's1', title: L('عرض نهاية الأسبوع', 'Weekend offer'), percent: 20, until: addDays(today, 10), active: true },
    { id: 'o2', salonId: 's2', title: L('عرض العروس', 'Bridal offer'), percent: 15, until: addDays(today, 14), active: true },
  ];
  return {
    ready: true, lang, salons, services, staff, bookings: [], payments: [],
    reviews, offers, messages: [], favorites: [],
    platform: {
      ...PLATFORM_DEFAULTS,
      payInfo: L('حوّل المبلغ عبر كليك أو تحويل بنكي، ثم أبلغ الإدارة.', 'Send the amount by bank transfer, then tell the admin.'),
    },
    session: { role: 'customer' },
    profile: { id: uid(), name: '', phone: '' },
    recentCodes: [],
  };
}

let state: AppState = { ...seed('ar'), ready: false };
const listeners = new Set<() => void>();

export const getState = () => state;

function set(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
  if (state.ready) {
    const { ready: _ready, ...persisted } = state;
    AsyncStorage.setItem(KEY, JSON.stringify(persisted)).catch(() => {});
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useApp(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

export async function hydrate() {
  if (state.ready) return;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      // Defaults first, so data saved by an older version gains the newer collections.
      const saved = JSON.parse(raw);
      set({
        reviews: [], offers: [], messages: [], favorites: [], ...saved,
        platform: { ...PLATFORM_DEFAULTS, ...saved.platform },
        ready: true,
      });
      return;
    }
  } catch {
    // Unreadable storage: start from the demo data below.
  }
  const device = getLocales()[0]?.languageCode;
  set(seed(device === 'ar' || !device ? 'ar' : 'en'));
}

// ---- Preferences & session -------------------------------------------------

export const setLang = (lang: Lang) => set({ lang });

export const setProfile = (name: string, phone: string) =>
  set({ profile: { ...state.profile, name: name.trim(), phone: phone.trim() } });

export function rememberSalon(code: string) {
  if (state.recentCodes[0] === code) return;
  set({ recentCodes: [code, ...state.recentCodes.filter((c) => c !== code)].slice(0, 8) });
}

export function findSalonByCode(code: string): Salon | undefined {
  const c = code.trim().toUpperCase();
  return state.salons.find((s) => s.code === c);
}

export function loginOwner(phone: string, pin: string): boolean {
  const salon = state.salons.find((s) => s.ownerPhone === phone.trim() && s.ownerPin === pin.trim());
  if (!salon) return false;
  set({ session: { role: 'owner', salonId: salon.id } });
  return true;
}

export function loginAdmin(pin: string): boolean {
  if (pin.trim() !== state.platform.adminPin) return false;
  set({ session: { role: 'admin' } });
  return true;
}

export const logout = () => set({ session: { role: 'customer' } });

// ---- Salons (admin) --------------------------------------------------------

export type SalonInput = Pick<Salon, 'name' | 'type' | 'code' | 'ownerPhone' | 'ownerPin' | 'currency'>;

/** Fails when the code or owner phone already belongs to another salon. */
export function saveSalon(
  id: string | undefined,
  input: SalonInput,
): { id: string } | { error: 'codeTaken' | 'phoneTaken' } {
  const code = (input.code.trim() || randomCode()).toUpperCase();
  if (state.salons.some((s) => s.code === code && s.id !== id)) return { error: 'codeTaken' };
  if (state.salons.some((s) => s.ownerPhone === input.ownerPhone.trim() && s.id !== id)) return { error: 'phoneTaken' };
  const clean = { ...input, code, name: input.name.trim(), ownerPhone: input.ownerPhone.trim(), ownerPin: input.ownerPin.trim() };
  if (id) {
    set({ salons: state.salons.map((s) => (s.id === id ? { ...s, ...clean } : s)) });
    return { id };
  }
  const today = todayStr();
  const salon: Salon = {
    ...clean, id: uid(), description: '', address: '', phone: '', hours: defaultHours(),
    cancelHours: 2, slotStep: 30, suspended: false, trial: true,
    paidUntil: addDays(today, state.platform.trialDays), createdAt: today,
  };
  set({ salons: [...state.salons, salon] });
  return { id: salon.id };
}

export function updateSalon(id: string, patch: Partial<Salon>) {
  set({ salons: state.salons.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
}

export function deleteSalon(id: string) {
  set({
    salons: state.salons.filter((s) => s.id !== id),
    services: state.services.filter((x) => x.salonId !== id),
    staff: state.staff.filter((x) => x.salonId !== id),
    bookings: state.bookings.filter((x) => x.salonId !== id),
    payments: state.payments.filter((x) => x.salonId !== id),
    reviews: state.reviews.filter((x) => x.salonId !== id),
    offers: state.offers.filter((x) => x.salonId !== id),
    messages: state.messages.filter((x) => x.salonId !== id),
  });
}

/**
 * Records a payment for `months` and extends the subscription. A salon that is
 * still within its grace period renews from the day it expired, so grace days
 * are not free; one that lapsed longer ago starts again from today.
 */
export function recordPayment(salonId: string, months = 1) {
  const salon = state.salons.find((s) => s.id === salonId);
  if (!salon) return;
  const today = todayStr();
  const from = addDays(salon.paidUntil, state.platform.graceDays) >= today ? salon.paidUntil : today;
  const paidUntil = addMonths(from, months);
  set({
    salons: state.salons.map((s) => (s.id === salonId ? { ...s, paidUntil, trial: false, renewRequest: undefined } : s)),
    payments: [
      { id: uid(), salonId, amount: state.platform.monthlyFee * months, currency: state.platform.currency, date: today, paidUntil, months },
      ...state.payments,
    ],
  });
}

/** Free extension by the admin; no payment is recorded. */
export function extendSubscription(salonId: string, days: number) {
  const salon = state.salons.find((s) => s.id === salonId);
  if (!salon) return;
  const today = todayStr();
  updateSalon(salonId, { paidUntil: addDays(salon.paidUntil > today ? salon.paidUntil : today, days) });
}

/** The owner reports that they have paid; the admin confirms by recording the payment. */
export const requestRenewal = (salonId: string, months: number) =>
  updateSalon(salonId, { renewRequest: { date: todayStr(), months } });

export const setPlatform = (patch: Partial<AppState['platform']>) =>
  set({ platform: { ...state.platform, ...patch } });

// ---- Services & staff (owner) ----------------------------------------------

export function saveService(salonId: string, id: string | undefined, input: Pick<Service, 'name' | 'price' | 'duration' | 'active'>) {
  if (id) {
    set({ services: state.services.map((s) => (s.id === id ? { ...s, ...input } : s)) });
  } else {
    set({ services: [...state.services, { ...input, id: uid(), salonId }] });
  }
}

export function deleteService(id: string) {
  set({
    services: state.services.filter((s) => s.id !== id),
    staff: state.staff.map((m) => ({ ...m, serviceIds: m.serviceIds.filter((x) => x !== id) })),
  });
}

export function saveStaff(salonId: string, id: string | undefined, input: Pick<Staff, 'name' | 'serviceIds' | 'active'>) {
  if (id) {
    set({ staff: state.staff.map((m) => (m.id === id ? { ...m, ...input } : m)) });
  } else {
    set({ staff: [...state.staff, { ...input, id: uid(), salonId }] });
  }
}

export const deleteStaff = (id: string) => set({ staff: state.staff.filter((m) => m.id !== id) });

// ---- Bookings --------------------------------------------------------------

export type BookingRequest = {
  salonId: string;
  serviceIds: string[];
  /** Undefined means "any available staff member". */
  staffId?: string;
  date: string;
  start: number;
};

export type BookingError = 'inactive' | 'slotTaken' | 'invalid';

/** Re-checks availability at the moment of booking so a slot is never sold twice. */
export function createBooking(req: BookingRequest): Booking | BookingError {
  const salon = state.salons.find((s) => s.id === req.salonId);
  if (!salon) return 'invalid';
  if (!isSalonActive(salon, todayStr(), state.platform.graceDays)) return 'inactive';
  const items = req.serviceIds
    .map((id) => state.services.find((s) => s.id === id && s.salonId === salon.id && s.active))
    .filter((s): s is Service => !!s)
    .map((s) => ({ serviceId: s.id, name: s.name, price: s.price, duration: s.duration }));
  if (!items.length || items.length !== req.serviceIds.length) return 'invalid';
  const duration = items.reduce((n, i) => n + i.duration, 0);
  const candidates = staffFor(state, salon.id, req.serviceIds).filter((m) => !req.staffId || m.id === req.staffId);
  const member = firstFreeStaff(state.bookings, candidates, req.date, req.start, duration);
  if (!member) return 'slotTaken';
  const subtotal = items.reduce((n, i) => n + i.price, 0);
  const offer = activeOffer(state.offers, salon.id, todayStr());
  const total = discounted(subtotal, offer);
  const booking: Booking = {
    id: uid(), salonId: salon.id, customerId: state.profile.id,
    customerName: state.profile.name, customerPhone: state.profile.phone,
    items, staffId: member.id, staffName: member.name, date: req.date, start: req.start, duration,
    total, discount: offer ? subtotal - total : undefined, offerTitle: offer?.title,
    status: 'pending', createdAt: new Date().toISOString(),
  };
  set({ bookings: [...state.bookings, booking] });
  return booking;
}

export function setBookingStatus(id: string, status: Booking['status'], cancelledBy?: Booking['cancelledBy']) {
  set({ bookings: state.bookings.map((b) => (b.id === id ? { ...b, status, cancelledBy } : b)) });
}

// ---- Favourites, reviews, offers, chat -------------------------------------

export function toggleFavorite(code: string) {
  const on = state.favorites.includes(code);
  set({ favorites: on ? state.favorites.filter((c) => c !== code) : [code, ...state.favorites] });
}

/** One review per completed booking. */
export function addReview(bookingId: string, rating: number, comment: string) {
  const b = state.bookings.find((x) => x.id === bookingId);
  if (!b || b.status !== 'completed' || state.reviews.some((r) => r.bookingId === bookingId)) return;
  const review: Review = {
    id: uid(), salonId: b.salonId, bookingId, customerName: b.customerName,
    rating: Math.min(5, Math.max(1, Math.round(rating))), comment: comment.trim(), createdAt: todayStr(),
  };
  set({ reviews: [review, ...state.reviews] });
}

export function saveOffer(salonId: string, id: string | undefined, input: Pick<Offer, 'title' | 'percent' | 'until' | 'active'>) {
  if (id) set({ offers: state.offers.map((o) => (o.id === id ? { ...o, ...input } : o)) });
  else set({ offers: [...state.offers, { ...input, id: uid(), salonId }] });
}

export const deleteOffer = (id: string) => set({ offers: state.offers.filter((o) => o.id !== id) });

export function sendMessage(salonId: string, customerId: string, customerName: string, from: Message['from'], text: string) {
  const clean = text.trim();
  if (!clean) return;
  const msg: Message = { id: uid(), salonId, customerId, customerName, from, text: clean, at: new Date().toISOString(), read: false };
  set({ messages: [...state.messages, msg] });
}

/** Marks the other side's messages in a conversation as read by `reader`. */
export function markRead(salonId: string, customerId: string, reader: Message['from']) {
  const unread = (m: Message) => m.salonId === salonId && m.customerId === customerId && m.from !== reader && !m.read;
  if (!state.messages.some(unread)) return;
  set({ messages: state.messages.map((m) => (unread(m) ? { ...m, read: true } : m)) });
}

export async function resetDemo() {
  await AsyncStorage.removeItem(KEY).catch(() => {});
  set(seed(state.lang));
}
