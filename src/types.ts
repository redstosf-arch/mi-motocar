export type UserRole = 'passenger' | 'driver';

export type Theme = 'dark' | 'light';

export type Language = 'es' | 'en' | 'pt' | 'qu';

export interface SocialLinks {
  whatsapp?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
}

export interface VehicleDetails {
  model: string; // e.g. Honda Bajaj Torito 205
  year: number;
  plateNumber: string; // e.g. 7482-6B
  color: string; // e.g. Azul con detalles Rojos
  capacity: number; // e.g. 3 pasajeros
  vehiclePhoto: string; // Photo of the mototaxi
  hasMusic: boolean;
  hasCurtains: boolean; // para lluvia / sol
}

export interface PaymentQRInfo {
  enabled: boolean;
  bankName: string; // e.g. Yape / Plin / BCP / Mercado Pago
  yapePlinPhone: string;
  accountHolder: string;
  accountNumber?: string;
  qrImageUrl: string;
  instructions?: string;
}

export interface DriverRates {
  baseFare: number; // e.g. S/. 3.00
  perKm: number; // e.g. S/. 1.50
  minFare: number; // e.g. S/. 4.00
  nightSurcharge: number; // e.g. S/. 2.00
  rainSurcharge: number; // e.g. S/. 2.50
  currency: string; // 'S/.' | '$' | 'R$'
}

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  email: string;
  avatar: string;
  bio?: string;
  rating: number;
  totalTrips: number;
  memberSince: string;
  socialLinks: SocialLinks;
  // Driver specific
  vehicle?: VehicleDetails;
  paymentQR?: PaymentQRInfo;
  rates?: DriverRates;
  isOnline?: boolean;
  autoOfflineEnabled?: boolean;
  currentLat?: number;
  currentLng?: number;
}

export interface LocationPoint {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  category?: 'popular' | 'station' | 'market' | 'hospital' | 'school' | 'home' | 'work';
}

export type PaymentMethod = 'qr' | 'cash';

export type RideStatus = 
  | 'idle' 
  | 'searching' 
  | 'driver_assigned' 
  | 'driver_arriving' 
  | 'in_progress' 
  | 'completed' 
  | 'cancelled';

export interface ActiveRide {
  id: string;
  passengerId: string;
  passengerName: string;
  passengerPhone: string;
  passengerAvatar: string;
  passengerRating: number;
  driverId: string;
  driverName: string;
  driverPhone: string;
  driverAvatar: string;
  driverRating: number;
  driverVehicle: VehicleDetails;
  driverPaymentQR?: PaymentQRInfo;
  pickup: LocationPoint;
  dropoff: LocationPoint;
  distanceKm: number;
  durationMin: number;
  fare: number;
  tip?: number;
  totalWithTip?: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: RideStatus;
  requestedAt: number;
  acceptedAt?: number;
  completedAt?: number;
  driverLat: number;
  driverLng: number;
  notes?: string;
  ratingGiven?: number;
  reviewComment?: string;
}

export interface DriverNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'ride_request' | 'payment_received' | 'rating' | 'system';
  read: boolean;
  rideData?: Partial<ActiveRide>;
}
