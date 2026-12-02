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
  total: number;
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
};

export type AppState = {
  ready: boolean;
  lang: Lang;
  salons: Salon[];
  services: Service[];
  staff: Staff[];
  bookings: Booking[];
  payments: Payment[];
  platform: { monthlyFee: number; currency: string; adminPin: string };
  session: { role: Role; salonId?: string };
  profile: { id: string; name: string; phone: string };
  recentCodes: string[];
};
