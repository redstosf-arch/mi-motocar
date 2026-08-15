import React from 'react';
import { UserRole, Language, UserProfile, DriverNotification, Theme } from '../types';
import { translations } from '../i18n/translations';
import { 
  Bike, 
  User, 
  Volume2, 
  VolumeX, 
  Globe, 
  Bell, 
  ArrowLeftRight, 
  ShieldCheck,
  Sparkles,
  Sliders,
  QrCode,
  Sun,
  Moon
} from 'lucide-react';
import { MotokarBrandBadge } from './MotokarIcon';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  soundMuted: boolean;
  onToggleSound: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  currentUser: UserProfile;
  onOpenProfile: () => void;
  onOpenNotifications: () => void;
  onOpenTariffs?: () => void;
  onOpenQR?: () => void;
  unreadNotifsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  language,
  onLanguageChange,
  soundMuted,
  onToggleSound,
  theme,
  onToggleTheme,
  currentUser,
  onOpenProfile,
  onOpenNotifications,
  onOpenTariffs,
  onOpenQR,
  unreadNotifsCount,
}) => {
  const t = translations[language];

  const languagesList: { code: Language; label: string; flag: string }[] = [
    { code: 'es', label: 'Español', flag: '🇵🇪' },
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
    { code: 'qu', label: 'Runa Simi', flag: '🏔️' },
  ];

  const isLight = theme === 'light';

  return (
    <header 
      id="main-navbar"
      className={`sticky top-0 z-40 w-full backdrop-blur-lg border-b shadow-lg px-3 sm:px-6 py-2.5 transition-colors duration-200 ${
        isLight 
          ? 'bg-white/95 border-slate-300 shadow-slate-200/50' 
          : 'bg-slate-950/90 border-slate-800 shadow-slate-950/50'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <MotokarBrandBadge size="md" />

          <div>
            <div className="flex items-center gap-1.5">
              <h1 className={`text-base sm:text-xl font-black font-display tracking-tight ${
                isLight 
                  ? 'text-slate-900 font-extrabold' 
                  : 'bg-gradient-to-r from-blue-400 via-white to-red-400 bg-clip-text text-transparent'
              }`}>
                Mi Motocar
              </h1>
              <span className="hidden md:inline-flex px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-600 border border-red-500/30 rounded-md">
                GPS Live
              </span>
            </div>
            <p className={`text-[10px] font-medium hidden sm:block ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}>
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Center Role Toggle (Passenger ↔ Driver) */}
        <div className={`flex items-center p-1 rounded-2xl border shadow-inner transition-colors ${
          isLight 
            ? 'bg-slate-100 border-slate-300' 
            : 'bg-slate-900/90 border-slate-800'
        }`}>
          <button
            id="nav-role-passenger"
            onClick={() => onRoleChange('passenger')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              currentRole === 'passenger'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : isLight
                  ? 'text-slate-700 hover:text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.rolePassenger}</span>
          </button>

          <button
            id="nav-role-driver"
            onClick={() => onRoleChange('driver')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              currentRole === 'driver'
                ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white shadow-md shadow-red-600/30'
                : isLight
                  ? 'text-slate-700 hover:text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.roleDriver}</span>
          </button>
        </div>

        {/* Right Tools & Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Driver specific quick actions */}
          {currentRole === 'driver' && (
            <div className="hidden sm:flex items-center gap-1.5">
              {onOpenTariffs && (
                <button
                  id="nav-btn-tariffs"
                  onClick={onOpenTariffs}
                  title="Modificar Tarifas"
                  className={`p-2 rounded-xl border transition-colors flex items-center gap-1 text-xs font-semibold ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <Sliders className="w-4 h-4 text-blue-600" />
                  <span className="hidden lg:inline text-[11px]">Tarifas</span>
                </button>
              )}

              {onOpenQR && (
                <button
                  id="nav-btn-qr"
                  onClick={onOpenQR}
                  title="Mi QR de Cobro"
                  className={`p-2 rounded-xl border transition-colors flex items-center gap-1 text-xs font-semibold ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-red-600" />
                  <span className="hidden lg:inline text-[11px]">QR Cobro</span>
                </button>
              )}
            </div>
          )}

          {/* Theme Toggle Button (Day / High-contrast vs Night / Dark) */}
          <button
            id="nav-btn-theme"
            onClick={onToggleTheme}
            title={isLight ? `${t.themeLight} • ${t.toggleTheme}` : `${t.themeDark} • ${t.toggleTheme}`}
            className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
              isLight
                ? 'bg-amber-100/80 hover:bg-amber-200 border-amber-300 text-amber-800 shadow-sm'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-400 hover:border-amber-400/40'
            }`}
            aria-label={t.toggleTheme}
          >
            {isLight ? (
              <Sun className="w-4 h-4 text-amber-600 fill-amber-500 animate-in spin-in-180 duration-200" />
            ) : (
              <Moon className="w-4 h-4 text-amber-300 fill-amber-300/30 animate-in spin-in-180 duration-200" />
            )}
          </button>

          {/* Sound Toggle */}
          <button
            id="nav-btn-sound"
            onClick={onToggleSound}
            title={soundMuted ? t.soundDisabled : t.soundEnabled}
            className={`p-2 rounded-xl border transition-colors ${
              soundMuted
                ? isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-400'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
                : isLight
                  ? 'bg-blue-50 border-blue-300 text-blue-700 hover:bg-blue-100'
                  : 'bg-slate-900 border-blue-500/30 text-blue-400 hover:bg-slate-800'
            }`}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Multi-language Selector */}
          <div className="relative group">
            <button
              id="nav-btn-language"
              className={`flex items-center gap-1 px-2.5 py-1.5 border rounded-xl text-xs font-semibold transition-colors ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
              }`}
            >
              <Globe className={`w-3.5 h-3.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`} />
              <span className="uppercase font-bold">{language}</span>
            </button>

            <div className={`absolute right-0 top-full mt-1.5 w-36 border rounded-2xl shadow-xl p-1.5 hidden group-hover:block group-focus-within:block z-50 animate-in fade-in zoom-in-95 duration-150 ${
              isLight
                ? 'bg-white border-slate-200 shadow-slate-300/60'
                : 'bg-slate-900 border-slate-800 shadow-black/80'
            }`}>
              {languagesList.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs text-left transition-colors ${
                    language === lang.code
                      ? 'bg-blue-600 text-white font-bold'
                      : isLight
                        ? 'text-slate-800 hover:bg-slate-100'
                        : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{lang.label}</span>
                  <span>{lang.flag}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Notifications Button */}
          <button
            id="nav-btn-notifications"
            onClick={onOpenNotifications}
            className={`relative p-2 rounded-xl border transition-colors ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadNotifsCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-red-600 text-white text-[9px] font-bold rounded-full animate-pulse">
                {unreadNotifsCount}
              </span>
            )}
          </button>

          {/* User Profile Trigger */}
          <button
            id="nav-btn-profile"
            onClick={onOpenProfile}
            className={`flex items-center gap-2 pl-1 pr-2.5 py-1 border rounded-2xl transition-all active:scale-95 ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-800'
            }`}
          >
            <img
              src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-blue-500"
            />
            <span className={`text-xs font-semibold hidden sm:inline max-w-[100px] truncate ${
              isLight ? 'text-slate-900 font-bold' : 'text-slate-200'
            }`}>
              {currentUser.name.split(' ')[0]}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

