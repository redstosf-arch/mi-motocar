import React, { useState } from 'react';
import { User, Phone, Mail, Camera, Share2, Facebook, Instagram, MessageCircle, X, Check, Award, Car, Star, Shield } from 'lucide-react';
import { UserProfile, SocialLinks, VehicleDetails, Theme } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
  theme?: Theme;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveProfile,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [avatar, setAvatar] = useState(user.avatar);
  const [bio, setBio] = useState(user.bio || '');

  // Social Links
  const [whatsapp, setWhatsapp] = useState(user.socialLinks?.whatsapp || '');
  const [facebook, setFacebook] = useState(user.socialLinks?.facebook || '');
  const [instagram, setInstagram] = useState(user.socialLinks?.instagram || '');
  const [tiktok, setTiktok] = useState(user.socialLinks?.tiktok || '');

  // Driver vehicle specs (if driver)
  const [vehicleModel, setVehicleModel] = useState(user.vehicle?.model || 'Honda Bajaj Torito 205');
  const [plateNumber, setPlateNumber] = useState(user.vehicle?.plateNumber || '7482-6B');
  const [vehicleColor, setVehicleColor] = useState(user.vehicle?.color || 'Azul con Rojo');
  const [vehiclePhoto, setVehiclePhoto] = useState(user.vehicle?.vehiclePhoto || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80');

  if (!isOpen) return null;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVehiclePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setVehiclePhoto(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    const updated: UserProfile = {
      ...user,
      name,
      phone,
      email,
      avatar,
      bio,
      socialLinks: {
        whatsapp,
        facebook,
        instagram,
        tiktok,
      },
    };

    if (user.role === 'driver' && user.vehicle) {
      updated.vehicle = {
        ...user.vehicle,
        model: vehicleModel,
        plateNumber,
        color: vehicleColor,
        vehiclePhoto,
      };
    }

    onSaveProfile(updated);
    onClose();
  };

  return (
    <div 
      id="profile-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div 
        id="profile-modal-card"
        className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto border ${
          isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-blue-500/30 text-slate-100'
        }`}
      >
        {/* Close Button */}
        <button
          id="btn-close-profile-modal"
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
            isLight ? 'text-slate-500 hover:text-slate-900 bg-slate-100' : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-red-600 rounded-2xl text-white shadow-lg shadow-blue-500/20">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`text-xl font-bold font-display ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Perfil de {user.role === 'driver' ? 'Conductor' : 'Pasajero'}
            </h3>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Personaliza tus datos, fotos y redes sociales
            </p>
          </div>
        </div>

        {/* Profile Picture Upload Section */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative group">
            <img
              src={avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'}
              alt={name}
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-full object-cover border-4 border-blue-600 shadow-xl"
            />
            <label 
              id="btn-upload-avatar"
              className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-[11px] font-semibold"
            >
              <Camera className="w-5 h-5 mb-1" />
              <span>Cambiar Foto</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
              isLight ? 'text-amber-800 bg-amber-100 border border-amber-300' : 'text-amber-400 bg-amber-400/10'
            }`}>
              <Star className={`w-3.5 h-3.5 ${isLight ? 'fill-amber-600 text-amber-600' : 'fill-amber-400'}`} />
              <span>{user.rating}</span>
            </div>
            <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>• {user.totalTrips} viajes realizados</span>
          </div>
        </div>

        {/* Basic Information Inputs */}
        <div className="space-y-4">
          <div>
            <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              Nombre Completo
            </label>
            <input
              id="input-profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none border ${
                isLight 
                  ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' 
                  : 'bg-slate-950/80 border-slate-700 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-white'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`block text-xs font-semibold mb-1 flex items-center gap-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <Phone className={`w-3.5 h-3.5 ${isLight ? 'text-blue-700' : 'text-blue-400'}`} />
                <span>Teléfono / Celular</span>
              </label>
              <input
                id="input-profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+51 987 654 321"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' 
                    : 'bg-slate-950/80 border-slate-700 text-white focus:border-blue-500'
                }`}
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1 flex items-center gap-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                <Mail className={`w-3.5 h-3.5 ${isLight ? 'text-red-700' : 'text-red-400'}`} />
                <span>Correo Electrónico</span>
              </label>
              <input
                id="input-profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' 
                    : 'bg-slate-950/80 border-slate-700 text-white focus:border-blue-500'
                }`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              Biografía / Descripción
            </label>
            <textarea
              id="input-profile-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Cuéntanos un poco sobre ti..."
              className={`w-full px-3.5 py-2 rounded-xl text-xs focus:outline-none border ${
                isLight 
                  ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600' 
                  : 'bg-slate-950/80 border-slate-700 text-white focus:border-blue-500'
              }`}
            />
          </div>

          {/* DRIVER VEHICLE DETAILS (IF DRIVER) */}
          {user.role === 'driver' && (
            <div className={`p-4 rounded-2xl space-y-3 border ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
            }`}>
              <div className={`flex items-center gap-2 text-xs font-bold ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>
                <Car className="w-4 h-4" />
                <span>Detalles y Multimedia de la Mototaxi</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-[11px] mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Marca y Modelo</label>
                  <input
                    id="input-vehicle-model"
                    type="text"
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs border ${
                      isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Placa de Rodaje</label>
                  <input
                    id="input-vehicle-plate"
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      isLight ? 'bg-white border-slate-300 text-amber-800' : 'bg-slate-900 border-slate-700 text-amber-300'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-[11px] mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Color / Distintivo</label>
                <input
                  id="input-vehicle-color"
                  type="text"
                  value={vehicleColor}
                  onChange={(e) => setVehicleColor(e.target.value)}
                  className={`w-full px-3 py-1.5 rounded-lg text-xs border ${
                    isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                  }`}
                />
              </div>

              {/* Mototaxi photo */}
              <div>
                <label className={`block text-[11px] mb-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Foto de tu Motocar</label>
                <div className="flex items-center gap-3">
                  <img
                    src={vehiclePhoto}
                    alt="Mototaxi"
                    referrerPolicy="no-referrer"
                    className={`w-16 h-12 rounded-lg object-cover border ${isLight ? 'border-slate-300' : 'border-slate-700'}`}
                  />
                  <label 
                    id="btn-upload-vehicle-photo"
                    className={`px-3 py-1.5 text-xs rounded-lg cursor-pointer border transition-colors ${
                      isLight ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300' : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                    }`}
                  >
                    <span>Subir otra foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleVehiclePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* SOCIAL MEDIA LINKS */}
          <div className={`p-4 rounded-2xl space-y-3 border ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
          }`}>
            <div className={`flex items-center gap-2 text-xs font-bold ${isLight ? 'text-red-700' : 'text-red-400'}`}>
              <Share2 className="w-4 h-4" />
              <span>Enlaces a Redes Sociales</span>
            </div>

            {/* WhatsApp */}
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/10 text-emerald-400'}`}>
                <MessageCircle className="w-4 h-4" />
              </div>
              <input
                id="input-social-whatsapp"
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="WhatsApp (ej. +51 987 654 321)"
                className={`w-full px-3 py-1.5 rounded-lg text-xs border ${
                  isLight ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400' : 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500'
                }`}
              />
            </div>

            {/* Facebook */}
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${isLight ? 'bg-blue-100 text-blue-700' : 'bg-blue-500/10 text-blue-400'}`}>
                <Facebook className="w-4 h-4" />
              </div>
              <input
                id="input-social-facebook"
                type="text"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="Perfil o link de Facebook"
                className={`w-full px-3 py-1.5 rounded-lg text-xs border ${
                  isLight ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400' : 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500'
                }`}
              />
            </div>

            {/* Instagram */}
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${isLight ? 'bg-pink-100 text-pink-700' : 'bg-pink-500/10 text-pink-400'}`}>
                <Instagram className="w-4 h-4" />
              </div>
              <input
                id="input-social-instagram"
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="Usuario o link de Instagram (@miusuario)"
                className={`w-full px-3 py-1.5 rounded-lg text-xs border ${
                  isLight ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400' : 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500'
                }`}
              />
            </div>

            {/* TikTok */}
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${isLight ? 'bg-purple-100 text-purple-700' : 'bg-purple-500/10 text-purple-400'}`}>
                <Share2 className="w-4 h-4" />
              </div>
              <input
                id="input-social-tiktok"
                type="text"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="Perfil o usuario de TikTok (@mototaxista)"
                className={`w-full px-3 py-1.5 rounded-lg text-xs border ${
                  isLight ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400' : 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          id="btn-save-profile"
          onClick={handleSave}
          className="w-full mt-6 py-3 bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-500 hover:to-red-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          <span>Guardar Cambios</span>
        </button>
      </div>
    </div>
  );
};
