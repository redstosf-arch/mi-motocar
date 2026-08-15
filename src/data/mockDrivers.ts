import { UserProfile, LocationPoint } from '../types';

export const INITIAL_PASSENGER: UserProfile = {
  id: 'pass-001',
  name: 'Carlos Mendoza',
  role: 'passenger',
  phone: '+51 984 123 456',
  email: 'carlos.mendoza@gmail.com',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
  bio: 'Pasajero frecuente en la ciudad. Valoro la puntualidad y la música tranquila en el viaje.',
  rating: 4.95,
  totalTrips: 42,
  memberSince: 'Marzo 2024',
  socialLinks: {
    whatsapp: '+51 984 123 456',
    facebook: 'https://facebook.com/carlos.mendoza.viajes',
    instagram: 'https://instagram.com/carlos_mendoza_pe',
    tiktok: 'https://tiktok.com/@carlosmendoza'
  }
};

export const INITIAL_DRIVER: UserProfile = {
  id: 'driver-001',
  name: 'Jorge "El Rayo" Quispe',
  role: 'driver',
  phone: '+51 972 889 123',
  email: 'jorge.quispe.motocar@gmail.com',
  avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80',
  bio: 'Chofer profesional de Mototaxi con 6 años de experiencia. Manejo seguro, motocar con música Bluetooth, cortinas anti-lluvia y asientos cómodos.',
  rating: 4.98,
  totalTrips: 1240,
  memberSince: 'Enero 2023',
  isOnline: true,
  currentLat: -12.046374,
  currentLng: -77.042793,
  socialLinks: {
    whatsapp: '+51 972 889 123',
    facebook: 'https://facebook.com/jorge.elrayo.mototaxi',
    instagram: 'https://instagram.com/jorge_motocar_express',
    tiktok: 'https://tiktok.com/@elrayo_mototaxi'
  },
  vehicle: {
    model: 'Honda Bajaj Torito 205 Fl',
    year: 2023,
    plateNumber: '7482-6B',
    color: 'Azul Eléctrico con Franjas Rojas',
    capacity: 3,
    vehiclePhoto: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    hasMusic: true,
    hasCurtains: true,
  },
  paymentQR: {
    enabled: true,
    bankName: 'Yape / Plin / BCP',
    yapePlinPhone: '972 889 123',
    accountHolder: 'Jorge Quispe Mamani',
    accountNumber: '191-94827104-0-12',
    qrImageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=YAPE:972889123:JORGE_QUISPE:MI_MOTOCAR',
    instructions: 'Escanear con Yape o Plin. Acepto también efectivo exacto.'
  },
  rates: {
    baseFare: 3.50,
    perKm: 1.80,
    minFare: 4.00,
    nightSurcharge: 2.00,
    rainSurcharge: 2.50,
    currency: 'S/.'
  }
};

