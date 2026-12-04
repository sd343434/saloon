export type Lang = 'ar' | 'en';
export type SalonType = 'men' | 'women';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type Role = 'customer' | 'owner' | 'admin';

/** Minutes from midnight. Index 0 = Sunday. */
export type DayHours = { open: boolean; from: number; to: number };

export type Salon = {
  id: string;
  /** Short public code used in the salon link and QR. */
  code: string;
  name: string;
  type: SalonType;
  description: string;
  address: string;
  phone: string;
  /** Optional link to the salon's exact spot on a maps app. */
  mapUrl?: string;
  currency: string;
  ownerPhone: string;
  ownerPin: string;
  hours: DayHours[];
  /** Customers can cancel until this many hours before the appointment. */
  cancelHours: number;
  slotStep: number;
  suspended: boolean;
  /** Subscription is valid through this date (YYYY-MM-DD). */
  paidUntil: string;
  /** Still on the free trial: no payment has been recorded yet. */
  trial?: boolean;
  /** The owner says they have paid and is waiting for the admin to confirm. */
  renewRequest?: { date: string; months: number };
  /** Header colour of the public salon page. */
  color?: string;
  createdAt: string;
};

export type Service = {
  id: string;
  salonId: string;
  name: string;
  price: number;
  duration: number;
  active: boolean;
};

export type Staff = {
  id: string;
  salonId: string;
  name: string;
  serviceIds: string[];
  active: boolean;
};

export type BookingItem = { serviceId: string; name: string; price: number; duration: number };

export type Booking = {
  id: string;
  salonId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: BookingItem[];
  staffId: string;
  staffName: string;
  date: string;
  start: number;
  duration: number;
  /** Final price, after any offer discount. */
  total: number;
  discount?: number;
  offerTitle?: string;
  status: BookingStatus;
  cancelledBy?: 'customer' | 'salon';
  createdAt: string;
};

export type Payment = {
  id: string;
  salonId: string;
  amount: number;
  currency: string;
  date: string;
  paidUntil: string;
  months?: number;
};

export type Review = {
  id: string;
  salonId: string;
  bookingId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

/** A percentage discount on every service of a salon, valid through `until`. */
export type Offer = {
  id: string;
  salonId: string;
  title: string;
  percent: number;
  until: string;
  active: boolean;
};

export type Message = {
  id: string;
  salonId: string;
  customerId: string;
  customerName: string;
  from: 'customer' | 'salon';
  text: string;
  at: string;
  read: boolean;
};

export type AppState = {
  ready: boolean;
  lang: Lang;
  salons: Salon[];
  services: Service[];
  staff: Staff[];
  bookings: Booking[];
  payments: Payment[];
  reviews: Review[];
  offers: Offer[];
  messages: Message[];
  /** Salon codes the customer marked as favourite. */
  favorites: string[];
  platform: {
    monthlyFee: number;
    currency: string;
    adminPin: string;
    /** Days a salon keeps taking bookings after its paid period ends. */
    graceDays: number;
    /** Free days given to a newly added salon. */
    trialDays: number;
    /** WhatsApp number owners contact to renew. */
    supportPhone: string;
    /** Payment instructions shown to owners. */
    payInfo: string;
  };
  session: { role: Role; salonId?: string };
  profile: { id: string; name: string; phone: string };
  recentCodes: string[];
};
