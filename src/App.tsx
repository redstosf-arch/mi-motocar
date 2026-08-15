import React, { useState, useEffect } from 'react';
import { 
  UserRole, 
  UserProfile, 
  LocationPoint, 
  ActiveRide, 
  Language, 
  DriverNotification,
  PaymentMethod,
  DriverRates,
  PaymentQRInfo,
  Theme
} from './types';
import { translations } from './i18n/translations';
import { 
  getSavedLanguage, 
  saveLanguage, 
  getSavedTheme,
  saveTheme,
  getSavedPassenger, 
  savePassenger, 
  getSavedDriver, 
  saveDriver, 
  getAllDrivers, 
  saveAllDrivers, 
  getActiveRide, 
  saveActiveRide, 
  getRideHistory, 
  addRideToHistory, 
  getNotifications, 
  saveNotifications 
} from './utils/storage';
import { 
  playRideAlertSound, 
  playRideAcceptedSound, 
  playArrivalSound, 
  playTripCompletedSound, 
  setSoundEnabled, 
  isSoundEnabled 
} from './utils/audio';
import { POPULAR_LOCATIONS, INITIAL_DRIVER, INITIAL_PASSENGER } from './data/mockDrivers';
import { Navbar } from './components/Navbar';
import { InteractiveMap } from './components/InteractiveMap';
import { PassengerView } from './components/PassengerView';
import { DriverView } from './components/DriverView';
import { ProfileModal } from './components/ProfileModal';
import { TariffsModal } from './components/TariffsModal';
import { PaymentQRModal } from './components/PaymentQRModal';
import { CallModal } from './components/CallModal';
import { NotificationsModal } from './components/NotificationsModal';
import { RideHistoryModal } from './components/RideHistoryModal';
import { Bike, Navigation, Smartphone, History, Bell, Shield, Map as MapIcon, Sliders, User, QrCode } from 'lucide-react';
import { MotokarIcon, MotokarBrandBadge } from './components/MotokarIcon';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('passenger');
  const [language, setLanguage] = useState<Language>(getSavedLanguage);
  const [theme, setTheme] = useState<Theme>(getSavedTheme);
  const [soundMuted, setSoundMuted] = useState<boolean>(!isSoundEnabled());
  const [mobileViewMode, setMobileViewMode] = useState<'split' | 'map' | 'panel'>('split');

  // User profiles
  const [passengerProfile, setPassengerProfile] = useState<UserProfile>(getSavedPassenger);
  const [driverProfile, setDriverProfile] = useState<UserProfile>(getSavedDriver);
  const [allDrivers, setAllDrivers] = useState<UserProfile[]>(getAllDrivers);

  // Map and ride points
  const [pickup, setPickup] = useState<LocationPoint>(POPULAR_LOCATIONS[0]);
  const [dropoff, setDropoff] = useState<LocationPoint | null>(POPULAR_LOCATIONS[1]);

  // Active Ride State
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(getActiveRide);
  const [rideHistory, setRideHistory] = useState<ActiveRide[]>(getRideHistory);
  const [notifications, setNotifications] = useState<DriverNotification[]>(getNotifications);

  // Modals state
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isTariffsOpen, setIsTariffsOpen] = useState(false);
  const [isQROpen, setIsQROpen] = useState(false);
  const [qrModalFare, setQrModalFare] = useState<number | undefined>(undefined);
  const [qrModalTip, setQrModalTip] = useState<number | undefined>(undefined);
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [callTargetUser, setCallTargetUser] = useState<any>({
    name: 'Jorge "El Rayo" Quispe',
    phone: '+51 972 889 123',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80',
    rating: 4.98,
  });
  const [isNotifsOpen, setIsNotifsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Persist language
  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    saveLanguage(lang);
  };

  // Toggle Theme
  const handleToggleTheme = () => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    saveTheme(nextTheme);
  };

  // Toggle Sound
  const handleToggleSound = () => {
    const nextState = !soundMuted;
    setSoundMuted(nextState);
    setSoundEnabled(!nextState);
  };

  // Current active user object depending on role
  const currentUser = currentRole === 'passenger' ? passengerProfile : driverProfile;

  // Save profile updates
  const handleSaveProfile = (updated: UserProfile) => {
    if (updated.role === 'passenger') {
      setPassengerProfile(updated);
      savePassenger(updated);
    } else {
      setDriverProfile(updated);
      saveDriver(updated);
      // Update in all drivers list if present
      const updatedDrivers = allDrivers.map((d) => (d.id === updated.id ? updated : d));
      setAllDrivers(updatedDrivers);
      saveAllDrivers(updatedDrivers);
    }
  };

  // Save driver tariffs
  const handleSaveRates = (newRates: DriverRates) => {
    const updated = { ...driverProfile, rates: newRates };
    setDriverProfile(updated);
    saveDriver(updated);
    const updatedDrivers = allDrivers.map((d) => (d.id === updated.id ? updated : d));
    setAllDrivers(updatedDrivers);
    saveAllDrivers(updatedDrivers);
  };

  // Save driver payment QR
  const handleSaveDriverQR = (qrInfo: PaymentQRInfo) => {
    const updated = { ...driverProfile, paymentQR: qrInfo };
    setDriverProfile(updated);
    saveDriver(updated);
    const updatedDrivers = allDrivers.map((d) => (d.id === updated.id ? updated : d));
    setAllDrivers(updatedDrivers);
    saveAllDrivers(updatedDrivers);
  };

  // ==========================================
  // PASSENGER RIDE REQUEST FLOW
  // ==========================================
  const handleRequestRide = (
    selectedDriver: UserProfile,
    paymentMethod: PaymentMethod,
    fare: number,
    distanceKm: number,
    durationMin: number
  ) => {
    const newRide: ActiveRide = {
      id: `ride-${Date.now()}`,
      passengerId: passengerProfile.id,
      passengerName: passengerProfile.name,
      passengerPhone: passengerProfile.phone,
      passengerAvatar: passengerProfile.avatar,
      passengerRating: passengerProfile.rating,
      driverId: selectedDriver.id,
      driverName: selectedDriver.name,
      driverPhone: selectedDriver.phone,
      driverAvatar: selectedDriver.avatar,
      driverRating: selectedDriver.rating,
      driverVehicle: selectedDriver.vehicle || INITIAL_DRIVER.vehicle!,
      driverPaymentQR: selectedDriver.paymentQR,
      pickup,
      dropoff: dropoff || POPULAR_LOCATIONS[1],
      distanceKm,
      durationMin,
      fare,
      currency: selectedDriver.rates?.currency || 'S/.',
      paymentMethod,
      status: 'driver_assigned',
      requestedAt: Date.now(),
      driverLat: selectedDriver.currentLat || pickup.lat - 0.005,
      driverLng: selectedDriver.currentLng || pickup.lng + 0.003,
    };

    setActiveRide(newRide);
    saveActiveRide(newRide);

    // Trigger driver notification sound and alert
    playRideAlertSound();

    const newNotif: DriverNotification = {
      id: `notif-${Date.now()}`,
      title: '¡Nueva Carrera Asignada!',
      message: `${passengerProfile.name} solicitó mototaxi hacia ${dropoff?.name || 'Destino'}. Tarifa: ${newRide.currency} ${fare.toFixed(2)}`,
      time: 'Hace un instante',
      type: 'ride_request',
      read: false,
      rideData: newRide,
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    saveNotifications(updatedNotifs);
  };

  const handleCancelRide = () => {
    if (activeRide) {
      const cancelled = { ...activeRide, status: 'cancelled' as const };
      setActiveRide(null);
      saveActiveRide(null);
    }
  };

  // ==========================================
  // DRIVER ACTIONS FLOW
  // ==========================================
  const handleDriverAccept = () => {
    if (!activeRide) return;
    const updated = { ...activeRide, status: 'driver_arriving' as const, acceptedAt: Date.now() };
    setActiveRide(updated);
    saveActiveRide(updated);
    playRideAcceptedSound();
  };

  const handleDriverReject = () => {
    setActiveRide(null);
    saveActiveRide(null);
  };

  const handleDriverArrived = () => {
    if (!activeRide) return;
    const updated = { ...activeRide, status: 'in_progress' as const };
    setActiveRide(updated);
    saveActiveRide(updated);
    playArrivalSound();
  };

  const handleDriverStartTrip = () => {
    if (!activeRide) return;
    const updated = { ...activeRide, status: 'in_progress' as const };
    setActiveRide(updated);
    saveActiveRide(updated);
  };

  const handleDriverCompleteTrip = () => {
    if (!activeRide) return;
    const completed: ActiveRide = {
      ...activeRide,
      status: 'completed',
      completedAt: Date.now(),
    };
    setActiveRide(completed);
    saveActiveRide(completed);
    addRideToHistory(completed);
    setRideHistory(getRideHistory());
    playTripCompletedSound();
  };

  // Passenger rating submission with tip support
  const handleRateDriver = (rideId: string, rating: number, comment: string, tip: number = 0) => {
    if (activeRide) {
      const totalWithTip = parseFloat((activeRide.fare + tip).toFixed(2));
      const rated: ActiveRide = {
        ...activeRide,
        ratingGiven: rating,
        reviewComment: comment,
        tip: tip > 0 ? tip : undefined,
        totalWithTip: totalWithTip,
      };
      addRideToHistory(rated);
      setRideHistory(getRideHistory());

      // If tip was added, generate a notification for the driver
      if (tip > 0) {
        const tipNotif: DriverNotification = {
          id: `notif-tip-${Date.now()}`,
          title: '¡Recibiste una Propina! 🎉',
          message: `${activeRide.passengerName} te dejó una propina voluntaria de ${activeRide.currency} ${tip.toFixed(2)} por tu excelente servicio. Total carrera: ${activeRide.currency} ${totalWithTip.toFixed(2)}.`,
          time: 'Hace un instante',
          type: 'payment_received',
          read: false,
          rideData: rated,
        };
        const updatedNotifs = [tipNotif, ...notifications];
        setNotifications(updatedNotifs);
        saveNotifications(updatedNotifs);
      }

      setActiveRide(null);
      saveActiveRide(null);
    }
  };

  // Open Call
  const handleOpenCall = (target: any) => {
    setCallTargetUser(target);
    setIsCallOpen(true);
  };

  // Open QR modal for Passenger with optional tip
  const handleOpenPassengerQR = (driverData: any, fareAmount: number, tipAmount?: number) => {
    setQrModalFare(fareAmount);
    setQrModalTip(tipAmount);
    setIsQROpen(true);
  };

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;
  const isLight = theme === 'light';

  return (
    <div id="mi-motocar-app" className={`min-h-[100dvh] flex flex-col font-sans transition-colors duration-200 overflow-x-hidden ${isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'}`}>
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        language={language}
        onLanguageChange={handleLanguageChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        currentUser={currentUser}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenNotifications={() => setIsNotifsOpen(true)}
        onOpenTariffs={() => setIsTariffsOpen(true)}
        onOpenQR={() => setIsQROpen(true)}
        unreadNotifsCount={unreadNotifsCount}
      />

      {/* Mobile View Mode Switcher (Visible only on small screens) */}
      <div className={`lg:hidden sticky top-[53px] z-30 px-3 py-2 border-b backdrop-blur-md flex items-center justify-between gap-2 transition-colors ${
        isLight ? 'bg-white/95 border-slate-200 shadow-sm' : 'bg-slate-950/90 border-slate-800 shadow-sm'
      }`}>
        <div className={`flex items-center p-1 rounded-2xl border w-full text-xs font-bold ${
          isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-800'
        }`}>
          {/* Option 1: Split View */}
          <button
            id="mobile-tab-split"
            onClick={() => setMobileViewMode('split')}
            className={`flex-1 py-1.5 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              mobileViewMode === 'split'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Dividido</span>
          </button>

          {/* Option 2: Full Map */}
          <button
            id="mobile-tab-map"
            onClick={() => setMobileViewMode('map')}
            className={`flex-1 py-1.5 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              mobileViewMode === 'map'
                ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white shadow-md shadow-red-500/25'
                : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Mapa GPS</span>
          </button>

          {/* Option 3: Full Action Panel */}
          <button
            id="mobile-tab-panel"
            onClick={() => setMobileViewMode('panel')}
            className={`flex-1 py-1.5 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              mobileViewMode === 'panel'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/25'
                : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            <MotokarIcon className="w-3.5 h-3.5" color="currentColor" />
            <span>{currentRole === 'passenger' ? 'Pedir Viaje' : 'Panel Chofer'}</span>
          </button>
        </div>
      </div>

      {/* Main Application Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-4 p-0 lg:p-4 pb-24 lg:pb-6">
        {/* Left / Top Map Section (7 cols on Desktop) */}
        <div className={`lg:col-span-7 flex flex-col transition-all duration-300 lg:rounded-3xl overflow-hidden border-b lg:border shadow-2xl ${
          isLight ? 'border-slate-300' : 'border-slate-800'
        } ${
          // Mobile visibility & height rules
          mobileViewMode === 'panel'
            ? 'hidden lg:flex lg:h-[calc(100vh-100px)]'
            : mobileViewMode === 'map'
              ? 'h-[calc(100dvh-125px)] lg:h-[calc(100vh-100px)]'
              : 'h-[36vh] sm:h-[44vh] lg:h-[calc(100vh-100px)]'
        } ${
          mobileViewMode === 'split' ? 'sticky top-[106px] lg:top-[70px] z-10' : ''
        }`}>
          <InteractiveMap
            pickup={pickup}
            dropoff={dropoff}
            drivers={allDrivers}
            activeRide={activeRide}
            userRole={currentRole}
            currentDriver={driverProfile}
            theme={theme}
          />
        </div>

        {/* Right / Bottom Interactive Action Panel (5 cols on Desktop) */}
        <div className={`lg:col-span-5 flex flex-col lg:h-[calc(100vh-100px)] lg:overflow-y-auto lg:rounded-3xl shadow-2xl transition-all duration-300 ${
          isLight ? 'bg-white lg:border border-slate-300' : 'bg-slate-950/60 lg:border border-slate-800/80'
        } ${
          mobileViewMode === 'map' ? 'hidden lg:flex' : 'flex'
        }`}>
          {currentRole === 'passenger' ? (
            <PassengerView
              currentUser={passengerProfile}
              pickup={pickup}
              setPickup={setPickup}
              dropoff={dropoff}
              setDropoff={setDropoff}
              drivers={allDrivers}
              activeRide={activeRide}
              onRequestRide={handleRequestRide}
              onCancelRide={handleCancelRide}
              onOpenCall={handleOpenCall}
              onOpenQR={handleOpenPassengerQR}
              onRateDriver={handleRateDriver}
              language={language}
              theme={theme}
            />
          ) : (
            <DriverView
              driver={driverProfile}
              activeRide={activeRide}
              onAcceptRide={handleDriverAccept}
              onRejectRide={handleDriverReject}
              onArrivedAtPickup={handleDriverArrived}
              onStartTrip={handleDriverStartTrip}
              onCompleteTrip={handleDriverCompleteTrip}
              onOpenTariffs={() => setIsTariffsOpen(true)}
              onOpenQR={() => setIsQROpen(true)}
              onOpenCall={handleOpenCall}
              onToggleOnline={(online) => {
                const updated = { ...driverProfile, isOnline: online };
                setDriverProfile(updated);
                saveDriver(updated);
              }}
              onToggleAutoOffline={(enabled) => {
                const updated = { ...driverProfile, autoOfflineEnabled: enabled };
                setDriverProfile(updated);
                saveDriver(updated);
              }}
              onAutoOfflineTriggered={() => {
                const notif: DriverNotification = {
                  id: `notif-battery-${Date.now()}`,
                  title: '🔋 Ahorro de Batería Activado',
                  message: 'Tu radar GPS se cambió a Desconectado tras 15 minutos sin interacción para proteger tu batería.',
                  time: 'Hace un momento',
                  type: 'system',
                  read: false,
                };
                const updated = [notif, ...notifications];
                setNotifications(updated);
                saveNotifications(updated);
              }}
              language={language}
              theme={theme}
            />
          )}

          {/* Quick Bottom Navigation Utilities (Desktop only in-card) */}
          <div className={`mt-auto p-4 border-t hidden lg:flex items-center justify-between text-xs ${
            isLight ? 'border-slate-200 text-slate-600' : 'border-slate-800/80 text-slate-400'
          }`}>
            <button
              id="btn-open-history-desktop"
              onClick={() => setIsHistoryOpen(true)}
              className={`flex items-center gap-1.5 transition-colors cursor-pointer ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
            >
              <History className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
              <span>Historial de Carreras</span>
            </button>

            <button
              id="btn-open-profile-desktop"
              onClick={() => setIsProfileOpen(true)}
              className={`flex items-center gap-1.5 transition-colors cursor-pointer ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
            >
              <Shield className={`w-4 h-4 ${isLight ? 'text-red-600' : 'text-red-400'}`} />
              <span>Editar Mi Perfil</span>
            </button>
          </div>
        </div>
      </main>

      {/* FIXED ERGONOMIC BOTTOM NAV FOR MOBILE DEVICES */}
      <nav 
        id="mobile-bottom-navbar"
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-xl px-2 py-2 flex items-center justify-around transition-colors pb-safe ${
          isLight 
            ? 'bg-white/95 border-slate-300 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] text-slate-700' 
            : 'bg-slate-950/95 border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.4)] text-slate-300'
        }`}
      >
        {/* Button 1: Pedir / Panel */}
        <button
          id="mob-btn-panel"
          type="button"
          onClick={() => {
            setMobileViewMode('panel');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all cursor-pointer min-w-[64px] min-h-[44px] justify-center ${
            mobileViewMode === 'panel'
              ? isLight ? 'text-blue-700 font-black' : 'text-blue-400 font-black'
              : isLight ? 'text-slate-600' : 'text-slate-400'
          }`}
        >
          <div className={`p-1 rounded-lg ${mobileViewMode === 'panel' ? 'bg-blue-600/10' : ''}`}>
            <MotokarIcon className="w-5 h-5" color="currentColor" />
          </div>
          <span className="text-[10px] font-semibold">{currentRole === 'passenger' ? 'Pedir' : 'Carreras'}</span>
        </button>

        {/* Button 2: Mapa GPS */}
        <button
          id="mob-btn-map"
          type="button"
          onClick={() => {
            setMobileViewMode('map');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all cursor-pointer min-w-[64px] min-h-[44px] justify-center ${
            mobileViewMode === 'map'
              ? isLight ? 'text-blue-700 font-black' : 'text-blue-400 font-black'
              : isLight ? 'text-slate-600' : 'text-slate-400'
          }`}
        >
          <div className={`p-1 rounded-lg ${mobileViewMode === 'map' ? 'bg-blue-600/10' : ''}`}>
            <MapIcon className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-semibold">Mapa GPS</span>
        </button>

        {/* Button 3: Historial */}
        <button
          id="mob-btn-history"
          type="button"
          onClick={() => setIsHistoryOpen(true)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all cursor-pointer min-w-[64px] min-h-[44px] justify-center ${
            isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
          }`}
        >
          <div className="p-1 rounded-lg">
            <History className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-semibold">Historial</span>
        </button>

        {/* Button 4: Tarifas (Driver only) */}
        {currentRole === 'driver' && (
          <button
            id="mob-btn-tariffs"
            type="button"
            onClick={() => setIsTariffsOpen(true)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all cursor-pointer min-w-[64px] min-h-[44px] justify-center ${
              isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            <div className="p-1 rounded-lg">
              <Sliders className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold">Tarifas</span>
          </button>
        )}

        {/* Button 5: Perfil */}
        <button
          id="mob-btn-profile"
          type="button"
          onClick={() => setIsProfileOpen(true)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all cursor-pointer min-w-[64px] min-h-[44px] justify-center ${
            isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
          }`}
        >
          <div className="p-1 rounded-lg">
            <User className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-semibold">Perfil</span>
        </button>
      </nav>

      {/* ALL MODALS */}
      {/* 1. Full Multimedia Profile Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={currentUser}
        onSaveProfile={handleSaveProfile}
        theme={theme}
      />

      {/* 2. Tariffs Customizer Modal (For Drivers) */}
      <TariffsModal
        isOpen={isTariffsOpen}
        onClose={() => setIsTariffsOpen(false)}
        rates={driverProfile.rates || INITIAL_DRIVER.rates!}
        onSaveRates={handleSaveRates}
        theme={theme}
      />

      {/* 3. Payment QR Modal (Driver edit or Passenger view) */}
      <PaymentQRModal
        isOpen={isQROpen}
        onClose={() => {
          setIsQROpen(false);
          setQrModalFare(undefined);
          setQrModalTip(undefined);
        }}
        isDriverEditMode={currentRole === 'driver'}
        driver={currentRole === 'driver' ? driverProfile : (allDrivers.find(d => d.id === activeRide?.driverId) || INITIAL_DRIVER)}
        onSaveDriverQR={handleSaveDriverQR}
        fareAmount={qrModalFare || activeRide?.fare}
        tipAmount={qrModalTip !== undefined ? qrModalTip : activeRide?.tip}
        currency={driverProfile.rates?.currency || 'S/.'}
        onPaymentConfirmed={() => {
          // Confirm payment
        }}
        theme={theme}
      />

      {/* 4. Realistic In-App Phone Call Modal */}
      <CallModal
        isOpen={isCallOpen}
        onClose={() => setIsCallOpen(false)}
        targetUser={callTargetUser}
        callerRole={currentRole}
        theme={theme}
      />

      {/* 5. Notifications Modal */}
      <NotificationsModal
        isOpen={isNotifsOpen}
        onClose={() => setIsNotifsOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={() => {
          const marked = notifications.map((n) => ({ ...n, read: true }));
          setNotifications(marked);
          saveNotifications(marked);
        }}
        theme={theme}
      />

      {/* 6. Ride History Modal */}
      <RideHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        rides={rideHistory}
        role={currentRole}
        theme={theme}
      />
    </div>
  );
}