export const NEARBY_DRIVERS: UserProfile[] = [
  INITIAL_DRIVER,
  {
    id: 'driver-002',
    name: 'Rosa Palomino',
    role: 'driver',
    phone: '+51 955 334 221',
    email: 'rosa.palomino@motocar.pe',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    bio: 'Conductora atenta y cuidadosa. Mototaxi limpia, aromatizada y con cargador de celular para pasajeros.',
    rating: 4.92,
    totalTrips: 830,
    memberSince: 'Mayo 2023',
    isOnline: true,
    currentLat: -12.049100,
    currentLng: -77.039200,
    socialLinks: {
      whatsapp: '+51 955 334 221',
      facebook: 'https://facebook.com/rosa.mototaxi.segura',
      instagram: 'https://instagram.com/rosita_viajes'
    },
    vehicle: {
      model: 'TVS King Deluxe 200',
      year: 2024,
      plateNumber: '3819-4C',
      color: 'Rojo Carmesí con Toldo Azul',
      capacity: 3,
      vehiclePhoto: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
      hasMusic: true,
      hasCurtains: true,
    },
    paymentQR: {
      enabled: true,
      bankName: 'Plin / Yape Interbank',
      yapePlinPhone: '955 334 221',
      accountHolder: 'Rosa Palomino Flores',
      qrImageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=PLIN:955334221:ROSA_PALOMINO:MI_MOTOCAR',
      instructions: 'Paga al toque con Plin o Yape.'
    },
    rates: {
      baseFare: 3.00,
      perKm: 1.70,
      minFare: 4.00,
      nightSurcharge: 1.50,
      rainSurcharge: 2.00,
      currency: 'S/.'
    }
  },
  {
    id: 'driver-003',
    name: 'Manuel "Flash" Rojas',
    role: 'driver',
    phone: '+51 941 772 990',
    email: 'manuel.rojas@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    bio: 'Conozco todos los atajos de la ciudad para que llegues rápido sin tráfico. Música variada.',
    rating: 4.88,
    totalTrips: 1540,
    memberSince: 'Noviembre 2022',
    isOnline: true,
    currentLat: -12.043500,
    currentLng: -77.046800,
    socialLinks: {
      whatsapp: '+51 941 772 990',
      tiktok: 'https://tiktok.com/@flash_mototaxi_peru'
    },
    vehicle: {
      model: 'Wanxin WX-200 Motocar',
      year: 2023,
      plateNumber: '8912-1A',
      color: 'Azul Marino y Rojo Metálico',
      capacity: 3,
      vehiclePhoto: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
      hasMusic: true,
      hasCurtains: false,
    },
    paymentQR: {
      enabled: true,
      bankName: 'Yape / BBVA',
      yapePlinPhone: '941 772 990',
      accountHolder: 'Manuel Rojas Huamán',
      qrImageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=YAPE:941772990:MANUEL_ROJAS:MI_MOTOCAR',
      instructions: 'Yapeo al instante o efectivo en mano.'
    },
    rates: {
      baseFare: 3.20,
      perKm: 1.60,
      minFare: 3.80,
      nightSurcharge: 2.00,
      rainSurcharge: 2.00,
      currency: 'S/.'
    }
  },
  {
    id: 'driver-004',
    name: 'Luis "El Tigre" Sánchez',
    role: 'driver',
    phone: '+51 963 881 445',
    email: 'luis.sanchez@motocar.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    bio: 'Siempre puntual, mototaxi full equipo, luces LED y buena vibra. Tu carrera garantizada.',
    rating: 4.96,
    totalTrips: 2100,
    memberSince: 'Agosto 2021',
    isOnline: true,
    currentLat: -12.047800,
    currentLng: -77.049900,
    socialLinks: {
      whatsapp: '+51 963 881 445',
      facebook: 'https://facebook.com/luis.eltigre.motocar',
      instagram: 'https://instagram.com/luistigre_express'
    },
    vehicle: {
      model: 'Bajaj RE 4S Compact',
      year: 2024,
      plateNumber: '5523-9F',
      color: 'Rojo Fuego con Parabrisas Ahumado',
      capacity: 3,
      vehiclePhoto: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
      hasMusic: true,
      hasCurtains: true,
    },
    paymentQR: {
      enabled: true,
      bankName: 'Yape / Plin / BCP',
      yapePlinPhone: '963 881 445',
      accountHolder: 'Luis Alberto Sánchez',
      qrImageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=YAPE:963881445:LUIS_SANCHEZ:MI_MOTOCAR',
      instructions: 'Acepto Yape, Plin y efectivo.'
    },
    rates: {
      baseFare: 3.50,
      perKm: 1.75,
      minFare: 4.00,
      nightSurcharge: 2.00,
      rainSurcharge: 2.50,
      currency: 'S/.'
    }
  }
];

export const POPULAR_LOCATIONS: LocationPoint[] = [
  {
    id: 'loc-001',
    name: 'Plaza de Armas / Centro',
    address: 'Av. Principal con Jr. Comercio 120',
    lat: -12.046374,
    lng: -77.042793,
    category: 'popular'
  },
  {
    id: 'loc-002',
    name: 'Mercado Central Mayorista',
    address: 'Jr. Huallaga 750, Puerta 2',
    lat: -12.052100,
    lng: -77.028900,
    category: 'market'
  },
  {
    id: 'loc-003',
    name: 'Hospital General / Emergencia',
    address: 'Av. Grau 1300',
    lat: -12.058800,
    lng: -77.018500,
    category: 'hospital'
  },
  {
    id: 'loc-004',
    name: 'Terminal Terrestre Interprovincial',
    address: 'Av. Circunvalación 450',
    lat: -12.068200,
    lng: -77.011200,
    category: 'station'
  },
  {
    id: 'loc-005',
    name: 'Universidad / Campus Central',
    address: 'Av. Universitaria 1800',
    lat: -12.035400,
    lng: -77.059200,
    category: 'school'
  },
  {
    id: 'loc-006',
    name: 'Centro Comercial / Mall Plaza',
    address: 'Av. Los Próceres 890',
    lat: -12.028900,
    lng: -77.045600,
    category: 'popular'
  }
];
