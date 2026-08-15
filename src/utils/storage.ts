import { UserProfile, ActiveRide, DriverNotification, Language, Theme } from '../types';
import { INITIAL_PASSENGER, INITIAL_DRIVER, NEARBY_DRIVERS } from '../data/mockDrivers';

const STORAGE_KEYS = {
  CURRENT_USER: 'mimotocar_current_user',
  PASSENGER_PROFILE: 'mimotocar_passenger_profile',
  DRIVER_PROFILE: 'mimotocar_driver_profile',
  ACTIVE_RIDE: 'mimotocar_active_ride',
  RIDE_HISTORY: 'mimotocar_ride_history',
  NOTIFICATIONS: 'mimotocar_notifications',
  LANGUAGE: 'mimotocar_language',
  THEME: 'mimotocar_theme',
  SOUND_MUTED: 'mimotocar_sound_muted',
  ALL_DRIVERS: 'mimotocar_all_drivers',
};

export function getSavedTheme(): Theme {
  try {
    const theme = localStorage.getItem(STORAGE_KEYS.THEME) as Theme;
    if (theme && ['dark', 'light'].includes(theme)) return theme;
  } catch (_) {}
  return 'dark';
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (_) {}
}

export function getSavedLanguage(): Language {
  try {
    const lang = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language;
    if (lang && ['es', 'en', 'pt', 'qu'].includes(lang)) return lang;
  } catch (_) {}
  return 'es';
}

export function saveLanguage(lang: Language) {
  try {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  } catch (_) {}
}

export function getSavedPassenger(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PASSENGER_PROFILE);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return INITIAL_PASSENGER;
}

export function savePassenger(profile: UserProfile) {
  try {
    localStorage.setItem(STORAGE_KEYS.PASSENGER_PROFILE, JSON.stringify(profile));
  } catch (_) {}
}

export function getSavedDriver(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DRIVER_PROFILE);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return INITIAL_DRIVER;
}

export function saveDriver(profile: UserProfile) {
  try {
    localStorage.setItem(STORAGE_KEYS.DRIVER_PROFILE, JSON.stringify(profile));
  } catch (_) {}
}

export function getAllDrivers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALL_DRIVERS);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return NEARBY_DRIVERS;
}

export function saveAllDrivers(drivers: UserProfile[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.ALL_DRIVERS, JSON.stringify(drivers));
  } catch (_) {}
}

export function getActiveRide(): ActiveRide | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_RIDE);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

export function saveActiveRide(ride: ActiveRide | null) {
  try {
    if (ride) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_RIDE, JSON.stringify(ride));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_RIDE);
    }
  } catch (_) {}
}

export function getRideHistory(): ActiveRide[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RIDE_HISTORY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return [];
}

export function addRideToHistory(ride: ActiveRide) {
  try {
    const history = getRideHistory();
    const updated = [ride, ...history.filter(r => r.id !== ride.id)].slice(0, 30);
    localStorage.setItem(STORAGE_KEYS.RIDE_HISTORY, JSON.stringify(updated));
  } catch (_) {}
}

export function getNotifications(): DriverNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return [
    {
      id: 'notif-welcome',
      title: '¡Bienvenido a Mi Motocar!',
      message: 'Tu aplicación de transporte en mototaxi está lista. Mantén tu perfil y tarifas actualizadas.',
      time: 'Hace un momento',
      type: 'system',
      read: false
    }
  ];
}

export function saveNotifications(notifs: DriverNotification[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  } catch (_) {}
}
