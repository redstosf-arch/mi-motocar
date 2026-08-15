import React from 'react';
import { Bell, X, Check, Clock, Bike, QrCode, Star, AlertCircle } from 'lucide-react';
import { DriverNotification, Theme } from '../types';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: DriverNotification[];
  onMarkAllAsRead: () => void;
  onSelectNotification?: (notif: DriverNotification) => void;
  theme?: Theme;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  onSelectNotification,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  if (!isOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'ride_request':
        return <Bike className={`w-5 h-5 ${isLight ? 'text-red-600' : 'text-red-400'}`} />;
      case 'payment_received':
        return <QrCode className={`w-5 h-5 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />;
      case 'rating':
        return <Star className={`w-5 h-5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />;
      default:
        return <Bell className={`w-5 h-5 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />;
    }
  };

  return (
    <div 
      id="notifications-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div 
        id="notifications-modal-card"
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl relative max-h-[85vh] flex flex-col border ${
          isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-blue-500/30 text-slate-100'
        }`}
      >
        {/* Close Button */}
        <button
          id="btn-close-notifs"
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
            isLight ? 'text-slate-500 hover:text-slate-900 bg-slate-100' : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center justify-between mb-4 pr-8">
          <div className="flex items-center gap-2.5">
            <div className={`p-2.5 rounded-xl ${isLight ? 'bg-blue-100 text-blue-700' : 'bg-blue-600/20 text-blue-400'}`}>
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-lg font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>Notificaciones</h3>
              <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Avisos de carreras y pagos</span>
            </div>
          </div>
        </div>

        {notifications.length > 0 && (
          <div className="flex justify-end mb-3">
            <button
              id="btn-mark-all-read"
              onClick={onMarkAllAsRead}
              className={`text-xs flex items-center gap-1 font-semibold ${isLight ? 'text-blue-700 hover:text-blue-800' : 'text-blue-400 hover:text-blue-300'}`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Marcar todas como leídas</span>
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {notifications.length === 0 ? (
            <div className={`py-12 text-center text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              No tienes notificaciones pendientes.
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => onSelectNotification && onSelectNotification(notif)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  notif.read
                    ? isLight
                      ? 'bg-slate-100 border-slate-200 opacity-80'
                      : 'bg-slate-950/40 border-slate-800/80 opacity-75'
                    : isLight
                    ? 'bg-blue-50/70 border-blue-200 shadow-sm'
                    : 'bg-slate-800/80 border-blue-500/30 shadow-md shadow-blue-900/10'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl border shrink-0 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <h4 className={`text-xs font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>{notif.title}</h4>
                      <span className={`text-[10px] whitespace-nowrap ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{notif.time}</span>
                    </div>
                    <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>{notif.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
