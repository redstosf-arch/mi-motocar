import React from 'react';

interface MotokarIconProps {
  className?: string;
  size?: number;
  color?: string;
}

export const MotokarIcon: React.FC<MotokarIconProps> = ({ 
  className = 'w-6 h-6', 
  color = 'currentColor' 
}) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Front Wheel */}
      <circle cx="11" cy="36" r="4.5" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2.5" />
      <circle cx="11" cy="36" r="1.5" fill={color} />

      {/* Rear Wheels */}
      <circle cx="37" cy="36" r="4.5" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2.5" />
      <circle cx="37" cy="36" r="1.5" fill={color} />

      {/* Front Fork & Handlebars */}
      <path d="M11 36L15 22L12 18" stroke={color} strokeWidth="2.5" />
      {/* Handlebar Grip */}
      <path d="M10 17H14" stroke={color} strokeWidth="2.5" />
      {/* Front Headlight */}
      <path d="M8 21H12" stroke={color} strokeWidth="2.5" />
      <circle cx="7.5" cy="21" r="1.5" fill={color} />

      {/* Front Shield / Windshield */}
      <path d="M14 24L17 10" stroke={color} strokeWidth="2" strokeDasharray="0" />

      {/* Roof / Canopy (Toldo Clásico de Mototaxi) */}
      <path 
        d="M15 10C16.5 9 19 8.5 22 8.5H39C41 8.5 42 9.5 42 11V13H15V10Z" 
        fill={color} 
        stroke={color}
        strokeWidth="1.5"
      />

      {/* Main Body Cabin Frame */}
      {/* Front Down Tube & Floorboard */}
      <path d="M15 22L17 33H38L42 22V13" stroke={color} strokeWidth="2.2" />

      {/* Passenger Seat Back & Roof Rear Pillar */}
      <path d="M39 13V32" stroke={color} strokeWidth="2" />
      {/* Middle Support Pillar */}
      <path d="M26 13V30" stroke={color} strokeWidth="1.8" strokeDasharray="1 1" />

      {/* Driver Seat */}
      <path d="M18 27H23V31" stroke={color} strokeWidth="2" />

      {/* Passenger Cabin Bench */}
      <path d="M28 26H37V30" stroke={color} strokeWidth="2.2" />

      {/* Side Door Opening / Window Bar */}
      <path d="M18 16H25" stroke={color} strokeWidth="1.5" />
      <path d="M27 16H38" stroke={color} strokeWidth="1.5" />

      {/* Mudguard Over Front Wheel */}
      <path d="M6.5 33.5C8 30.5 14 30.5 15.5 33.5" stroke={color} strokeWidth="2" />
      {/* Mudguard Over Rear Wheel */}
      <path d="M32.5 33.5C34 30.5 40 30.5 41.5 33.5" stroke={color} strokeWidth="2" />
    </svg>
  );
};

export const MotokarBrandBadge: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-10 h-10 rounded-2xl',
    lg: 'w-14 h-14 rounded-3xl',
  };

  const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-9 h-9',
  };

  return (
    <div 
      className={`relative flex items-center justify-center bg-black border border-zinc-700/80 shadow-lg shadow-black/60 text-white select-none shrink-0 ${sizeClasses[size]} ${className}`}
    >
      {/* White Motokar Icon */}
      <MotokarIcon className={`${iconSizes[size]} text-white drop-shadow-sm`} color="#FFFFFF" />

      {/* Active GPS Indicator dot */}
      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-black flex items-center justify-center">
        <span className="w-1 h-1 bg-white rounded-full"></span>
      </span>
    </div>
  );
};
