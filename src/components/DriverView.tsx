import React, { useState, useEffect, useRef } from 'react';
import { 
  UserProfile, 
  ActiveRide, 
  DriverNotification, 
  Language,
  DriverRates,
  PaymentQRInfo,
  Theme
} from '../types';
import { translations } from '../i18n/translations';
import { 
  Bike, 
  Power, 
  Sliders, 
  QrCode, 
  Banknote, 
  Phone, 
  MessageSquare, 
  Star, 
  TrendingUp, 
  MapPin, 
  Check, 
  X, 
  Navigation, 
  Sparkles,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Send,
  BatteryCharging,
  Battery,
  Zap,
  Timer,
  Clock,
  RefreshCw,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DriverViewProps {
  driver: UserProfile;
  activeRide: ActiveRide | null;
  onAcceptRide: () => void;
  onRejectRide: () => void;
  onArrivedAtPickup: () => void;
  onStartTrip: () => void;
  onCompleteTrip: () => void;
  onOpenTariffs: () => void;
  onOpenQR: () => void;
  onOpenCall: (targetUser: any) => void;
  onToggleOnline: (isOnline: boolean) => void;
  onToggleAutoOffline?: (enabled: boolean) => void;
  onAutoOfflineTriggered?: () => void;
  language: Language;
  theme?: Theme;
}

const INACTIVITY_TIMEOUT_SECONDS = 15 * 60; // 15 minutes

export const DriverView: React.FC<DriverViewProps> = ({
  driver,
  activeRide,
  onAcceptRide,
  onRejectRide,
  onArrivedAtPickup,
  onStartTrip,
  onCompleteTrip,
  onOpenTariffs,
  onOpenQR,
  onOpenCall,
  onToggleOnline,
  onToggleAutoOffline,
  onAutoOfflineTriggered,
  language,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const t = translations[language];
  const isOnline = driver.isOnline !== false;
  const rates = driver.rates || { baseFare: 3.50, perKm: 1.80, minFare: 4.00, currency: 'S/.' };

  // Simulated daily earnings
  const [dailyTotal, setDailyTotal] = useState<number>(78.50);
  const [tripsCount, setTripsCount] = useState<number>(12);

  // Auto-offline 15m inactivity timer state
  const [autoOfflineEnabled, setAutoOfflineEnabled] = useState<boolean>(
    driver.autoOfflineEnabled !== undefined ? driver.autoOfflineEnabled : true
  );
  const [secondsRemaining, setSecondsRemaining] = useState<number>(INACTIVITY_TIMEOUT_SECONDS);
  const [showAutoOfflineAlert, setShowAutoOfflineAlert] = useState<boolean>(false);
  const [lastActiveTime, setLastActiveTime] = useState<Date>(new Date());

  // Inactivity tracking effect
  useEffect(() => {
    // Only count down if online, auto-offline is enabled, and no active ride is running
    if (!isOnline || !autoOfflineEnabled || activeRide) {
      setSecondsRemaining(INACTIVITY_TIMEOUT_SECONDS);
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Trigger automatic disconnect
          onToggleOnline(false);
          setShowAutoOfflineAlert(true);
          if (onAutoOfflineTriggered) {
            onAutoOfflineTriggered();
          }
          return INACTIVITY_TIMEOUT_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    const handleUserInteraction = () => {
      setSecondsRemaining(INACTIVITY_TIMEOUT_SECONDS);
      setLastActiveTime(new Date());
    };

    window.addEventListener('pointerdown', handleUserInteraction);
    window.addEventListener('touchstart', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);

    return () => {
      clearInterval(interval);
      window.removeEventListener('pointerdown', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
    };
  }, [isOnline, autoOfflineEnabled, activeRide, onToggleOnline, onAutoOfflineTriggered]);

  const handleToggleAutoOfflineSetting = (val: boolean) => {
    setAutoOfflineEnabled(val);
    if (onToggleAutoOffline) {
      onToggleAutoOffline(val);
    }
  };

  // Immediate simulation of 15m inactivity for testing
  const simulateAutoOffline = () => {
    onToggleOnline(false);
    setShowAutoOfflineAlert(true);
    if (onAutoOfflineTriggered) {
      onAutoOfflineTriggered();
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  const handleFinishAndCollect = () => {
    setDailyTotal((prev) => prev + (activeRide?.fare || 0));
    setTripsCount((prev) => prev + 1);
    onCompleteTrip();
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.5 }
    });
  };

  // ==========================================
  // CASE 1: ACTIVE RIDE BEING SERVICED BY DRIVER
  // ==========================================
  if (activeRide) {
    const isPending = activeRide.status === 'searching' || activeRide.status === 'driver_assigned';
    const isArriving = activeRide.status === 'driver_arriving';
    const isInProgress = activeRide.status === 'in_progress';
    const isCompleted = activeRide.status === 'completed';

    return (
      <div id="driver-active-trip-panel" className={`p-4 sm:p-5 space-y-4 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
        {/* INCOMING RIDE REQUEST POPUP / ALERT */}
        {isPending && (
          <div className={`p-5 border-2 rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200 space-y-4 ${
            isLight 
              ? 'bg-gradient-to-br from-red-50 via-white to-blue-50 border-red-500 shadow-red-500/20 text-slate-900' 
              : 'bg-gradient-to-br from-red-950 via-slate-900 to-blue-950 border-red-500 shadow-red-600/30 text-white'
          }`}>
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-red-600 text-white text-xs font-black uppercase tracking-wider rounded-full flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                ¡Nueva Carrera!
              </span>
              <span className={`text-2xl font-black font-display ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                {activeRide.currency} {activeRide.fare.toFixed(2)}
              </span>
            </div>

            {/* Passenger Info */}
            <div className={`flex items-center gap-3 p-3 rounded-2xl border ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-950/70 border-slate-800'
            }`}>
              <img
                src={activeRide.passengerAvatar}
                alt={activeRide.passengerName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-blue-500"
              />
              <div className="flex-1 min-w-0">
                <h4 className={`text-sm font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>{activeRide.passengerName}</h4>
                <div className={`flex items-center gap-1 text-xs font-semibold ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>
                  <Star className={`w-3 h-3 ${isLight ? 'fill-amber-600 text-amber-600' : 'fill-amber-400'}`} />
                  <span>{activeRide.passengerRating} • Pasajero Frecuente</span>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Pago por</span>
                <span className={`text-xs font-bold uppercase ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                  {activeRide.paymentMethod === 'qr' ? '📱 QR Directo' : '💵 Efectivo'}
                </span>
              </div>
            </div>

            {/* Trip route points */}
            <div className={`space-y-2 text-xs p-3 rounded-2xl border ${
              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950/50 border-slate-800/80 text-slate-300'
            }`}>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"></span>
                <span className="font-medium truncate">
                  Recojo: <strong className={isLight ? 'text-slate-900' : 'text-white'}>{activeRide.pickup.name}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0"></span>
                <span className="font-medium truncate">
                  Destino: <strong className={isLight ? 'text-slate-900' : 'text-white'}>{activeRide.dropoff.name}</strong>
                </span>
              </div>
              <div className={`flex items-center justify-between pt-1 border-t text-[11px] ${
                isLight ? 'border-slate-200 text-slate-500' : 'border-slate-800 text-slate-400'
              }`}>
                <span>Distancia: {activeRide.distanceKm} km</span>
                <span>Tiempo est.: {activeRide.durationMin} min</span>
              </div>
            </div>

            {/* Accept / Reject Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                id="btn-driver-reject-ride"
                onClick={onRejectRide}
                className={`py-3.5 rounded-2xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 ${
                  isLight 
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                <X className="w-4 h-4" />
                <span>Rechazar</span>
              </button>

              <button
                id="btn-driver-accept-ride"
                onClick={onAcceptRide}
                className="py-3.5 bg-gradient-to-r from-blue-600 via-blue-700 to-red-600 hover:from-blue-500 hover:to-red-500 text-white rounded-2xl font-black text-xs shadow-lg shadow-red-600/30 transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>ACEPTAR VIAJE</span>
              </button>
            </div>
          </div>
        )}

        {/* ACTIVE TRIP IN PROGRESS (ARRIVING / IN TRANSIT) */}
        {!isPending && !isCompleted && (
          <div className={`p-5 rounded-3xl shadow-xl space-y-4 border ${
            isLight ? 'bg-white border-blue-300' : 'bg-slate-900/90 border-blue-500/40'
          }`}>
            {/* Status Header */}
            <div className="flex items-center justify-between">
              <div>
                <span className={`text-[10px] font-bold uppercase tracking-wider block ${
                  isLight ? 'text-blue-700' : 'text-blue-400'
                }`}>
                  Estado de la Carrera
                </span>
                <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {isArriving ? '📍 Yendo al Punto de Recojo' : '🚀 En Ruta hacia el Destino'}
                </h3>
              </div>
              <div className="text-right">
                <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>A cobrar</span>
                <span className={`text-xl font-black font-display ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                  {activeRide.currency} {activeRide.fare.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Passenger Info & Quick 1-Tap contact */}
            <div className={`flex items-center justify-between p-3.5 rounded-2xl border ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
            }`}>
              <div className="flex items-center gap-3">
                <img
                  src={activeRide.passengerAvatar}
                  alt={activeRide.passengerName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-blue-500"
                />
                <div>
                  <h4 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{activeRide.passengerName}</h4>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{activeRide.passengerPhone}</p>
                </div>
              </div>

              {/* 1-Tap Passenger Contact */}
              <div className="flex items-center gap-2">
                <button
                  id="btn-driver-call-passenger"
                  onClick={() => onOpenCall({
                    name: activeRide.passengerName,
                    phone: activeRide.passengerPhone,
                    avatar: activeRide.passengerAvatar,
                    rating: activeRide.passengerRating,
                  })}
                  title="Llamar al pasajero"
                  className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md transition-colors"
                >
                  <Phone className="w-4 h-4" />
                </button>

                <a
                  id="btn-driver-whatsapp-passenger"
                  href={`https://wa.me/${activeRide.passengerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hola ${activeRide.passengerName}, soy tu chofer de Mi Motocar. Ya voy por ti.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="WhatsApp al pasajero"
                  className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Route Addresses */}
            <div className={`p-3 rounded-2xl border text-xs space-y-2 ${
              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950/60 border-slate-800 text-slate-300'
            }`}>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0"></span>
                <span>Recojo: <strong className={isLight ? 'text-slate-900' : 'text-white'}>{activeRide.pickup.name}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-600 shrink-0"></span>
                <span>Destino: <strong className={isLight ? 'text-slate-900' : 'text-white'}>{activeRide.dropoff.name}</strong></span>
              </div>
            </div>

            {/* Step Action Buttons */}
            {isArriving && (
              <button
                id="btn-driver-arrived-action"
                onClick={onArrivedAtPickup}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapPin className="w-5 h-5" />
                <span>He Llegado al Punto de Recojo</span>
              </button>
            )}

            {isInProgress && (
              <button
                id="btn-driver-finish-action"
                onClick={handleFinishAndCollect}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-red-600 hover:from-emerald-500 hover:to-red-500 text-white font-black font-display text-base rounded-2xl shadow-lg shadow-emerald-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Completar Viaje y Cobrar ({activeRide.currency} {activeRide.fare.toFixed(2)})</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // CASE 2: DRIVER DASHBOARD / RADAR SCREEN
  // ==========================================
  return (
    <div id="driver-radar-screen" className={`p-4 sm:p-5 space-y-4 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
      {/* Online / Offline Switcher Banner */}
      <div className={`p-4 rounded-3xl border shadow-xl flex items-center justify-between transition-all ${
        isOnline 
          ? isLight
            ? 'bg-gradient-to-r from-blue-50 via-white to-red-50 border-blue-300'
            : 'bg-gradient-to-r from-blue-950/90 via-slate-900 to-red-950/80 border-blue-500/40' 
          : isLight
            ? 'bg-white border-slate-200'
            : 'bg-slate-900/90 border-slate-800'
      }`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isOnline ? 'bg-blue-600 text-white' : isLight ? 'bg-slate-200 text-slate-500' : 'bg-slate-800 text-slate-500'
            }`}>
              <Bike className="w-6 h-6" />
            </div>
            {isOnline && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-slate-900 animate-ping"></span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {isOnline ? 'Conectado para Carreras' : 'Desconectado'}
              </h3>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                isOnline ? (isLight ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-500/20 text-emerald-400') : (isLight ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 text-slate-400')
              }`}>
                {isOnline ? 'EN LÍNEA' : 'OFFLINE'}
              </span>
            </div>
            <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {isOnline ? 'Radar GPS activo buscando pasajeros...' : 'Toca el botón para conectarte'}
            </p>
          </div>
        </div>

        <button
          id="btn-toggle-online-status"
          onClick={() => onToggleOnline(!isOnline)}
          className={`p-3 rounded-2xl border transition-all active:scale-95 cursor-pointer ${
            isOnline
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-500/30'
              : isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-700'
          }`}
        >
          <Power className="w-5 h-5" />
        </button>
      </div>

      {/* Daily Earnings & Statistics */}
      <div className="grid grid-cols-2 gap-3">
        {/* Earnings Card */}
        <div className={`p-4 rounded-3xl shadow-lg space-y-1 border ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
        }`}>
          <div className={`flex items-center gap-1.5 text-xs font-semibold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
            <TrendingUp className="w-4 h-4" />
            <span>Ganancias de Hoy</span>
          </div>
          <p className={`text-2xl font-black font-display ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
            {rates.currency} {dailyTotal.toFixed(2)}
          </p>
          <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>+15% respecto a ayer</span>
        </div>

        {/* Trips & Rating Card */}
        <div className={`p-4 rounded-3xl shadow-lg space-y-1 border ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
        }`}>
          <div className={`flex items-center gap-1.5 text-xs font-semibold ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>
            <Star className={`w-4 h-4 ${isLight ? 'fill-amber-600 text-amber-600' : 'fill-amber-400'}`} />
            <span>Calificación: {driver.rating}</span>
          </div>
          <p className={`text-2xl font-black font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {tripsCount} <span className={`text-xs font-normal ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>carreras</span>
          </p>
          <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{driver.totalTrips} viajes en total</span>
        </div>
      </div>

      {/* Driver Configuration Shortcuts */}
      <div className="grid grid-cols-2 gap-3">
        {/* Tariffs config shortcut */}
        <button
          id="btn-driver-shortcut-tariffs"
          onClick={onOpenTariffs}
          className={`p-4 rounded-3xl shadow-lg text-left transition-all group active:scale-[0.98] border cursor-pointer ${
            isLight ? 'bg-white hover:bg-slate-50 border-slate-200' : 'bg-slate-900/90 hover:bg-slate-800/90 border-slate-800'
          }`}
        >
          <div className={`p-2.5 rounded-2xl w-fit mb-2 transition-colors ${
            isLight ? 'bg-blue-100 text-blue-700 group-hover:bg-blue-200' : 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20'
          }`}>
            <Sliders className="w-5 h-5" />
          </div>
          <h4 className={`text-xs font-bold mb-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>Modificar Tarifas</h4>
          <p className={`text-[10px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Base: {rates.currency}{rates.baseFare.toFixed(2)} • Km: {rates.currency}{rates.perKm.toFixed(2)}
          </p>
        </button>

        {/* Payment QR config shortcut */}
        <button
          id="btn-driver-shortcut-qr"
          onClick={onOpenQR}
          className={`p-4 rounded-3xl shadow-lg text-left transition-all group active:scale-[0.98] border cursor-pointer ${
            isLight ? 'bg-white hover:bg-slate-50 border-slate-200' : 'bg-slate-900/90 hover:bg-slate-800/90 border-slate-800'
          }`}
        >
          <div className={`p-2.5 rounded-2xl w-fit mb-2 transition-colors ${
            isLight ? 'bg-red-100 text-red-700 group-hover:bg-red-200' : 'bg-red-500/10 text-red-400 group-hover:bg-red-500/20'
          }`}>
            <QrCode className="w-5 h-5" />
          </div>
          <h4 className={`text-xs font-bold mb-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>Mis Códigos QR</h4>
          <p className={`text-[10px] truncate ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {driver.paymentQR?.bankName || 'Yape / Plin activo'}
          </p>
        </button>
      </div>

      {/* Mototaxi Vehicle Summary Card */}
      <div className={`p-4 rounded-3xl shadow-lg flex items-center justify-between border ${
        isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
      }`}>
        <div className="flex items-center gap-3">
          <img
            src={driver.vehicle?.vehiclePhoto || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80'}
            alt="Mototaxi"
            referrerPolicy="no-referrer"
            className={`w-14 h-11 rounded-xl object-cover border ${isLight ? 'border-slate-300' : 'border-slate-700'}`}
          />
          <div>
            <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{driver.vehicle?.model}</h4>
            <span className={`text-xs font-black ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>
              Placa: {driver.vehicle?.plateNumber}
            </span>
            <p className={`text-[10px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{driver.vehicle?.color}</p>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
          isLight ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        }`}>
          Verificado
        </span>
      </div>

      {/* Battery Saver & 15-Minute Auto-Offline Toggle Card */}
      <div className={`p-4 rounded-3xl shadow-lg border space-y-3 transition-all ${
        isLight 
          ? autoOfflineEnabled ? 'bg-emerald-50/50 border-emerald-200' : 'bg-white border-slate-200'
          : autoOfflineEnabled ? 'bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border-emerald-500/30' : 'bg-slate-900/90 border-slate-800'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${
              autoOfflineEnabled 
                ? isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/20 text-emerald-400'
                : isLight ? 'bg-slate-100 text-slate-500' : 'bg-slate-800 text-slate-400'
            }`}>
              <BatteryCharging className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Auto-desconexión por Inactividad (15 min)
                </h4>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  autoOfflineEnabled
                    ? isLight ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : isLight ? 'bg-slate-100 text-slate-600 border-slate-300' : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  {autoOfflineEnabled ? 'Ahorro Batería ON' : 'Desactivado'}
                </span>
              </div>
              <p className={`text-[11px] leading-tight ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                Pasa a modo Desconectado tras 15 min sin tocar la pantalla para cuidar la batería
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <button
            id="toggle-auto-offline-btn"
            type="button"
            role="switch"
            aria-checked={autoOfflineEnabled}
            onClick={() => handleToggleAutoOfflineSetting(!autoOfflineEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              autoOfflineEnabled ? 'bg-emerald-500' : isLight ? 'bg-slate-300' : 'bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                autoOfflineEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Dynamic Countdown / Status Bar */}
        {autoOfflineEnabled && isOnline && (
          <div className={`p-3 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs ${
            isLight ? 'bg-white border-emerald-200 text-slate-800' : 'bg-slate-950/70 border-emerald-500/20 text-slate-300'
          }`}>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
              <span className="font-semibold">
                Tiempo restante antes de desconexión:
              </span>
              <span className={`font-black font-mono px-2 py-0.5 rounded-lg ${
                secondsRemaining < 120 
                  ? 'bg-red-500/20 text-red-500 font-bold border border-red-500/40' 
                  : isLight ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-emerald-500/20 text-emerald-400 font-bold'
              }`}>
                {formatTime(secondsRemaining)}
              </span>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                id="btn-simulate-inactivity-test"
                type="button"
                onClick={simulateAutoOffline}
                title="Probar desconexión automática por inactividad"
                className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition-all active:scale-95 cursor-pointer ${
                  isLight 
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                ⚡ Simular 15m (Test)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AUTO-OFFLINE INACTIVITY POPUP MODAL */}
      {showAutoOfflineAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`w-full max-w-md p-6 rounded-3xl shadow-2xl border space-y-5 text-center animate-in zoom-in-95 duration-200 ${
            isLight ? 'bg-white border-emerald-300 text-slate-900 shadow-slate-400' : 'bg-slate-900 border-emerald-500/40 text-white'
          }`}>
            <div className="w-16 h-16 rounded-3xl mx-auto bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <BatteryCharging className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-bold uppercase tracking-wider">
                Ahorro de Batería Activado
              </span>
              <h3 className="text-xl font-black font-display">
                ¡Modo Desconectado por Inactividad!
              </h3>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Han transcurrido <strong>15 minutos sin interacción</strong> en tu pantalla. Para evitar que el GPS agote la batería de tu dispositivo y prolongar su vida útil, tu estado ha cambiado a <strong>Desconectado</strong>.
              </p>
            </div>

            <div className={`p-3 rounded-2xl text-left text-xs border space-y-1.5 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
            }`}>
              <div className="flex items-center gap-2 font-bold text-emerald-500">
                <Zap className="w-4 h-4" />
                <span>Beneficios del modo inteligente:</span>
              </div>
              <ul className={`list-disc pl-5 space-y-1 text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                <li>Ahorra hasta un 40% de consumo de batería al apagar el radar en reposo.</li>
                <li>Reduce el calentamiento del teléfono en jornadas largas de trabajo.</li>
                <li>Puedes volver a conectarte con un solo toque en cualquier momento.</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <button
                id="btn-reconnect-from-auto-offline"
                type="button"
                onClick={() => {
                  onToggleOnline(true);
                  setShowAutoOfflineAlert(false);
                  setSecondsRemaining(INACTIVITY_TIMEOUT_SECONDS);
                }}
                className="py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Power className="w-4 h-4" />
                <span>Volver a Conectarme</span>
              </button>

              <button
                id="btn-stay-offline-confirm"
                type="button"
                onClick={() => setShowAutoOfflineAlert(false)}
                className={`py-3 px-4 rounded-xl font-bold text-xs border transition-all active:scale-95 cursor-pointer ${
                  isLight 
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                <span>Mantener Desconectado</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
