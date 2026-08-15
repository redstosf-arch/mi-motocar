import React from 'react';
import { History, X, MapPin, Calendar, Clock, QrCode, Banknote, Star, User } from 'lucide-react';
import { ActiveRide, Theme } from '../types';

interface RideHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  rides: ActiveRide[];
  role: 'passenger' | 'driver';
  theme?: Theme;
}

export const RideHistoryModal: React.FC<RideHistoryModalProps> = ({
  isOpen,
  onClose,
  rides,
  role,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  if (!isOpen) return null;

  return (
    <div 
      id="history-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div 
        id="history-modal-card"
        className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl relative max-h-[85vh] flex flex-col border ${
          isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-blue-500/30 text-slate-100'
        }`}
      >
        {/* Close Button */}
        <button
          id="btn-close-history"
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
            isLight ? 'text-slate-500 hover:text-slate-900 bg-slate-100' : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-red-600 rounded-2xl text-white shadow-lg shadow-blue-500/20">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`text-xl font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Historial de Carreras
            </h3>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Tus viajes completados en Mi Motocar
            </p>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {rides.length === 0 ? (
            <div className={`py-16 text-center text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              <span className="text-3xl mb-2 block">🛺</span>
              Aún no tienes carreras registradas. ¡Pide o acepta tu primer viaje!
            </div>
          ) : (
            rides.map((ride) => (
              <div
                key={ride.id}
                className={`p-4 rounded-2xl space-y-3 border transition-colors ${
                  isLight ? 'bg-slate-50 border-slate-200 hover:border-slate-300' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Header line: Date & Price */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                      {new Date(ride.requestedAt).toLocaleDateString('es-PE', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      isLight ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      Completado
                    </span>
                  </div>

                  <div className="text-right">
                    <span className={`text-sm font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {ride.currency} {(ride.totalWithTip || (ride.fare + (ride.tip || 0))).toFixed(2)}
                    </span>
                    {ride.tip && ride.tip > 0 ? (
                      <span className={`block text-[10px] font-semibold text-amber-500`}>
                        + {ride.currency} {ride.tip.toFixed(2)} propina
                      </span>
                    ) : null}
                    <div className={`flex items-center gap-1 text-[10px] justify-end ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      {ride.paymentMethod === 'qr' ? (
                        <>
                          <QrCode className={`w-3 h-3 ${isLight ? 'text-blue-600' : 'text-blue-400'}`} />
                          <span>QR Directo</span>
                        </>
                      ) : (
                        <>
                          <Banknote className={`w-3 h-3 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
                          <span>Efectivo</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pickup & Destination */}
                <div className="space-y-1.5 text-xs">
                  <div className={`flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>
                    <span className="truncate">{ride.pickup.name}</span>
                  </div>
                  <div className={`flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    <span className="w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
                    <span className="truncate">{ride.dropoff.name}</span>
                  </div>
                </div>

                {/* Counterpart info */}
                <div className={`pt-2 border-t flex items-center justify-between text-xs ${
                  isLight ? 'border-slate-200 text-slate-600' : 'border-slate-800/80 text-slate-400'
                }`}>
                  <div className="flex items-center gap-2">
                    <img
                      src={role === 'passenger' ? ride.driverAvatar : ride.passengerAvatar}
                      alt="Avatar"
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className={isLight ? 'text-slate-800 font-medium' : ''}>{role === 'passenger' ? ride.driverName : ride.passengerName}</span>
                  </div>

                  {ride.ratingGiven && (
                    <div className={`flex items-center gap-1 font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                      <Star className={`w-3.5 h-3.5 ${isLight ? 'fill-amber-600 text-amber-600' : 'fill-amber-400'}`} />
                      <span>{ride.ratingGiven}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
