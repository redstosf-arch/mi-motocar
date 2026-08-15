import React, { useState, useEffect } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Volume2, MessageSquare, ShieldCheck, User } from 'lucide-react';
import { UserProfile, VehicleDetails, Theme } from '../types';
import { startPhoneRingTone, stopPhoneRingTone } from '../utils/audio';

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: {
    name: string;
    phone: string;
    avatar: string;
    rating: number;
    vehicle?: VehicleDetails;
    whatsapp?: string;
  };
  callerRole: 'passenger' | 'driver';
  theme?: Theme;
}

export const CallModal: React.FC<CallModalProps> = ({
  isOpen,
  onClose,
  targetUser,
  callerRole,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const [callStatus, setCallStatus] = useState<'calling' | 'connected' | 'ended'>('calling');
  const [callDuration, setCallDuration] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeaker, setIsSpeaker] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) {
      setCallStatus('calling');
      setCallDuration(0);
      stopPhoneRingTone();
      return;
    }

    // Start simulated ringing tone
    startPhoneRingTone();
    setCallStatus('calling');
    setCallDuration(0);

    // Simulate driver answering after 3.2 seconds
    const answerTimer = setTimeout(() => {
      stopPhoneRingTone();
      setCallStatus('connected');
    }, 3200);

    return () => {
      clearTimeout(answerTimer);
      stopPhoneRingTone();
    };
  }, [isOpen]);

  // Duration timer
  useEffect(() => {
    let interval: number;
    if (callStatus === 'connected') {
      interval = window.setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  const handleEndCall = () => {
    stopPhoneRingTone();
    setCallStatus('ended');
    setTimeout(() => {
      onClose();
    }, 800);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div 
      id="call-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div 
        id="call-modal-card"
        className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center relative overflow-hidden border ${
          isLight 
            ? 'bg-white border-slate-300 text-slate-900 shadow-blue-500/10' 
            : 'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-blue-500/30 text-white'
        }`}
      >
        {/* Animated background glow */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Security badge */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs mb-6 border ${
          isLight 
            ? 'bg-blue-50 border-blue-200 text-blue-800' 
            : 'bg-blue-500/10 border-blue-500/20 text-blue-300'
        }`}>
          <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
          <span>Llamada Segura Mi Motocar</span>
        </div>

        {/* Avatar with pulse ring */}
        <div className="relative mb-5">
          {callStatus === 'calling' && (
            <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-60"></div>
          )}
          <img
            src={targetUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'}
            alt={targetUser.name}
            referrerPolicy="no-referrer"
            className={`w-28 h-28 rounded-full object-cover border-4 shadow-xl ${
              isLight ? 'border-blue-600 shadow-blue-200' : 'border-slate-800'
            }`}
          />
        </div>

        {/* Target name & info */}
        <h3 className={`text-2xl font-bold font-display tracking-tight mb-1 ${
          isLight ? 'text-slate-900' : 'text-white'
        }`}>
          {targetUser.name}
        </h3>
        
        {targetUser.vehicle && (
          <p className={`text-xs font-medium mb-1 ${isLight ? 'text-blue-700 font-semibold' : 'text-blue-400'}`}>
            {targetUser.vehicle.model} • Placa: {targetUser.vehicle.plateNumber}
          </p>
        )}

        <p className={`text-sm mb-3 ${isLight ? 'text-slate-600 font-medium' : 'text-slate-400'}`}>
          {targetUser.phone}
        </p>

        {/* Call status / timer */}
        <div className="mb-8">
          {callStatus === 'calling' && (
            <span className={`text-sm font-medium animate-pulse ${
              isLight ? 'text-amber-700 font-bold' : 'text-amber-400'
            }`}>
              Llamando al chofer...
            </span>
          )}
          {callStatus === 'connected' && (
            <div className="flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className={`text-lg font-mono font-semibold ${
                isLight ? 'text-emerald-700' : 'text-emerald-400'
              }`}>
                {formatTimer(callDuration)}
              </span>
            </div>
          )}
          {callStatus === 'ended' && (
            <span className="text-sm font-medium text-red-500">
              Llamada finalizada
            </span>
          )}
        </div>

        {/* Mid Action Buttons */}
        <div className="grid grid-cols-3 gap-4 w-full mb-8">
          <button
            id="btn-call-mute"
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3.5 rounded-2xl flex flex-col items-center gap-1.5 transition-all ${
              isMuted 
                ? 'bg-red-500/20 text-red-500 border border-red-500/30' 
                : isLight 
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200' 
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
            }`}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            <span className="text-[11px] font-medium">{isMuted ? 'Silenciado' : 'Mute'}</span>
          </button>

          <button
            id="btn-call-speaker"
            onClick={() => setIsSpeaker(!isSpeaker)}
            className={`p-3.5 rounded-2xl flex flex-col items-center gap-1.5 transition-all ${
              isSpeaker 
                ? isLight 
                  ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                  : 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                : isLight 
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200' 
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <Volume2 className="w-5 h-5" />
            <span className="text-[11px] font-medium">Altavoz</span>
          </button>

          <a
            id="btn-call-whatsapp"
            href={`https://wa.me/${targetUser.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hola, soy tu pasajero de Mi Motocar.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`p-3.5 rounded-2xl flex flex-col items-center gap-1.5 transition-all border ${
              isLight 
                ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-300' 
                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border-emerald-500/30'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[11px] font-medium">WhatsApp</span>
          </a>
        </div>

        {/* Hang up button */}
        <button
          id="btn-end-call"
          onClick={handleEndCall}
          className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-red-600/40 transition-all cursor-pointer"
        >
          <PhoneOff className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
};
