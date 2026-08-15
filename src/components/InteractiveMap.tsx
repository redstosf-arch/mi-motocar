import React, { useState, useEffect, useRef } from 'react';
import { LocationPoint, UserProfile, ActiveRide, Theme } from '../types';
import { 
  Navigation, 
  Plus, 
  Minus, 
  Compass, 
  MapPin, 
  Sparkles, 
  Maximize2, 
  Minimize2, 
  X,
  Layers,
  Bike,
  LocateFixed
} from 'lucide-react';

interface InteractiveMapProps {
  pickup: LocationPoint;
  dropoff?: LocationPoint | null;
  drivers: UserProfile[];
  activeRide?: ActiveRide | null;
  onSelectLocation?: (point: LocationPoint, type: 'pickup' | 'dropoff') => void;
  userRole: 'passenger' | 'driver';
  currentDriver?: UserProfile;
  theme?: Theme;
}

// Map center coordinate references
const BASE_LAT = -12.046374;
const BASE_LNG = -77.042793;

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  pickup,
  dropoff,
  drivers,
  activeRide,
  onSelectLocation,
  userRole,
  currentDriver,
  theme = 'dark',
}) => {
  const isLight = theme === 'light';
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [simulatedDriverPos, setSimulatedDriverPos] = useState<{ x: number; y: number; angle: number }>({
    x: 280,
    y: 220,
    angle: 45
  });

  const containerRef = useRef<HTMLDivElement>(null);

  // Exit fullscreen on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullScreen]);

  // Convert lat/lng to SVG local coordinate points (500x500 base box)
  const toScreenCoords = (lat: number, lng: number) => {
    const scale = 7000;
    const x = 250 + (lng - BASE_LNG) * scale;
    const y = 250 - (lat - BASE_LAT) * scale;
    return { x, y };
  };

  const pickupPos = toScreenCoords(pickup.lat, pickup.lng);
  const dropoffPos = dropoff ? toScreenCoords(dropoff.lat, dropoff.lng) : null;

  // Real-time animated driver tracking along ride progress
  useEffect(() => {
    if (!activeRide) return;

    let animFrame: number;
    let progress = 0;
    const isArriving = activeRide.status === 'driver_arriving' || activeRide.status === 'driver_assigned';
    const isInProgress = activeRide.status === 'in_progress';

    const start = isArriving 
      ? { x: pickupPos.x - 70, y: pickupPos.y + 60 }
      : pickupPos;
    
    const target = isArriving 
      ? pickupPos 
      : (dropoffPos || { x: pickupPos.x + 90, y: pickupPos.y - 80 });

    const animateMovement = () => {
      progress += 0.003;
      if (progress > 1) progress = 1;

      // Bezier curve interpolation
      const midX = (start.x + target.x) / 2 + 25;
      const midY = (start.y + target.y) / 2 - 15;

      const t = progress;
      const curX = Math.pow(1 - t, 2) * start.x + 2 * (1 - t) * t * midX + Math.pow(t, 2) * target.x;
      const curY = Math.pow(1 - t, 2) * start.y + 2 * (1 - t) * t * midY + Math.pow(t, 2) * target.y;

      // Next delta for angle
      const nextT = Math.min(1, t + 0.02);
      const nextX = Math.pow(1 - nextT, 2) * start.x + 2 * (1 - nextT) * nextT * midX + Math.pow(nextT, 2) * target.x;
      const nextY = Math.pow(1 - nextT, 2) * start.y + 2 * (1 - nextT) * nextT * midY + Math.pow(nextT, 2) * target.y;

      const angle = (Math.atan2(nextY - curY, nextX - curX) * 180) / Math.PI + 90;

      setSimulatedDriverPos({ x: curX, y: curY, angle });

      if (progress < 1) {
        animFrame = requestAnimationFrame(animateMovement);
      }
    };

    if (isArriving || isInProgress) {
      animFrame = requestAnimationFrame(animateMovement);
    }

    return () => cancelAnimationFrame(animFrame);
  }, [activeRide?.status, pickup.lat, pickup.lng, dropoff?.lat, dropoff?.lng]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - pan.x, y: e.touches[0].clientY - pan.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    setPan({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y
    });
  };

  const handleTouchEnd = () => setIsDragging(false);

  const resetView = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  // Generate route path between pickup and dropoff
  const getRoutePath = () => {
    if (!dropoffPos) return '';
    const midX = (pickupPos.x + dropoffPos.x) / 2 + 20;
    const midY = (pickupPos.y + dropoffPos.y) / 2 - 15;
    return `M ${pickupPos.x} ${pickupPos.y} Q ${midX} ${midY} ${dropoffPos.x} ${dropoffPos.y}`;
  };

  return (
    <div 
      id="interactive-map-container"
      ref={containerRef}
      className={`relative select-none cursor-grab active:cursor-grabbing touch-none transition-all duration-300 ${
        isFullScreen
          ? 'fixed inset-0 z-50 w-screen h-screen overflow-hidden'
          : 'w-full h-full min-h-[360px] overflow-hidden'
      } ${
        isLight ? 'bg-slate-100' : 'bg-slate-900'
      }`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Fullscreen Navigation Top Bar Overlay */}
      {isFullScreen && (
        <div className={`absolute top-0 inset-x-0 z-30 p-3 sm:p-4 backdrop-blur-md border-b flex items-center justify-between shadow-xl animate-in slide-in-from-top-4 duration-200 ${
          isLight ? 'bg-white/95 border-slate-200 text-slate-900' : 'bg-slate-950/95 border-slate-800 text-white'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 text-white shadow-md">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold font-display leading-tight">
                  Navegación GPS Mototaxi en Pantalla Completa
                </h3>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                  GPS ACTIVO
                </span>
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {activeRide 
                  ? `En viaje: ${activeRide.pickup.name} ➔ ${activeRide.dropoff.name}` 
                  : 'Monitoreo en tiempo real de mototaxis y calles'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-exit-fullscreen"
              onClick={() => setIsFullScreen(false)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md border transition-all active:scale-95 cursor-pointer ${
                isLight 
                  ? 'bg-slate-900 text-white hover:bg-slate-800 border-slate-900' 
                  : 'bg-white text-slate-900 hover:bg-slate-100 border-white'
              }`}
            >
              <Minimize2 className="w-4 h-4" />
              <span className="hidden sm:inline">Salir de Pantalla Completa</span>
              <span className="sm:hidden">Salir</span>
            </button>
          </div>
        </div>
      )}
      {/* City Background Texture & Street Grid */}
      <svg
        id="map-svg-canvas"
        viewBox="0 0 500 500"
        className="w-full h-full object-cover transition-transform duration-75 ease-out"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center'
        }}
      >
        <defs>
          {/* Blue-Red Gradient for Route */}
          <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="50%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>

          {/* Pulse Glow Filters */}
          <filter id="glowBlue" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glowRed" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          
          <pattern id="streetGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <rect width="60" height="60" fill={isLight ? '#F1F5F9' : '#0F172A'} />
            {/* City blocks */}
            <rect 
              x="6" 
              y="6" 
              width="48" 
              height="48" 
              rx="4" 
              fill={isLight ? '#FFFFFF' : '#1E293B'} 
              stroke={isLight ? '#E2E8F0' : 'none'}
              strokeWidth="1"
              opacity={isLight ? '1' : '0.85'} 
            />
            {/* Secondary roads */}
            <line x1="0" y1="30" x2="60" y2="30" stroke={isLight ? '#CBD5E1' : '#334155'} strokeWidth="1.5" />
            <line x1="30" y1="0" x2="30" y2="60" stroke={isLight ? '#CBD5E1' : '#334155'} strokeWidth="1.5" />
          </pattern>
        </defs>

        {/* Map Base Canvas with Street Blocks */}
        <rect width="500" height="500" fill="url(#streetGrid)" />

        {/* Main City Avenues / Arteries */}
        {/* Horizontal Main Avenues */}
        <path d="M 0 140 L 500 140" stroke={isLight ? '#94A3B8' : '#475569'} strokeWidth="14" strokeLinecap="round" />
        <path d="M 0 140 L 500 140" stroke={isLight ? '#CBD5E1' : '#64748B'} strokeWidth="10" strokeLinecap="round" />
        <path d="M 0 140 L 500 140" stroke={isLight ? '#475569' : '#F8FAFC'} strokeWidth="1.5" strokeDasharray="6 8" />

        <path d="M 0 320 L 500 320" stroke={isLight ? '#94A3B8' : '#475569'} strokeWidth="16" strokeLinecap="round" />
        <path d="M 0 320 L 500 320" stroke={isLight ? '#CBD5E1' : '#64748B'} strokeWidth="12" strokeLinecap="round" />
        <path d="M 0 320 L 500 320" stroke={isLight ? '#475569' : '#F8FAFC'} strokeWidth="2" strokeDasharray="8 8" />

        {/* Vertical Main Avenues */}
        <path d="M 170 0 L 170 500" stroke={isLight ? '#94A3B8' : '#475569'} strokeWidth="14" strokeLinecap="round" />
        <path d="M 170 0 L 170 500" stroke={isLight ? '#CBD5E1' : '#64748B'} strokeWidth="10" strokeLinecap="round" />
        <path d="M 170 0 L 170 500" stroke={isLight ? '#475569' : '#F8FAFC'} strokeWidth="1.5" strokeDasharray="6 8" />

        <path d="M 360 0 L 360 500" stroke={isLight ? '#94A3B8' : '#475569'} strokeWidth="14" strokeLinecap="round" />
        <path d="M 360 0 L 360 500" stroke={isLight ? '#CBD5E1' : '#64748B'} strokeWidth="10" strokeLinecap="round" />
        <path d="M 360 0 L 360 500" stroke={isLight ? '#475569' : '#F8FAFC'} strokeWidth="1.5" strokeDasharray="6 8" />

        {/* Diagonal Boulevard with Greenery */}
        <path d="M 40 480 Q 250 250 460 40" stroke={isLight ? '#64748B' : '#334155'} strokeWidth="18" fill="none" />
        <path d="M 40 480 Q 250 250 460 40" stroke={isLight ? '#94A3B8' : '#475569'} strokeWidth="12" fill="none" />
        <path d="M 40 480 Q 250 250 460 40" stroke={isLight ? '#FFFFFF' : '#CBD5E1'} strokeWidth="1.5" strokeDasharray="6 6" fill="none" />

        {/* Central Park / Plaza green area */}
        <rect 
          x="210" 
          y="210" 
          width="80" 
          height="80" 
          rx="10" 
          fill={isLight ? '#DCFCE7' : '#064E3B'} 
          opacity={isLight ? '0.9' : '0.6'} 
          stroke={isLight ? '#16A34A' : '#059669'} 
          strokeWidth="2" 
        />
        <circle cx="250" cy="250" r="14" fill={isLight ? '#22C55E' : '#047857'} />
        <text x="250" y="254" fill={isLight ? '#064E3B' : '#6EE7B7'} fontSize="8" fontWeight="bold" textAnchor="middle">PLAZA</text>

        {/* Commercial Market Zone */}
        <rect 
          x="80" 
          y="200" 
          width="60" 
          height="50" 
          rx="6" 
          fill={isLight ? '#DBEAFE' : '#1E3A8A'} 
          opacity={isLight ? '0.9' : '0.4'} 
          stroke={isLight ? '#2563EB' : '#3B82F6'} 
          strokeWidth="1.5" 
        />
        <text x="110" y="228" fill={isLight ? '#1E40AF' : '#93C5FD'} fontSize="7" fontWeight="bold" textAnchor="middle">MERCADO</text>

        {/* Hospital Zone */}
        <rect 
          x="380" 
          y="220" 
          width="60" 
          height="50" 
          rx="6" 
          fill={isLight ? '#FEE2E2' : '#7F1D1D'} 
          opacity={isLight ? '0.9' : '0.4'} 
          stroke={isLight ? '#DC2626' : '#EF4444'} 
          strokeWidth="1.5" 
        />
        <text x="410" y="248" fill={isLight ? '#991B1B' : '#FCA5A5'} fontSize="7" fontWeight="bold" textAnchor="middle">HOSPITAL</text>

        {/* Route Path (Pickup to Dropoff) */}
        {dropoffPos && (
          <g>
            {/* Outer Glow Route */}
            <path
              d={getRoutePath()}
              fill="none"
              stroke="url(#routeGradient)"
              strokeWidth={isLight ? "8" : "7"}
              strokeLinecap="round"
              opacity="0.9"
              filter="url(#glowBlue)"
            />
            {/* Animated Dashes Route */}
            <path
              d={getRoutePath()}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeDasharray="8 8"
              strokeLinecap="round"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="0;-64"
                dur="1.8s"
                repeatCount="indefinite"
              />
            </path>
          </g>
        )}

        {/* Nearby Available Mototaxi Drivers (When not in ride) */}
        {!activeRide && drivers.map((driver, idx) => {
          const coords = toScreenCoords(
            driver.currentLat || BASE_LAT + (idx - 1.5) * 0.005,
            driver.currentLng || BASE_LNG + (idx % 2 === 0 ? 0.004 : -0.004)
          );

          return (
            <g key={driver.id} transform={`translate(${coords.x}, ${coords.y})`}>
              {/* Pulse Radar around driver */}
              <circle cx="0" cy="0" r="16" fill="#2563EB" opacity={isLight ? "0.3" : "0.25"}>
                <animate attributeName="r" values="10;26;10" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.4;0;0.4" dur="2.4s" repeatCount="indefinite" />
              </circle>

              {/* Mototaxi 3-Wheeler Vector Graphic */}
              <g transform="scale(0.85)">
                {/* Vehicle Shadow */}
                <ellipse cx="0" cy="2" rx="14" ry="10" fill="#000000" opacity="0.5" />
                {/* Cabin Roof - Blue and Red Theme */}
                <rect x="-10" y="-12" width="20" height="24" rx="5" fill="#1D4ED8" stroke="#DC2626" strokeWidth="2" />
                {/* Windshield */}
                <path d="M -7 -10 L 7 -10 L 5 -3 L -5 -3 Z" fill="#93C5FD" opacity="0.9" />
                {/* Front Wheel */}
                <rect x="-2.5" y="-16" width="5" height="6" rx="2" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.8" />
                {/* Rear Wheels */}
                <rect x="-13" y="4" width="4" height="7" rx="1.5" fill="#0F172A" />
                <rect x="9" y="4" width="4" height="7" rx="1.5" fill="#0F172A" />
                {/* Headlight beam */}
                <polygon points="0,-16 -12,-38 12,-38" fill="#FEF08A" opacity="0.4" />
              </g>

              {/* Driver Plate & Rating Tag */}
              <rect 
                x="-24" 
                y="-30" 
                width="48" 
                height="14" 
                rx="4" 
                fill={isLight ? '#FFFFFF' : '#0F172A'} 
                stroke={isLight ? '#2563EB' : '#3B82F6'} 
                strokeWidth="1.2" 
              />
              <text 
                x="0" 
                y="-20" 
                fill={isLight ? '#0F172A' : '#F8FAFC'} 
                fontSize="7" 
                fontWeight="bold" 
                textAnchor="middle"
              >
                ★ {driver.rating} • {driver.vehicle?.plateNumber?.split('-')[0] || 'MOTO'}
              </text>
            </g>
          );
        })}

        {/* Simulated Active Driver Mototaxi on the Move */}
        {activeRide && (
          <g transform={`translate(${simulatedDriverPos.x}, ${simulatedDriverPos.y}) rotate(${simulatedDriverPos.angle})`}>
            {/* Glowing Action Wave */}
            <circle cx="0" cy="0" r="22" fill="#DC2626" opacity="0.35">
              <animate attributeName="r" values="14;32;14" dur="1.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0;0.5" dur="1.5s" repeatCount="indefinite" />
            </circle>

            {/* Active Mototaxi */}
            <g transform="scale(1.1)">
              <ellipse cx="0" cy="2" rx="15" ry="11" fill="#000000" opacity="0.6" />
              {/* Roof with Blue / Red Mototaxi livery */}
              <rect x="-11" y="-13" width="22" height="26" rx="6" fill="#2563EB" stroke="#DC2626" strokeWidth="2.5" />
              {/* Windshield */}
              <path d="M -8 -11 L 8 -11 L 6 -3 L -6 -3 Z" fill="#BAE6FD" />
              {/* Front Wheel */}
              <rect x="-3" y="-18" width="6" height="7" rx="2" fill="#020617" stroke="#FFFFFF" strokeWidth="1" />
              {/* Rear Wheels */}
              <rect x="-14" y="4" width="4.5" height="8" rx="2" fill="#020617" />
              <rect x="9.5" y="4" width="4.5" height="8" rx="2" fill="#020617" />
              {/* Active Light Beam */}
              <polygon points="0,-18 -16,-45 16,-45" fill="#FEF08A" opacity="0.5" />
            </g>

            {/* Active Driver Banner */}
            <g transform={`rotate(${-simulatedDriverPos.angle})`}>
              <rect x="-32" y="-38" width="64" height="16" rx="5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="0" y="-27" fill="#FFFFFF" fontSize="8" fontWeight="bold" textAnchor="middle">
                {activeRide.driverVehicle.plateNumber}
              </text>
            </g>
          </g>
        )}

        {/* Pickup Pin Marker (Blue Theme) */}
        <g transform={`translate(${pickupPos.x}, ${pickupPos.y})`}>
          {/* Pulsing Radar Ring */}
          <circle cx="0" cy="0" r="24" fill="#2563EB" opacity={isLight ? "0.3" : "0.2"}>
            <animate attributeName="r" values="12;34;12" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
          </circle>
          
          {/* Pin Graphic */}
          <ellipse cx="0" cy="4" rx="8" ry="4" fill="#000000" opacity="0.4" />
          <path
            d="M 0 -24 C -9 -24 -12 -15 0 0 C 12 -15 9 -24 0 -24 Z"
            fill="#1D4ED8"
            stroke="#FFFFFF"
            strokeWidth="2"
            filter="url(#glowBlue)"
          />
          <circle cx="0" cy="-14" r="4.5" fill="#FFFFFF" />
          <circle cx="0" cy="-14" r="2.5" fill="#1D4ED8" />

          {/* Label Card */}
          <rect 
            x="-36" 
            y="-44" 
            width="72" 
            height="16" 
            rx="4" 
            fill={isLight ? '#FFFFFF' : '#0F172A'} 
            stroke={isLight ? '#2563EB' : '#3B82F6'} 
            strokeWidth="1.2" 
          />
          <text 
            x="0" 
            y="-33" 
            fill={isLight ? '#1E40AF' : '#60A5FA'} 
            fontSize="8" 
            fontWeight="bold" 
            textAnchor="middle"
          >
            📍 {userRole === 'passenger' ? 'Tú (Recojo)' : 'Pasajero'}
          </text>
        </g>

        {/* Dropoff Pin Marker (Red Theme) */}
        {dropoffPos && (
          <g transform={`translate(${dropoffPos.x}, ${dropoffPos.y})`}>
            {/* Pulsing Red Ring */}
            <circle cx="0" cy="0" r="24" fill="#DC2626" opacity={isLight ? "0.3" : "0.2"}>
              <animate attributeName="r" values="12;34;12" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
            </circle>

            <ellipse cx="0" cy="4" rx="8" ry="4" fill="#000000" opacity="0.4" />
            <path
              d="M 0 -24 C -9 -24 -12 -15 0 0 C 12 -15 9 -24 0 -24 Z"
              fill="#DC2626"
              stroke="#FFFFFF"
              strokeWidth="2"
              filter="url(#glowRed)"
            />
            <circle cx="0" cy="-14" r="4.5" fill="#FFFFFF" />
            <circle cx="0" cy="-14" r="2.5" fill="#991B1B" />

            {/* Label Card */}
            <rect 
              x="-36" 
              y="-44" 
              width="72" 
              height="16" 
              rx="4" 
              fill={isLight ? '#FFFFFF' : '#0F172A'} 
              stroke={isLight ? '#DC2626' : '#EF4444'} 
              strokeWidth="1.2" 
            />
            <text 
              x="0" 
              y="-33" 
              fill={isLight ? '#991B1B' : '#FCA5A5'} 
              fontSize="8" 
              fontWeight="bold" 
              textAnchor="middle"
            >
              🏁 Destino
            </text>
          </g>
        )}
      </svg>

      {/* Floating GPS HUD Controls */}
      <div className={`absolute right-4 flex flex-col gap-2 z-20 transition-all ${
        isFullScreen ? 'top-20' : 'top-4'
      }`}>
        <button
          id="btn-map-toggle-fullscreen"
          onClick={() => setIsFullScreen(!isFullScreen)}
          title={isFullScreen ? 'Salir de pantalla completa (Esc)' : 'Hacer mapa en pantalla completa'}
          className={`p-2.5 rounded-xl shadow-lg backdrop-blur-md transition-all active:scale-95 border cursor-pointer ${
            isFullScreen
              ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white border-blue-400 shadow-blue-500/30'
              : isLight
                ? 'bg-white/95 hover:bg-slate-50 text-slate-800 border-slate-300 shadow-slate-300/50'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-700'
          }`}
        >
          {isFullScreen ? (
            <Minimize2 className="w-5 h-5" />
          ) : (
            <Maximize2 className="w-5 h-5" />
          )}
        </button>

        <button
          id="btn-map-center-gps"
          onClick={resetView}
          title="Centrar en mi ubicación GPS"
          className={`p-2.5 rounded-xl shadow-lg backdrop-blur-md transition-all active:scale-95 border cursor-pointer ${
            isLight
              ? 'bg-white/95 hover:bg-slate-50 text-blue-600 border-slate-300 shadow-slate-300/50'
              : 'bg-slate-900/90 hover:bg-slate-800 text-blue-400 border-blue-500/40'
          }`}
        >
          <Navigation className={`w-5 h-5 ${isLight ? 'fill-blue-500/20' : 'fill-blue-500/30'}`} />
        </button>

        <button
          id="btn-map-zoom-in"
          onClick={() => setZoom((z) => Math.min(2.5, z + 0.3))}
          title="Acercar"
          className={`p-2.5 rounded-xl shadow-lg backdrop-blur-md transition-all active:scale-95 border cursor-pointer ${
            isLight
              ? 'bg-white/95 hover:bg-slate-50 text-slate-800 border-slate-300 shadow-slate-300/50'
              : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-700'
          }`}
        >
          <Plus className="w-5 h-5" />
        </button>

        <button
          id="btn-map-zoom-out"
          onClick={() => setZoom((z) => Math.max(0.6, z - 0.3))}
          title="Alejar"
          className={`p-2.5 rounded-xl shadow-lg backdrop-blur-md transition-all active:scale-95 border cursor-pointer ${
            isLight
              ? 'bg-white/95 hover:bg-slate-50 text-slate-800 border-slate-300 shadow-slate-300/50'
              : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-700'
          }`}
        >
          <Minus className="w-5 h-5" />
        </button>
      </div>

      {/* Map Legend Overlay */}
      <div className={`absolute bottom-3 left-3 backdrop-blur-md border px-3 py-1.5 rounded-xl text-xs flex items-center gap-3 shadow-md ${
        isLight
          ? 'bg-white/90 border-slate-300 text-slate-700 font-semibold'
          : 'bg-slate-900/85 border-slate-800 text-slate-300'
      }`}>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-sm shadow-blue-500/50"></span>
          <span>Recojo</span>
        </div>
        {dropoff && (
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-sm shadow-red-500/50"></span>
            <span>Destino</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-r from-blue-600 to-red-600"></span>
          <span>Mototaxi</span>
        </div>
      </div>
    </div>
  );
};
