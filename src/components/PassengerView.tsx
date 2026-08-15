import React, { useState } from 'react';
import { 
  UserProfile, 
  LocationPoint, 
  ActiveRide, 
  PaymentMethod, 
  Language, 
  DriverNotification, 
  Theme 
} from '../types';
import { translations } from '../i18n/translations';
import { POPULAR_LOCATIONS } from '../data/mockDrivers';
import { 
  MapPin, 
  Navigation, 
  Search, 
  Bike, 
  QrCode, 
  Banknote, 
  Phone, 
  MessageSquare, 
  Star, 
  Clock, 
  Share2, 
  ShieldCheck, 
  Sparkles, 
  X, 
  CheckCircle2, 
  ChevronRight, 
  AlertTriangle, 
  Send,
  Heart,
  DollarSign,
  Receipt,
  SlidersHorizontal,
  Award,
  Zap,
  Tag,
  TrendingDown
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MotokarIcon, MotokarBrandBadge } from './MotokarIcon';

export type DriverSortFilter = 'rating' | 'distance' | 'fare';

interface PassengerViewProps {
  currentUser: UserProfile;
  pickup: LocationPoint;
  setPickup: (loc: LocationPoint) => void;
  dropoff: LocationPoint | null;
  setDropoff: (loc: LocationPoint | null) => void;
  drivers: UserProfile[];
  activeRide: ActiveRide | null;
  onRequestRide: (driver: UserProfile, paymentMethod: PaymentMethod, fare: number, distanceKm: number, durationMin: number) => void;
  onCancelRide: () => void;
  onOpenCall: (driverData: any) => void;
  onOpenQR: (driverData: any, fareAmount: number, tipAmount?: number) => void;
  onRateDriver: (rideId: string, rating: number, comment: string, tip: number) => void;
  language: Language;
  theme?: Theme;
}

