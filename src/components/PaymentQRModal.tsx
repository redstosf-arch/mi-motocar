import React, { useState } from 'react';
import { QrCode, Upload, Copy, Check, X, Smartphone, CreditCard, ShieldCheck, Download, AlertCircle } from 'lucide-react';
import { PaymentQRInfo, UserProfile, Theme } from '../types';

interface PaymentQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDriverEditMode?: boolean;
  driver?: UserProfile;
  onSaveDriverQR?: (qrInfo: PaymentQRInfo) => void;
  fareAmount?: number;
  tipAmount?: number;
  currency?: string;
  onPaymentConfirmed?: () => void;
  theme?: Theme;
}

export const PaymentQRModal: React.FC<PaymentQRModalProps> = ({
  isOpen,
  onClose,
  isDriverEditMode = false,
  driver,
  onSaveDriverQR,
  fareAmount,
  tipAmount = 0,
  currency = 'S/.',
  onPaymentConfirmed,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const [bankName, setBankName] = useState(driver?.paymentQR?.bankName || 'Yape / Plin');
  const [accountHolder, setAccountHolder] = useState(driver?.paymentQR?.accountHolder || driver?.name || '');
  const [yapePlinPhone, setYapePlinPhone] = useState(driver?.paymentQR?.yapePlinPhone || driver?.phone || '');
  const [accountNumber, setAccountNumber] = useState(driver?.paymentQR?.accountNumber || '');
  const [qrImageUrl, setQrImageUrl] = useState(
    driver?.paymentQR?.qrImageUrl || 
    `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=YAPE_MIMOTOCAR_${driver?.phone || '972889123'}`
  );
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSuccessToast, setIsSuccessToast] = useState(false);

  if (!isOpen) return null;

  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setQrImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (onSaveDriverQR) {
      onSaveDriverQR({
        enabled: true,
        bankName,
        accountHolder,
        yapePlinPhone,
        accountNumber,
        qrImageUrl,
        instructions: `Transferir o escanear para pagar ${currency} ${fareAmount || ''}`
      });
      setIsSuccessToast(true);
      setTimeout(() => {
        setIsSuccessToast(false);
        onClose();
      }, 1000);
    }
  };

  return (
    <div 
      id="payment-qr-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div 
        id="payment-qr-card"
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto border ${
          isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-blue-500/30 text-slate-100'
        }`}
      >
        {/* Close Button */}
        <button
          id="btn-close-qr-modal"
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
            isLight ? 'text-slate-500 hover:text-slate-900 bg-slate-100' : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-red-600 rounded-2xl text-white shadow-lg shadow-blue-500/20">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`text-xl font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isDriverEditMode ? 'Gestionar mi QR de Cobro' : 'Pagar con QR Directo'}
            </h3>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {isDriverEditMode 
                ? 'Sube tu código QR de Yape, Plin o tu banco' 
                : 'Escanea o transfiere el monto exacto'}
            </p>
          </div>
        </div>

        {/* DRIVER EDIT MODE */}
        {isDriverEditMode ? (
          <div className="space-y-4">
            {/* Current QR Preview & Upload */}
            <div className={`flex flex-col items-center p-4 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
              <div className="w-48 h-48 bg-white p-2.5 rounded-2xl shadow-inner mb-3 flex items-center justify-center overflow-hidden border border-slate-200">
                <img
                  src={qrImageUrl}
                  alt="QR de Cobro"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <label 
                id="btn-upload-qr-file"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer shadow transition-all active:scale-95"
              >
                <Upload className="w-4 h-4" />
                <span>Subir Imagen de mi QR (Yape/Plin)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Bank / App Name */}
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Billetera o Banco
              </label>
              <input
                id="input-qr-bankname"
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Ej. Yape / Plin / BCP / Interbank"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none border ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' : 'bg-slate-950/80 border-slate-700 text-white focus:border-blue-500'
                }`}
              />
            </div>

            {/* Holder Name */}
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Nombre del Titular
              </label>
              <input
                id="input-qr-holder"
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                placeholder="Nombre completo que aparece en el QR"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none border ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' : 'bg-slate-950/80 border-slate-700 text-white focus:border-blue-500'
                }`}
              />
            </div>

            {/* Yape / Plin Phone */}
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Número para Yape / Plin
              </label>
              <input
                id="input-qr-phone"
                type="text"
                value={yapePlinPhone}
                onChange={(e) => setYapePlinPhone(e.target.value)}
                placeholder="Ej. 987 654 321"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none border ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' : 'bg-slate-950/80 border-slate-700 text-white focus:border-blue-500'
                }`}
              />
            </div>

            {/* Account Number (Optional) */}
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Número de Cuenta o CCI (Opcional)
              </label>
              <input
                id="input-qr-account-number"
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Ej. 191-12345678-0-99"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none border ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' : 'bg-slate-950/80 border-slate-700 text-white focus:border-blue-500'
                }`}
              />
            </div>

            <button
              id="btn-save-driver-qr"
              onClick={handleSave}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-500 hover:to-red-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all cursor-pointer mt-2"
            >
              Guardar Configuración de QR
            </button>
          </div>
        ) : (
          /* PASSENGER VIEW QR MODE */
          <div className="space-y-4">
            {/* Amount Banner */}
            {fareAmount !== undefined && (
              <div className={`p-3.5 rounded-2xl border space-y-1.5 ${
                isLight ? 'bg-blue-50 border-blue-200' : 'bg-blue-500/10 border-blue-500/30'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className={`text-xs font-medium ${isLight ? 'text-blue-800' : 'text-blue-300'}`}>Monto total a transferir:</span>
                    <p className={`text-2xl font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {currency} {(fareAmount + tipAmount).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Chofer:</span>
                    <p className={`text-sm font-semibold ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>{driver?.name}</p>
                  </div>
                </div>

                {tipAmount > 0 && (
                  <div className={`pt-1.5 border-t flex items-center justify-between text-xs font-medium ${
                    isLight ? 'border-blue-200 text-blue-900' : 'border-blue-500/20 text-blue-300'
                  }`}>
                    <span>Carrera: {currency} {fareAmount.toFixed(2)}</span>
                    <span className="text-amber-500 font-bold">+ Propina: {currency} {tipAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>
            )}

            {/* QR Display */}
            <div className={`flex flex-col items-center p-4 rounded-2xl border shadow-inner ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'
            }`}>
              <div className="w-52 h-52 bg-white p-3 rounded-2xl shadow-lg flex items-center justify-center mb-3 border border-slate-200">
                <img
                  src={driver?.paymentQR?.qrImageUrl || qrImageUrl}
                  alt="QR Chofer"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className={`flex items-center gap-2 text-xs font-medium ${isLight ? 'text-emerald-700 font-bold' : 'text-emerald-400'}`}>
                <ShieldCheck className="w-4 h-4" />
                <span>QR Verificado de {driver?.paymentQR?.bankName || 'Yape / Plin'}</span>
              </div>
            </div>

            {/* Quick Data Copy Cards */}
            <div className="space-y-2 text-xs">
              {/* Titular */}
              <div className={`flex items-center justify-between p-3 rounded-xl border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-800/60 border-slate-700/60'
              }`}>
                <div>
                  <span className={`block text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Titular de la cuenta:</span>
                  <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {driver?.paymentQR?.accountHolder || driver?.name}
                  </span>
                </div>
                <button
                  id="btn-copy-holder"
                  onClick={() => handleCopy(driver?.paymentQR?.accountHolder || driver?.name || '', 'holder')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isLight ? 'text-blue-600 hover:bg-slate-200' : 'text-blue-400 hover:text-blue-300 hover:bg-slate-700'
                  }`}
                >
                  {copiedField === 'holder' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Phone */}
              <div className={`flex items-center justify-between p-3 rounded-xl border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-800/60 border-slate-700/60'
              }`}>
                <div>
                  <span className={`block text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Número para Yape/Plin:</span>
                  <span className={`font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {driver?.paymentQR?.yapePlinPhone || driver?.phone}
                  </span>
                </div>
                <button
                  id="btn-copy-phone"
                  onClick={() => handleCopy(driver?.paymentQR?.yapePlinPhone || driver?.phone || '', 'phone')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isLight ? 'text-blue-600 hover:bg-slate-200' : 'text-blue-400 hover:text-blue-300 hover:bg-slate-700'
                  }`}
                >
                  {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Payment Action */}
            <button
              id="btn-confirm-qr-paid"
              onClick={() => {
                if (onPaymentConfirmed) onPaymentConfirmed();
                onClose();
              }}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              <span>Ya transferí / Pagar con QR</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
