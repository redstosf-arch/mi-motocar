import React, { useState } from 'react';
import { Sliders, X, DollarSign, Check, Info, TrendingUp, CloudRain, Moon } from 'lucide-react';
import { DriverRates, Theme } from '../types';

interface TariffsModalProps {
  isOpen: boolean;
  onClose: () => void;
  rates: DriverRates;
  onSaveRates: (newRates: DriverRates) => void;
  theme?: Theme;
}

export const TariffsModal: React.FC<TariffsModalProps> = ({
  isOpen,
  onClose,
  rates,
  onSaveRates,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const [baseFare, setBaseFare] = useState<number>(rates.baseFare);
  const [perKm, setPerKm] = useState<number>(rates.perKm);
  const [minFare, setMinFare] = useState<number>(rates.minFare);
  const [nightSurcharge, setNightSurcharge] = useState<number>(rates.nightSurcharge);
  const [rainSurcharge, setRainSurcharge] = useState<number>(rates.rainSurcharge);
  const [currency, setCurrency] = useState<string>(rates.currency || 'S/.');

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveRates({
      baseFare,
      perKm,
      minFare,
      nightSurcharge,
      rainSurcharge,
      currency,
    });
    onClose();
  };

  // Sample estimation calculations for preview
  const calcFare = (km: number) => {
    const raw = baseFare + km * perKm;
    return Math.max(minFare, raw).toFixed(2);
  };

  return (
    <div 
      id="tariffs-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div 
        id="tariffs-modal-card"
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto border ${
          isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-blue-500/30 text-slate-100'
        }`}
      >
        {/* Close Button */}
        <button
          id="btn-close-tariffs-modal"
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
            isLight ? 'text-slate-500 hover:text-slate-900 bg-slate-100' : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-red-600 rounded-2xl text-white shadow-lg shadow-blue-500/20">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`text-xl font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Modificar Mis Tarifas
            </h3>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Ajusta tus precios de mototaxi según tu criterio
            </p>
          </div>
        </div>

        {/* Currency selection */}
        <div className="mb-4">
          <label className={`block text-xs font-medium mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            Moneda
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['S/.', '$', 'R$'].map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`py-1.5 text-xs font-bold rounded-xl border transition-all ${
                  currency === curr
                    ? 'bg-blue-600 border-blue-400 text-white'
                    : isLight
                    ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs */}
        <div className="space-y-4">
          {/* Base Fare */}
          <div className={`p-3.5 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>Tarifa Base (Arranque)</span>
              <span className={`text-xs font-mono font-bold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                {currency} {baseFare.toFixed(2)}
              </span>
            </div>
            <input
              id="slider-base-fare"
              type="range"
              min="1.00"
              max="10.00"
              step="0.50"
              value={baseFare}
              onChange={(e) => setBaseFare(parseFloat(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Costo inicial al subir el pasajero</span>
          </div>

          {/* Per Km */}
          <div className={`p-3.5 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>Precio por Kilómetro</span>
              <span className={`text-xs font-mono font-bold ${isLight ? 'text-red-700' : 'text-red-400'}`}>
                {currency} {perKm.toFixed(2)} / km
              </span>
            </div>
            <input
              id="slider-per-km"
              type="range"
              min="0.50"
              max="5.00"
              step="0.25"
              value={perKm}
              onChange={(e) => setPerKm(parseFloat(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
            <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Calculado según la distancia del GPS</span>
          </div>

          {/* Minimum Fare */}
          <div className={`p-3.5 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className={`text-xs font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>Carrera Mínima</span>
              <span className={`text-xs font-mono font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                {currency} {minFare.toFixed(2)}
              </span>
            </div>
            <input
              id="slider-min-fare"
              type="range"
              min="2.00"
              max="8.00"
              step="0.50"
              value={minFare}
              onChange={(e) => setMinFare(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Monto mínimo a cobrar por cualquier trayecto corto</span>
          </div>

          {/* Surcharges (Night & Rain) */}
          <div className="grid grid-cols-2 gap-3">
            <div className={`p-3 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
              <div className={`flex items-center gap-1.5 text-xs font-medium mb-1 ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>
                <Moon className="w-3.5 h-3.5" />
                <span>Noche (20:00+)</span>
              </div>
              <input
                id="input-night-surcharge"
                type="number"
                step="0.5"
                value={nightSurcharge}
                onChange={(e) => setNightSurcharge(parseFloat(e.target.value) || 0)}
                className={`w-full px-2.5 py-1.5 rounded-xl text-xs font-bold focus:outline-none border ${
                  isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
            </div>

            <div className={`p-3 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
              <div className={`flex items-center gap-1.5 text-xs font-medium mb-1 ${isLight ? 'text-cyan-800' : 'text-cyan-400'}`}>
                <CloudRain className="w-3.5 h-3.5" />
                <span>Lluvia / Clima</span>
              </div>
              <input
                id="input-rain-surcharge"
                type="number"
                step="0.5"
                value={rainSurcharge}
                onChange={(e) => setRainSurcharge(parseFloat(e.target.value) || 0)}
                className={`w-full px-2.5 py-1.5 rounded-xl text-xs font-bold focus:outline-none border ${
                  isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
            </div>
          </div>

          {/* Live Preview Box */}
          <div className={`p-3.5 rounded-2xl border ${
            isLight 
              ? 'bg-blue-50/80 border-blue-200' 
              : 'bg-gradient-to-r from-blue-950/50 to-red-950/50 border-blue-500/20'
          }`}>
            <div className={`flex items-center gap-1.5 text-xs font-semibold mb-2 ${isLight ? 'text-blue-800' : 'text-blue-300'}`}>
              <TrendingUp className="w-4 h-4" />
              <span>Simulación de cobros a pasajeros:</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className={`p-2 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/80 border-slate-800'}`}>
                <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>1.5 km (Cerca)</span>
                <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{currency} {calcFare(1.5)}</span>
              </div>
              <div className={`p-2 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/80 border-slate-800'}`}>
                <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>3.0 km (Medio)</span>
                <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{currency} {calcFare(3.0)}</span>
              </div>
              <div className={`p-2 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/80 border-slate-800'}`}>
                <span className={`text-[10px] block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>5.0 km (Largo)</span>
                <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{currency} {calcFare(5.0)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          id="btn-save-tariffs"
          onClick={handleSave}
          className="w-full mt-5 py-3 bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-500 hover:to-red-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          <span>Guardar Nuevas Tarifas</span>
        </button>
      </div>
    </div>
  );
};