export const PassengerView: React.FC<PassengerViewProps> = ({
  currentUser,
  pickup,
  setPickup,
  dropoff,
  setDropoff,
  drivers,
  activeRide,
  onRequestRide,
  onCancelRide,
  onOpenCall,
  onOpenQR,
  onRateDriver,
  language,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const t = translations[language];
  const [driverFilter, setDriverFilter] = useState<DriverSortFilter>('rating');
  const [selectedDriverId, setSelectedDriverId] = useState<string>(drivers[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qr');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'pickup' | 'dropoff'>('dropoff');

  // Rating & Tip modal state for completed ride
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');
  const [isRatingSubmitted, setIsRatingSubmitted] = useState<boolean>(false);
  const [tipOption, setTipOption] = useState<'0' | '1' | '2' | '3' | '5' | 'custom'>('0');
  const [customTip, setCustomTip] = useState<string>('');

  const currentTip = tipOption === 'custom' 
    ? Math.max(0, parseFloat(customTip) || 0) 
    : parseFloat(tipOption);

  // Driver distance to passenger pickup helper
  const getDriverDistanceKm = (d: UserProfile) => {
    const driverLat = d.currentLat ?? -12.046374;
    const driverLng = d.currentLng ?? -77.042793;
    const degToKm = 111;
    const dLat = (driverLat - pickup.lat) * degToKm;
    const dLng = (driverLng - pickup.lng) * degToKm * Math.cos(pickup.lat * (Math.PI / 180));
    const dist = Math.sqrt(dLat * dLat + dLng * dLng) * 1.25;
    return Math.max(0.18, parseFloat(dist.toFixed(2)));
  };

  const getDriverETA = (distKm: number) => {
    return Math.max(1, Math.round(distKm * 2.6));
  };

  // Calculate distance & fare between pickup and dropoff
  const calculateTripEstimate = () => {
    if (!dropoff) return { distanceKm: 2.2, durationMin: 6, fare: 5.50 };

    // Distance calculation approximation
    const degToKm = 111;
    const dLat = (dropoff.lat - pickup.lat) * degToKm;
    const dLng = (dropoff.lng - pickup.lng) * degToKm * Math.cos(pickup.lat * (Math.PI / 180));
    const dist = Math.max(0.8, Math.sqrt(dLat * dLat + dLng * dLng) * 1.35);

    const distanceKm = parseFloat(dist.toFixed(1));
    const durationMin = Math.max(3, Math.round(distanceKm * 3.2));

    const rates = selectedDriver?.rates || { baseFare: 3.50, perKm: 1.80, minFare: 4.00, currency: 'S/.' };
    const rawFare = rates.baseFare + distanceKm * rates.perKm;
    const fare = parseFloat(Math.max(rates.minFare, rawFare).toFixed(2));

    return { distanceKm, durationMin, fare };
  };

  const selectedDriver = drivers.find((d) => d.id === selectedDriverId) || drivers[0];

  const getDriverTripFare = (d: UserProfile, distKm: number) => {
    const rates = d.rates || { baseFare: 3.50, perKm: 1.80, minFare: 4.00, currency: 'S/.' };
    const raw = rates.baseFare + distKm * rates.perKm;
    return parseFloat(Math.max(rates.minFare, raw).toFixed(2));
  };

  const { distanceKm, durationMin, fare } = calculateTripEstimate();

  // Sorted drivers list according to active filter
  const sortedDrivers = [...drivers].sort((a, b) => {
    if (driverFilter === 'rating') {
      return (b.rating || 0) - (a.rating || 0);
    }
    if (driverFilter === 'distance') {
      return getDriverDistanceKm(a) - getDriverDistanceKm(b);
    }
    if (driverFilter === 'fare') {
      return getDriverTripFare(a, distanceKm) - getDriverTripFare(b, distanceKm);
    }
    return 0;
  });

  const handleSelectLocation = (loc: LocationPoint) => {
    if (pickerMode === 'pickup') {
      setPickup(loc);
    } else {
      setDropoff(loc);
    }
    setShowLocationPicker(false);
  };

  const handleUseGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPickup({
            id: 'gps-current',
            name: 'Mi Ubicación Actual (GPS)',
            address: `Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)}`,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => {
          // Fallback to default
          setPickup({
            id: 'loc-plaza',
            name: 'Plaza de Armas / Centro',
            address: 'Av. Principal con Jr. Comercio',
            lat: -12.046374,
            lng: -77.042793,
          });
        }
      );
    }
  };

  const handleOrder = () => {
    if (!dropoff) {
      setDropoff(POPULAR_LOCATIONS[1]); // Default to Mercado Mayorista if not picked
    }
    onRequestRide(selectedDriver, paymentMethod, fare, distanceKm, durationMin);
  };

  const handleShareTrip = () => {
    const text = `Estoy viajando en Mi Motocar con ${activeRide?.driverName} (Placa ${activeRide?.driverVehicle.plateNumber}). ¡Sigue mi ruta en tiempo real!`;
    if (navigator.share) {
      navigator.share({ title: 'Mi Motocar', text, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      alert('¡Enlace de seguimiento de viaje copiado al portapapeles!');
    }
  };

  const submitRating = () => {
    if (!activeRide) return;
    onRateDriver(activeRide.id, ratingStars, ratingComment, currentTip);
    setIsRatingSubmitted(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // ==========================================
  // CASE 1: ACTIVE RIDE IN PROGRESS OR COMPLETED
  // ==========================================
  if (activeRide) {
    const isArriving = activeRide.status === 'driver_assigned' || activeRide.status === 'driver_arriving';
    const isInTrip = activeRide.status === 'in_progress';
    const isCompleted = activeRide.status === 'completed';
    const finalTotal = activeRide.fare + currentTip;

    return (
      <div id="passenger-active-ride-panel" className={`p-4 sm:p-5 space-y-4 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
        {/* Status Header Banner */}
        <div className={`p-4 rounded-3xl border shadow-xl flex items-center justify-between ${
          isCompleted 
            ? isLight 
              ? 'bg-gradient-to-r from-emerald-100 to-blue-100 border-emerald-300 text-slate-900' 
              : 'bg-gradient-to-r from-emerald-950/80 to-blue-950/80 border-emerald-500/40 text-white'
            : isLight
              ? 'bg-gradient-to-r from-blue-100 via-white to-red-100 border-blue-200 text-slate-900'
              : 'bg-gradient-to-r from-blue-950/90 via-slate-900 to-red-950/80 border-blue-500/30 text-white'
        }`}>
          <div className="flex items-center gap-3">
            <MotokarBrandBadge size="sm" />
            <div>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                {isArriving && 'Conductor en Camino'}
                {isInTrip && 'Viaje en Progreso'}
                {isCompleted && '¡Viaje Finalizado!'}
              </span>
              <h3 className={`text-lg font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {isArriving && `Llega en aprox. ${activeRide.durationMin} min`}
                {isInTrip && `Hacia ${activeRide.dropoff.name}`}
                {isCompleted && '¡Gracias por viajar con Mi Motocar!'}
              </h3>
            </div>
          </div>

          <div className="text-right">
            <span className={`text-xs block ${isLight ? 'text-slate-600 font-semibold' : 'text-slate-400'}`}>
              {isCompleted && currentTip > 0 ? 'Total con Propina' : 'Total'}
            </span>
            <span className={`text-xl font-black font-display ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
              {activeRide.currency} {finalTotal.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Driver & Vehicle Profile Card */}
        <div className={`p-4 rounded-3xl shadow-xl space-y-4 border ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <img
                src={activeRide.driverAvatar}
                alt={activeRide.driverName}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-2xl object-cover border-2 border-blue-500 shadow-md"
              />
              <div>
                <h4 className={`text-base font-bold leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {activeRide.driverName}
                </h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md ${
                    isLight ? 'text-amber-800 bg-amber-100 border border-amber-300' : 'text-amber-400 bg-amber-400/10'
                  }`}>
                    <Star className={`w-3 h-3 ${isLight ? 'fill-amber-600 text-amber-600' : 'fill-amber-400'}`} />
                    <span>{activeRide.driverRating}</span>
                  </div>
                  <span className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>• Chofer Verificado</span>
                </div>
              </div>
            </div>

            {/* Vehicle Plate Badge */}
            <div className="text-right">
              <span className={`px-3 py-1 rounded-xl text-xs font-black tracking-wider block shadow-sm border ${
                isLight 
                  ? 'bg-amber-100 text-amber-900 border-amber-400' 
                  : 'bg-amber-400/20 text-amber-300 border-amber-400/40'
              }`}>
                {activeRide.driverVehicle.plateNumber}
              </span>
              <span className={`text-[10px] mt-1 block ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {activeRide.driverVehicle.model}
              </span>
            </div>
          </div>

          {/* 1-Tap Quick Action Buttons */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {/* 1-Tap Call */}
            <button
              id="btn-passenger-call-driver"
              onClick={() => onOpenCall({
                name: activeRide.driverName,
                phone: activeRide.driverPhone,
                avatar: activeRide.driverAvatar,
                rating: activeRide.driverRating,
                vehicle: activeRide.driverVehicle,
              })}
              className="py-3 px-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white rounded-2xl font-bold text-xs flex flex-col items-center gap-1 shadow-lg shadow-blue-600/20 transition-all active:scale-95 cursor-pointer"
            >
              <Phone className="w-4 h-4" />
              <span>Llamar Chofer</span>
            </button>

            {/* 1-Tap WhatsApp */}
            <a
              id="btn-passenger-whatsapp-driver"
              href={`https://wa.me/${activeRide.driverPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hola ${activeRide.driverName}, soy tu pasajero de Mi Motocar. Te espero en ${activeRide.pickup.name}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-xs flex flex-col items-center gap-1 shadow-lg shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            {/* 1-Tap View QR or Payment */}
            <button
              id="btn-passenger-view-qr"
              onClick={() => onOpenQR(
                drivers.find(d => d.id === activeRide.driverId) || drivers[0],
                activeRide.fare,
                currentTip
              )}
              className="py-3 px-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-2xl font-bold text-xs flex flex-col items-center gap-1 shadow-lg shadow-red-600/20 transition-all active:scale-95 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Ver QR Chofer</span>
            </button>
          </div>

          {/* Trip Route Details */}
          <div className={`p-3 rounded-2xl border space-y-2 text-xs ${
            isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950/60 border-slate-800 text-slate-300'
          }`}>
            <div className="flex items-start gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1 shrink-0"></span>
              <div>
                <span className={`text-[10px] block font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Punto de Recojo</span>
                <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>{activeRide.pickup.name}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 mt-1 shrink-0"></span>
              <div>
                <span className={`text-[10px] block font-semibold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Destino</span>
                <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>{activeRide.dropoff.name}</span>
              </div>
            </div>
          </div>

          {/* Share trip & Safety */}
          <div className="flex items-center justify-between pt-1">
            <button
              id="btn-share-trip"
              onClick={handleShareTrip}
              className={`text-xs flex items-center gap-1.5 font-semibold transition-colors ${
                isLight ? 'text-blue-700 hover:text-blue-900' : 'text-blue-400 hover:text-blue-300'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Compartir mi viaje (Ruta Segura)</span>
            </button>

            {!isCompleted && (
              <button
                id="btn-cancel-active-ride"
                onClick={onCancelRide}
                className={`text-xs transition-colors font-semibold ${
                  isLight ? 'text-red-700 hover:text-red-900' : 'text-red-400 hover:text-red-300'
                }`}
              >
                Cancelar carrera
              </button>
            )}
          </div>
        </div>

        {/* TRIP COMPLETED: TIP SELECTOR, SUMMARY, AND RATING CARD */}
        {isCompleted && (
          <div className={`p-5 rounded-3xl shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 border ${
            isLight ? 'bg-white border-emerald-300 shadow-slate-300' : 'bg-gradient-to-b from-slate-900 to-slate-950 border-emerald-500/40'
          }`}>
            {/* Header Icon */}
            <div className="text-center space-y-2">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
                isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div>
                <h3 className={`text-xl font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  ¡Has llegado a tu destino!
                </h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Revisa el resumen final, añade una propina si deseas y califica a {activeRide.driverName}
                </p>
              </div>
            </div>

            {/* 1. TIP SELECTOR SECTION */}
            <div className={`p-4 rounded-2xl border space-y-3 ${
              isLight ? 'bg-amber-50/70 border-amber-200' : 'bg-amber-950/20 border-amber-500/30'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${isLight ? 'bg-amber-100 text-amber-800' : 'bg-amber-500/20 text-amber-400'}`}>
                    <Heart className="w-4 h-4 fill-amber-500 text-amber-500" />
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      Añadir propina para {activeRide.driverName}
                    </h4>
                    <span className={`text-[10px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      100% de la propina va directo a tu mototaxista
                    </span>
                  </div>
                </div>

                {currentTip > 0 && (
                  <span className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                    isLight 
                      ? 'bg-amber-100 text-amber-900 border-amber-300' 
                      : 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                  }`}>
                    +{activeRide.currency} {currentTip.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Quick tip pill buttons */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                <button
                  id="btn-tip-0"
                  type="button"
                  onClick={() => {
                    setTipOption('0');
                    setCustomTip('');
                  }}
                  className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                    tipOption === '0'
                      ? isLight 
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm' 
                        : 'bg-white text-slate-900 border-white shadow-sm'
                      : isLight 
                        ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100' 
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  Sin propina
                </button>

                {['1', '2', '3', '5'].map((val) => (
                  <button
                    key={val}
                    id={`btn-tip-${val}`}
                    type="button"
                    onClick={() => {
                      setTipOption(val as any);
                      setCustomTip('');
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                      tipOption === val
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-500 shadow-md shadow-amber-500/20 scale-[1.03]'
                        : isLight 
                          ? 'bg-white text-slate-800 border-slate-200 hover:border-amber-400 hover:bg-amber-50/50' 
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-amber-500/50 hover:bg-slate-800'
                    }`}
                  >
                    +{activeRide.currency} {val}.00
                  </button>
                ))}

                <button
                  id="btn-tip-custom"
                  type="button"
                  onClick={() => setTipOption('custom')}
                  className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                    tipOption === 'custom'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-500 shadow-md shadow-amber-500/20 scale-[1.03]'
                      : isLight 
                        ? 'bg-white text-slate-800 border-slate-200 hover:border-amber-400' 
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-amber-500/50'
                  }`}
                >
                  Otro
                </button>
              </div>

              {/* Custom tip input field */}
              {tipOption === 'custom' && (
                <div className="flex items-center gap-2 pt-1 animate-in fade-in duration-150">
                  <div className="relative flex-1">
                    <span className={`absolute left-3 top-2.5 text-xs font-bold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      {activeRide.currency}
                    </span>
                    <input
                      id="input-custom-tip"
                      type="number"
                      min="0"
                      step="0.50"
                      value={customTip}
                      onChange={(e) => setCustomTip(e.target.value)}
                      placeholder="Monto personalizado (ej. 4.50)"
                      autoFocus
                      className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs font-bold focus:outline-none border ${
                        isLight 
                          ? 'bg-white border-amber-300 text-slate-900 focus:border-amber-500 ring-1 ring-amber-300' 
                          : 'bg-slate-900 border-amber-500/40 text-white focus:border-amber-400 ring-1 ring-amber-500/30'
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* Thank you feedback note */}
              {currentTip > 0 && (
                <p className={`text-[11px] font-medium flex items-center gap-1.5 pt-1 ${
                  isLight ? 'text-amber-800' : 'text-amber-300'
                }`}>
                  <span>❤️</span>
                  <span>¡Muchas gracias! Tu propina de {activeRide.currency} {currentTip.toFixed(2)} es un gran apoyo para {activeRide.driverName}.</span>
                </p>
              )}
            </div>

            {/* 2. FINAL RIDE SUMMARY (ITEMIZED BREAKDOWN) */}
            <div className={`p-4 rounded-2xl border space-y-2.5 text-xs text-left ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
            }`}>
              <div className="flex items-center gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
                <Receipt className={`w-4 h-4 ${isLight ? 'text-slate-700' : 'text-slate-300'}`} />
                <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Resumen Final de la Carrera
                </span>
              </div>

              {/* Base Fare */}
              <div className="flex items-center justify-between">
                <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                  Tarifa del viaje ({activeRide.distanceKm} km • {activeRide.durationMin} min):
                </span>
                <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {activeRide.currency} {activeRide.fare.toFixed(2)}
                </span>
              </div>

              {/* Tip item */}
              <div className="flex items-center justify-between">
                <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                  Propina voluntaria para el chofer:
                </span>
                <span className={`font-semibold ${currentTip > 0 ? 'text-amber-500 font-bold' : isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {currentTip > 0 ? `+ ${activeRide.currency} ${currentTip.toFixed(2)}` : `${activeRide.currency} 0.00`}
                </span>
              </div>

              {/* Total Row */}
              <div className={`pt-2 border-t flex items-center justify-between ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}>
                <div>
                  <span className={`text-sm font-black block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Monto Total a Pagar
                  </span>
                  <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    Método: {activeRide.paymentMethod === 'qr' ? '📱 QR Yape/Plin Directo' : '💵 Pago en Efectivo'}
                  </span>
                </div>
                <span className={`text-xl font-black font-display ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                  {activeRide.currency} {finalTotal.toFixed(2)}
                </span>
              </div>

              {/* Quick QR button if paying via QR */}
              {activeRide.paymentMethod === 'qr' && (
                <button
                  id="btn-pay-summary-qr"
                  type="button"
                  onClick={() => onOpenQR(
                    drivers.find(d => d.id === activeRide.driverId) || drivers[0],
                    activeRide.fare,
                    currentTip
                  )}
                  className="w-full mt-2 py-2 px-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition-all cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Ver Código QR para transferir {activeRide.currency} {finalTotal.toFixed(2)}</span>
                </button>
              )}
            </div>

            {/* 3. STAR RATING & COMMENTS */}
            <div className="space-y-3 pt-1">
              <div className="text-center">
                <span className={`text-xs font-bold block ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                  Califica el servicio y atención
                </span>
              </div>

              {/* Star selector */}
              <div className="flex items-center justify-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingStars(star)}
                    className="p-1 text-2xl transition-transform hover:scale-125 active:scale-95 cursor-pointer"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= ratingStars
                          ? 'fill-amber-400 text-amber-400'
                          : isLight ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Optional Comment */}
              <textarea
                rows={2}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Deja un comentario sobre la mototaxi (limpieza, música, puntualidad)..."
                className={`w-full px-3.5 py-2 rounded-xl text-xs focus:outline-none border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-emerald-600' 
                    : 'bg-slate-950/80 border-slate-700 text-white focus:border-emerald-500'
                }`}
              />
            </div>

            {/* Submit Final Button */}
            <button
              id="btn-submit-rating"
              type="button"
              onClick={submitRating}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white font-black rounded-2xl shadow-xl shadow-emerald-600/20 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Confirmar Pago y Finalizar ({activeRide.currency} {finalTotal.toFixed(2)})</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // CASE 2: REGULAR BOOKING SCREEN (UBER-LIKE)
  // ==========================================
  return (
    <div id="passenger-booking-screen" className={`p-4 sm:p-5 space-y-4 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
      {/* Pickup & Destination Inputs */}
      <div className={`p-4 rounded-3xl shadow-xl space-y-3 border ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
      }`}>
        {/* Pickup point */}
        <div className={`flex items-center gap-3 p-3 rounded-2xl border ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800/80'
        }`}>
          <div className="w-3 h-3 rounded-full bg-blue-600 shadow-sm shadow-blue-500/50 shrink-0"></div>
          <div className="flex-1 min-w-0">
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${
              isLight ? 'text-blue-700' : 'text-blue-400'
            }`}>
              Punto de Recojo
            </span>
            <input
              type="text"
              readOnly
              value={pickup.name}
              onClick={() => {
                setPickerMode('pickup');
                setShowLocationPicker(true);
              }}
              className={`w-full bg-transparent text-sm font-semibold focus:outline-none cursor-pointer truncate ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            />
          </div>
          <button
            id="btn-use-gps"
            onClick={handleUseGPS}
            title="Usar GPS actual"
            className={`p-2 rounded-xl transition-colors ${
              isLight 
                ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                : 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30'
            }`}
          >
            <Navigation className="w-4 h-4" />
          </button>
        </div>

        {/* Destination point */}
        <div className={`flex items-center gap-3 p-3 rounded-2xl border ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800/80'
        }`}>
          <div className="w-3 h-3 rounded-full bg-red-600 shadow-sm shadow-red-500/50 shrink-0"></div>
          <div className="flex-1 min-w-0">
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${
              isLight ? 'text-red-700' : 'text-red-400'
            }`}>
              ¿A dónde vas? (Destino)
            </span>
            <input
              type="text"
              readOnly
              value={dropoff ? dropoff.name : 'Toca para elegir destino...'}
              onClick={() => {
                setPickerMode('dropoff');
                setShowLocationPicker(true);
              }}
              placeholder="Toca para elegir destino..."
              className={`w-full bg-transparent text-sm font-semibold focus:outline-none cursor-pointer truncate ${
                isLight ? 'text-slate-900 placeholder:text-slate-400' : 'text-white placeholder:text-slate-500'
              }`}
            />
          </div>
          <button
            id="btn-open-search"
            onClick={() => {
              setPickerMode('dropoff');
              setShowLocationPicker(true);
            }}
            className={`p-2 rounded-xl transition-colors ${
              isLight 
                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                : 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Popular Destination Chips */}
        <div className="pt-1">
          <span className={`text-[11px] font-medium mb-1.5 block ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Destinos frecuentes en la ciudad:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {POPULAR_LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                onClick={() => setDropoff(loc)}
                className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap font-medium transition-all border shrink-0 ${
                  dropoff?.id === loc.id
                    ? isLight
                      ? 'bg-red-100 border-red-500 text-red-900 font-bold'
                      : 'bg-red-600/20 border-red-500 text-red-300 font-bold'
                    : isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                      : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                📍 {loc.name.split('/')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Available Motocars & Drivers list */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className={`w-3.5 h-3.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`} />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              Elegir Conductor ({drivers.length})
            </h3>
          </div>
          <span className={`text-[11px] font-medium flex items-center gap-1 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            En línea ahora
          </span>
        </div>

        {/* Filter Pills / Tabs */}
        <div className={`p-1 rounded-2xl border flex items-center gap-1 ${
          isLight ? 'bg-slate-100/90 border-slate-200 shadow-inner' : 'bg-slate-950/80 border-slate-800 shadow-inner'
        }`}>
          {/* 1. Mejor Calificación */}
          <button
            id="filter-driver-rating"
            type="button"
            onClick={() => {
              setDriverFilter('rating');
              const top = [...drivers].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
              if (top) setSelectedDriverId(top.id);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              driverFilter === 'rating'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/30'
                : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${driverFilter === 'rating' ? 'fill-current text-white' : 'text-amber-500 fill-amber-500/20'}`} />
            <span className="truncate">Mejor Calificación</span>
          </button>

          {/* 2. Más Cercano */}
          <button
            id="filter-driver-distance"
            type="button"
            onClick={() => {
              setDriverFilter('distance');
              const top = [...drivers].sort((a, b) => getDriverDistanceKm(a) - getDriverDistanceKm(b))[0];
              if (top) setSelectedDriverId(top.id);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              driverFilter === 'distance'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30'
                : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Navigation className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="truncate">Más Cercano</span>
          </button>

          {/* 3. Tarifa más baja */}
          <button
            id="filter-driver-fare"
            type="button"
            onClick={() => {
              setDriverFilter('fare');
              const top = [...drivers].sort((a, b) => getDriverTripFare(a, distanceKm) - getDriverTripFare(b, distanceKm))[0];
              if (top) setSelectedDriverId(top.id);
            }}
            className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              driverFilter === 'fare'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/30'
                : isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">Tarifa más baja</span>
          </button>
        </div>

        {/* Filter explanation indicator */}
        <div className="flex items-center justify-between px-1 text-[10px]">
          <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
            {driverFilter === 'rating' && '⭐ Ordenado por calificación de pasajeros y reputación'}
            {driverFilter === 'distance' && '📍 Ordenado por cercanía a tu punto de recojo'}
            {driverFilter === 'fare' && '💰 Ordenado por menor costo estimado para tu ruta'}
          </span>
          <span className="font-semibold text-blue-500">
            {sortedDrivers.length} disponibles
          </span>
        </div>

        <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
          {sortedDrivers.map((driver, index) => {
            const isSelected = driver.id === selectedDriverId;
            const distToPickup = getDriverDistanceKm(driver);
            const driverEta = getDriverETA(distToPickup);
            const calculatedFare = getDriverTripFare(driver, distanceKm);
            const currency = driver.rates?.currency || 'S/.';
            const isTopRanked = index === 0;

            return (
              <div
                key={driver.id}
                onClick={() => setSelectedDriverId(driver.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? isLight
                      ? 'bg-blue-50/90 border-blue-500 shadow-md shadow-blue-500/10 ring-2 ring-blue-500'
                      : 'bg-gradient-to-r from-blue-950/90 to-slate-900 border-blue-500/80 shadow-lg shadow-blue-900/30 ring-2 ring-blue-500/50'
                    : isLight
                      ? 'bg-white border-slate-200 hover:bg-slate-50'
                      : 'bg-slate-900/70 border-slate-800/80 hover:bg-slate-800/60'
                }`}
              >
                {/* Top Badge highlight for active filter */}
                {isTopRanked && (
                  <div className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm border animate-in fade-in duration-300">
                    {driverFilter === 'rating' && (
                      <span className="bg-amber-500 text-slate-950 border-amber-400">
                        ⭐ Mejor Calificado
                      </span>
                    )}
                    {driverFilter === 'distance' && (
                      <span className="bg-blue-600 text-white border-blue-400">
                        ⚡ El Más Cercano ({distToPickup < 1 ? Math.round(distToPickup * 1000) + 'm' : distToPickup.toFixed(1) + 'km'})
                      </span>
                    )}
                    {driverFilter === 'fare' && (
                      <span className="bg-emerald-600 text-white border-emerald-400">
                        🏷️ Tarifa más Baja ({currency} {calculatedFare.toFixed(2)})
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  {/* Driver info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={driver.avatar}
                        alt={driver.name}
                        referrerPolicy="no-referrer"
                        className={`w-12 h-12 rounded-2xl object-cover border ${
                          isSelected 
                            ? 'border-blue-500 shadow-md' 
                            : isLight ? 'border-slate-300' : 'border-slate-700'
                        }`}
                      />
                      <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-amber-400 text-slate-950 text-[9px] font-black rounded-md flex items-center gap-0.5 shadow-sm">
                        ★ {driver.rating}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className={`text-sm font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          {driver.name}
                        </h4>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>
                        )}
                      </div>
                      <p className={`text-[11px] truncate ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        {driver.vehicle?.model} • <span className={`font-semibold ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>{driver.vehicle?.plateNumber}</span>
                      </p>
                      
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-[10px] font-semibold flex items-center gap-1 ${
                          driverFilter === 'distance'
                            ? 'text-blue-500 font-bold'
                            : isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}>
                          <Navigation className="w-3 h-3" />
                          A {distToPickup < 1 ? Math.round(distToPickup * 1000) + ' m' : distToPickup.toFixed(1) + ' km'} (llega en {driverEta} min)
                        </span>
                        {driver.vehicle?.hasMusic && (
                          <span className={`hidden sm:inline-block text-[10px] font-medium ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                            🎵 Música
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Price & ETA */}
                  <div className="text-right shrink-0">
                    <span className={`text-base font-black font-display block ${
                      driverFilter === 'fare' && isTopRanked
                        ? isLight ? 'text-emerald-700' : 'text-emerald-400'
                        : isLight ? 'text-slate-900' : 'text-white'
                    }`}>
                      {currency} {calculatedFare.toFixed(2)}
                    </span>
                    <span className={`text-[10px] font-medium block ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                      Llega en {driverEta} min
                    </span>
                    <span className={`text-[9px] block ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                      {driver.totalTrips} viajes
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Method Selector (QR vs Cash) */}
      <div className={`p-3.5 rounded-2xl space-y-2 border ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
      }`}>
        <span className={`text-xs font-bold uppercase tracking-wider block ${
          isLight ? 'text-slate-600' : 'text-slate-400'
        }`}>
          Forma de Pago
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {/* QR Option */}
          <button
            id="btn-pay-method-qr"
            onClick={() => setPaymentMethod('qr')}
            className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all ${
              paymentMethod === 'qr'
                ? isLight
                  ? 'bg-blue-50 border-blue-600 text-blue-950 font-bold shadow-sm'
                  : 'bg-blue-600/20 border-blue-500 text-white font-bold shadow-md'
                : isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1.5 rounded-lg ${isLight ? 'bg-blue-100 text-blue-700' : 'bg-blue-500/20 text-blue-400'}`}>
              <QrCode className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="text-xs font-semibold block">QR Yape / Plin</span>
              <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Escanear y pagar</span>
            </div>
          </button>

          {/* Cash Option */}
          <button
            id="btn-pay-method-cash"
            onClick={() => setPaymentMethod('cash')}
            className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all ${
              paymentMethod === 'cash'
                ? isLight
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold shadow-sm'
                  : 'bg-emerald-600/20 border-emerald-500 text-white font-bold shadow-md'
                : isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1.5 rounded-lg ${isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/20 text-emerald-400'}`}>
              <Banknote className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="text-xs font-semibold block">Efectivo Directo</span>
              <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Pago personal</span>
            </div>
          </button>
        </div>
      </div>

      {/* 1-Tap Order Button */}
      <button
        id="btn-order-motocar-action"
        onClick={handleOrder}
        className="w-full py-4 bg-gradient-to-r from-blue-600 via-blue-700 to-red-600 hover:from-blue-500 hover:to-red-500 text-white font-black font-display text-base rounded-2xl shadow-xl shadow-red-600/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-between px-5 sm:px-6 min-h-[52px]"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-black/40 border border-white/20 flex items-center justify-center shrink-0">
            <MotokarIcon className="w-5 h-5 text-white" color="#FFFFFF" />
          </div>
          <span className="text-sm sm:text-base font-extrabold tracking-wide">Pedir Mi Motocar</span>
        </div>
        <div className="flex items-center gap-2 text-right">
          <span className="text-base sm:text-lg font-mono font-bold">
            {selectedDriver?.rates?.currency || 'S/.'} {fare.toFixed(2)}
          </span>
          <ChevronRight className="w-5 h-5 shrink-0" />
        </div>
      </button>

      {/* Location Picker Modal */}
      {showLocationPicker && (
        <div 
          id="location-picker-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overscroll-contain animate-in fade-in duration-200"
        >
          <div 
            id="location-picker-card"
            className={`w-full max-w-md rounded-3xl p-5 shadow-2xl space-y-4 max-h-[85dvh] flex flex-col border overscroll-contain ${
              isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-800 text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Seleccionar {pickerMode === 'pickup' ? 'Punto de Recojo' : 'Destino'}
              </h3>
              <button
                onClick={() => setShowLocationPicker(false)}
                className={`p-2 rounded-full min-w-[36px] min-h-[36px] flex items-center justify-center ${isLight ? 'text-slate-500 hover:text-slate-900 bg-slate-100' : 'text-slate-400 hover:text-white bg-slate-800'}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className={`w-4 h-4 absolute left-3 top-3.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar calle, avenida o lugar..."
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-base sm:text-xs focus:outline-none border ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                    : 'bg-slate-950 border-slate-700 text-white focus:border-blue-500'
                }`}
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 overscroll-contain pr-0.5">
              {POPULAR_LOCATIONS.filter((l) =>
                l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                l.address.toLowerCase().includes(searchQuery.toLowerCase())
              ).map((loc) => (
                <div
                  key={loc.id}
                  onClick={() => handleSelectLocation(loc)}
                  className={`p-3 rounded-xl border cursor-pointer flex items-center gap-3 transition-colors ${
                    isLight
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      : 'bg-slate-950/60 hover:bg-slate-800 border-slate-800/80'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                  <div className="min-w-0">
                    <h4 className={`text-xs font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>{loc.name}</h4>
                    <p className={`text-[11px] truncate ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{loc.address}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
