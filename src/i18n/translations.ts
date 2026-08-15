import { Language } from '../types';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  rolePassenger: string;
  roleDriver: string;
  switchRole: string;
  passengerMode: string;
  driverMode: string;
  // Auth & Profile
  loginOrRegister: string;
  registerWith: string;
  phoneOrEmail: string;
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  profilePhoto: string;
  changePhoto: string;
  saveProfile: string;
  editProfile: string;
  myProfile: string;
  socialMediaLinks: string;
  socialNotice: string;
  bioPlaceholder: string;
  // Driver features
  online: string;
  offline: string;
  readyToRide: string;
  waitingForRides: string;
  paymentQRTitle: string;
  uploadQR: string;
  acceptsCash: string;
  customTariffs: string;
  baseFare: string;
  perKm: string;
  minFare: string;
  nightSurcharge: string;
  rainSurcharge: string;
  vehicleDetails: string;
  plateNumber: string;
  vehicleModel: string;
  vehicleColor: string;
  vehiclePhoto: string;
  dailyEarnings: string;
  tripsToday: string;
  driverRating: string;
  // Ride booking
  whereTo: string;
  pickupLocation: string;
  destinationLocation: string;
  myLocation: string;
  popularDestinations: string;
  searchingDrivers: string;
  availableMotocars: string;
  orderMotocar: string;
  estimatedPrice: string;
  travelTime: string;
  distance: string;
  paymentMethod: string;
  payWithQR: string;
  payWithCash: string;
  payDirectPrompt: string;
  // Active Ride
  driverOnTheWay: string;
  driverArrived: string;
  tripInProgress: string;
  tripCompleted: string;
  callDriver: string;
  chatWhatsApp: string;
  viewDriverQR: string;
  cancelRide: string;
  shareTrip: string;
  rateDriver: string;
  ratePlaceholder: string;
  sendFeedback: string;
  arrivingIn: string;
  // Driver incoming request
  incomingRideRequest: string;
  acceptRide: string;
  rejectRide: string;
  arrivedAtPickup: string;
  startTrip: string;
  finishTrip: string;
  collectPayment: string;
  // General
  notifications: string;
  history: string;
  settings: string;
  soundEnabled: string;
  soundDisabled: string;
  language: string;
  close: string;
  back: string;
  confirm: string;
  success: string;
  stars: string;
  themeLight: string;
  themeDark: string;
  toggleTheme: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  es: {
    appName: 'Mi Motocar',
    tagline: 'Tu mototaxi rápida, segura y al mejor precio',
    rolePassenger: 'Pasajero',
    roleDriver: 'Conductor',
    switchRole: 'Cambiar Modo',
    passengerMode: 'Modo Pasajero',
    driverMode: 'Modo Conductor',
    loginOrRegister: 'Iniciar Sesión / Registrarse',
    registerWith: 'Regístrate con tu número o correo',
    phoneOrEmail: 'Teléfono o Correo Electrónico',
    fullName: 'Nombre Completo',
    phoneNumber: 'Número de Celular',
    emailAddress: 'Correo Electrónico',
    profilePhoto: 'Foto de Perfil',
    changePhoto: 'Cambiar Foto',
    saveProfile: 'Guardar Perfil',
    editProfile: 'Editar Perfil',
    myProfile: 'Mi Perfil',
    socialMediaLinks: 'Enlaces a Redes Sociales',
    socialNotice: 'Conecta tus redes para mayor confianza y contacto directo',
    bioPlaceholder: 'Cuéntanos un poco sobre ti...',
    online: 'EN LÍNEA',
    offline: 'DESCONECTADO',
    readyToRide: 'Estás conectado para recibir carreras',
    waitingForRides: 'Esperando pasajeros en tu zona...',
    paymentQRTitle: 'Mis Códigos QR de Cobro',
    uploadQR: 'Subir Imagen QR (Yape, Plin, etc.)',
    acceptsCash: 'Acepto Pago en Efectivo Directo',
    customTariffs: 'Modificar Tarifas y Precios',
    baseFare: 'Tarifa Base (Arranque)',
    perKm: 'Precio por Kilómetro',
    minFare: 'Carrera Mínima',
    nightSurcharge: 'Recargo Noche / Lluvia',
    rainSurcharge: 'Tarifa Especial Clima',
    vehicleDetails: 'Detalles de la Mototaxi',
    plateNumber: 'Número de Placa',
    vehicleModel: 'Modelo y Marca del Motocar',
    vehicleColor: 'Color del Vehículo',
    vehiclePhoto: 'Foto de la Mototaxi',
    dailyEarnings: 'Ganancias del Día',
    tripsToday: 'Viajes Hoy',
    driverRating: 'Calificación',
    whereTo: '¿A dónde vamos hoy?',
    pickupLocation: 'Punto de Recojo',
    destinationLocation: 'Destino',
    myLocation: 'Obtener mi Ubicación GPS',
    popularDestinations: 'Destinos Populares',
    searchingDrivers: 'Buscando mototaxis cercanas...',
    availableMotocars: 'Mototaxis Disponibles',
    orderMotocar: 'Pedir Mi Motocar Ahora',
    estimatedPrice: 'Precio Estimado',
    travelTime: 'Tiempo Estimado',
    distance: 'Distancia',
    paymentMethod: 'Método de Pago',
    payWithQR: 'Pagar con QR (Yape/Plin)',
    payWithCash: 'Pagar en Efectivo Directo',
    payDirectPrompt: 'Pago directo al conductor al finalizar la carrera',
    driverOnTheWay: 'El chofer está en camino',
    driverArrived: '¡Tu chofer ha llegado al punto de recojo!',
    tripInProgress: 'En viaje hacia tu destino...',
    tripCompleted: '¡Llegaste a tu destino!',
    callDriver: 'Llamar al Chofer',
    chatWhatsApp: 'WhatsApp Directo',
    viewDriverQR: 'Ver QR del Chofer',
    cancelRide: 'Cancelar Carrera',
    shareTrip: 'Compartir Ruta',
    rateDriver: 'Califica tu Experiencia',
    ratePlaceholder: 'Deja un comentario sobre el servicio y la mototaxi...',
    sendFeedback: 'Enviar Calificación',
    arrivingIn: 'Llega en aprox.',
    incomingRideRequest: '¡NUEVA SOLICITUD DE VIAJE!',
    acceptRide: 'ACEPTAR CARRERA',
    rejectRide: 'Rechazar',
    arrivedAtPickup: 'He Llegado al Pasajero',
    startTrip: 'Iniciar Viaje',
    finishTrip: 'Completar Viaje',
    collectPayment: 'Cobrar al Pasajero',
    notifications: 'Notificaciones',
    history: 'Historial de Carreras',
    settings: 'Ajustes',
    soundEnabled: 'Sonido activado',
    soundDisabled: 'Sonido silenciado',
    language: 'Idioma',
    close: 'Cerrar',
    back: 'Atrás',
    confirm: 'Confirmar',
    success: 'Operación Exitosa',
    stars: 'estrellas',
    themeLight: 'Modo Día (Alto Contraste)',
    themeDark: 'Modo Noche (Oscuro)',
    toggleTheme: 'Cambiar Tema de Visibilidad',
  },
  en: {
    appName: 'Mi Motocar',
    tagline: 'Fast, safe, and affordable mototaxi rides',
    rolePassenger: 'Passenger',
    roleDriver: 'Driver',
    switchRole: 'Switch Mode',
    passengerMode: 'Passenger Mode',
    driverMode: 'Driver Mode',
    loginOrRegister: 'Sign In / Register',
    registerWith: 'Sign up with phone or email',
    phoneOrEmail: 'Phone or Email Address',
    fullName: 'Full Name',
    phoneNumber: 'Phone Number',
    emailAddress: 'Email Address',
    profilePhoto: 'Profile Picture',
    changePhoto: 'Change Photo',
    saveProfile: 'Save Profile',
    editProfile: 'Edit Profile',
    myProfile: 'My Profile',
    socialMediaLinks: 'Social Media Links',
    socialNotice: 'Link your social networks for trust and direct contact',
    bioPlaceholder: 'Tell us a bit about yourself...',
    online: 'ONLINE',
    offline: 'OFFLINE',
    readyToRide: 'You are online to receive trips',
    waitingForRides: 'Waiting for passengers nearby...',
    paymentQRTitle: 'My Payment QR Codes',
    uploadQR: 'Upload QR Image (Yape, Plin, Pix, etc.)',
    acceptsCash: 'Accept Direct Cash Payment',
    customTariffs: 'Customize Fares & Rates',
    baseFare: 'Base Fare',
    perKm: 'Price per Km',
    minFare: 'Minimum Fare',
    nightSurcharge: 'Night / Rain Surcharge',
    rainSurcharge: 'Weather Surcharge',
    vehicleDetails: 'Mototaxi Details',
    plateNumber: 'License Plate',
    vehicleModel: 'Model & Brand',
    vehicleColor: 'Vehicle Color',
    vehiclePhoto: 'Mototaxi Photo',
    dailyEarnings: 'Today\'s Earnings',
    tripsToday: 'Trips Today',
    driverRating: 'Rating',
    whereTo: 'Where are you going today?',
    pickupLocation: 'Pickup Location',
    destinationLocation: 'Destination',
    myLocation: 'Get Current GPS Location',
    popularDestinations: 'Popular Destinations',
    searchingDrivers: 'Searching nearby mototaxis...',
    availableMotocars: 'Available Mototaxis',
    orderMotocar: 'Request Motocar Now',
    estimatedPrice: 'Estimated Fare',
    travelTime: 'Estimated Time',
    distance: 'Distance',
    paymentMethod: 'Payment Method',
    payWithQR: 'Pay with QR Code',
    payWithCash: 'Pay with Cash',
    payDirectPrompt: 'Pay directly to driver upon completion',
    driverOnTheWay: 'Driver is on the way',
    driverArrived: 'Your driver has arrived at pickup point!',
    tripInProgress: 'Heading to destination...',
    tripCompleted: 'You have arrived!',
    callDriver: 'Call Driver',
    chatWhatsApp: 'Direct WhatsApp',
    viewDriverQR: 'View Driver QR',
    cancelRide: 'Cancel Trip',
    shareTrip: 'Share Route',
    rateDriver: 'Rate your Experience',
    ratePlaceholder: 'Leave a comment about the service...',
    sendFeedback: 'Submit Review',
    arrivingIn: 'Arrives in approx.',
    incomingRideRequest: 'NEW RIDE REQUEST!',
    acceptRide: 'ACCEPT TRIP',
    rejectRide: 'Decline',
    arrivedAtPickup: 'Arrived at Pickup',
    startTrip: 'Start Trip',
    finishTrip: 'Finish Trip',
    collectPayment: 'Collect Fare',
    notifications: 'Notifications',
    history: 'Ride History',
    settings: 'Settings',
    soundEnabled: 'Sound on',
    soundDisabled: 'Sound muted',
    language: 'Language',
    close: 'Close',
    back: 'Back',
    confirm: 'Confirm',
    success: 'Success',
    stars: 'stars',
    themeLight: 'Day Mode (High Contrast)',
    themeDark: 'Night Mode (Dark)',
    toggleTheme: 'Toggle Contrast & Theme',
  },
  pt: {
    appName: 'Mi Motocar',
    tagline: 'Sua mototáxi rápida, segura e com o melhor preço',
    rolePassenger: 'Passageiro',
    roleDriver: 'Motorista',
    switchRole: 'Trocar Modo',
    passengerMode: 'Modo Passageiro',
    driverMode: 'Modo Motorista',
    loginOrRegister: 'Entrar / Cadastrar',
    registerWith: 'Cadastre-se com celular ou e-mail',
    phoneOrEmail: 'Telefone ou E-mail',
    fullName: 'Nome Completo',
    phoneNumber: 'Número de Celular',
    emailAddress: 'Endereço de E-mail',
    profilePhoto: 'Foto do Perfil',
    changePhoto: 'Trocar Foto',
    saveProfile: 'Salvar Perfil',
    editProfile: 'Editar Perfil',
    myProfile: 'Meu Perfil',
    socialMediaLinks: 'Links de Redes Sociais',
    socialNotice: 'Conecte suas redes para maior confiança e contato direto',
    bioPlaceholder: 'Conte um pouco sobre você...',
    online: 'ONLINE',
    offline: 'DESCONECTADO',
    readyToRide: 'Você está online para receber corridas',
    waitingForRides: 'Aguardando passageiros próximos...',
    paymentQRTitle: 'Meus Códigos QR de Pagamento',
    uploadQR: 'Carregar Imagem QR (Pix, Yape, etc.)',
    acceptsCash: 'Aceito Pagamento em Dinheiro',
    customTariffs: 'Configurar Tarifas e Preços',
    baseFare: 'Tarifa Base',
    perKm: 'Preço por Km',
    minFare: 'Corrida Mínima',
    nightSurcharge: 'Taxa Noturna / Chuva',
    rainSurcharge: 'Taxa de Clima Especial',
    vehicleDetails: 'Detalhes da Mototáxi',
    plateNumber: 'Placa do Veículo',
    vehicleModel: 'Modelo e Marca',
    vehicleColor: 'Cor do Veículo',
    vehiclePhoto: 'Foto da Mototáxi',
    dailyEarnings: 'Ganhos de Hoje',
    tripsToday: 'Viagens Hoje',
    driverRating: 'Avaliação',
    whereTo: 'Para onde vamos hoje?',
    pickupLocation: 'Ponto de Partida',
    destinationLocation: 'Destino',
    myLocation: 'Pegar Localização GPS',
    popularDestinations: 'Destinos Populares',
    searchingDrivers: 'Buscando mototaxis próximas...',
    availableMotocars: 'Mototaxis Disponíveis',
    orderMotocar: 'Pedir Mi Motocar Agora',
    estimatedPrice: 'Preço Estimado',
    travelTime: 'Tempo Estimado',
    distance: 'Distância',
    paymentMethod: 'Forma de Pagamento',
    payWithQR: 'Pagar com QR Code (Pix/Yape)',
    payWithCash: 'Pagar em Dinheiro',
    payDirectPrompt: 'Pagamento direto ao motorista ao finalizar',
    driverOnTheWay: 'O motorista está a caminho',
    driverArrived: 'Seu motorista chegou ao local de embarque!',
    tripInProgress: 'Em viagem até o destino...',
    tripCompleted: 'Você chegou ao destino!',
    callDriver: 'Ligar para Motorista',
    chatWhatsApp: 'WhatsApp Direto',
    viewDriverQR: 'Ver QR do Motorista',
    cancelRide: 'Cancelar Corrida',
    shareTrip: 'Compartilhar Rota',
    rateDriver: 'Avalie sua Viagem',
    ratePlaceholder: 'Deixe um comentário sobre o serviço...',
    sendFeedback: 'Enviar Avaliação',
    arrivingIn: 'Chega em aprox.',
    incomingRideRequest: 'NOVA SOLICITAÇÃO DE CORRIDA!',
    acceptRide: 'ACEITAR CORRIDA',
    rejectRide: 'Recusar',
    arrivedAtPickup: 'Cheguei ao Passageiro',
    startTrip: 'Iniciar Viagem',
    finishTrip: 'Concluir Viagem',
    collectPayment: 'Cobrar Passageiro',
    notifications: 'Notificações',
    history: 'Histórico de Corridas',
    settings: 'Configurações',
    soundEnabled: 'Som ativado',
    soundDisabled: 'Som mudo',
    language: 'Idioma',
    close: 'Fechar',
    back: 'Voltar',
    confirm: 'Confirmar',
    success: 'Sucesso',
    stars: 'estrelas',
    themeLight: 'Modo Dia (Alto Contraste)',
    themeDark: 'Modo Noite (Escuro)',
    toggleTheme: 'Alternar Tema de Visibilidade',
  },
  qu: {
    appName: 'Mi Motocar',
    tagline: 'Utqaylla, allin chanillapi mototaxi puriy',
    rolePassenger: 'Purikuq (Pasajero)',
    roleDriver: 'Apaykachaq (Chofer)',
    switchRole: 'Tikray',
    passengerMode: 'Purikuq Kaspa',
    driverMode: 'Apaykachaq Kaspa',
    loginOrRegister: 'Yaykuy / Qillqakuy',
    registerWith: 'Yupanikiwan icha chaskiykiwan yaykuy',
    phoneOrEmail: 'Karurimana icha Chaski',
    fullName: 'Sutiyki',
    phoneNumber: 'Karurimana Yupay',
    emailAddress: 'Antañiqiq Chaski',
    profilePhoto: 'Uyayki Rikch\'a',
    changePhoto: 'Rikch\'ata Tikray',
    saveProfile: 'Taqiy',
    editProfile: 'Llamk\'apuy',
    myProfile: 'Uyaypa P\'anqan',
    socialMediaLinks: 'Llikakuna T\'inki',
    socialNotice: 'WhatsApp Facebook t\'inkiykunata churay',
    bioPlaceholder: 'Qamllamanta willaykuwayku...',
    online: 'KICHASQA',
    offline: 'WISQ\'ASQA',
    readyToRide: 'Runakunata chaskinaykipaq kashanki',
    waitingForRides: 'Purikuqkunata suyaspa...',
    paymentQRTitle: 'QR Qullqi Chaskina',
    uploadQR: 'QR Rikch\'ata Churay (Yape, Plin)',
    acceptsCash: 'Qullqi makipi chaskini',
    customTariffs: 'Chanikunata Tikray',
    baseFare: 'Qallariy Chani',
    perKm: 'Kilómetro Chani',
    minFare: 'Aswan Pisi Chani',
    nightSurcharge: 'Tuta / Para Yapay',
    rainSurcharge: 'Para Pachapi Chani',
    vehicleDetails: 'Mototaxi Willakuy',
    plateNumber: 'Placa Yupay',
    vehicleModel: 'Motocar Niraqnin',
    vehicleColor: 'Llimp\'in',
    vehiclePhoto: 'Motocar Rikch\'a',
    dailyEarnings: 'Kunan Punchaw Qullqi',
    tripsToday: 'Kunan Punchaw Puriykuna',
    driverRating: 'Allin Kaynin',
    whereTo: '¿Maytataq purinki kunan?',
    pickupLocation: 'Huñunakuna Kuskan',
    destinationLocation: 'Chayana Kuskan',
    myLocation: 'GPS Kasqaykita Taripay',
    popularDestinations: 'Reqsisqa Kuskakuna',
    searchingDrivers: 'Hichpa mototaxikunata maskaspa...',
    availableMotocars: 'Kashaq Mototaxikuna',
    orderMotocar: 'Mi Motocar nisqata Mañakuy',
    estimatedPrice: 'Yupasqa Chani',
    travelTime: 'Puriy Pacha',
    distance: 'Karu Kaynin',
    paymentMethod: 'Qullqi Quna',
    payWithQR: 'QR wan Qullqita Quy (Yape/Plin)',
    payWithCash: 'Makipi Qullqita Quy',
    payDirectPrompt: 'Choferman chayaspa qullqita quy',
    driverOnTheWay: 'Chofermi hamushanña',
    driverArrived: '¡Choferqa chayamunña!',
    tripInProgress: 'Chayanaykiman purispa...',
    tripCompleted: '¡Chayamunkiña!',
    callDriver: 'Choferta Qayay',
    chatWhatsApp: 'WhatsApp nisqapi Rimay',
    viewDriverQR: 'Choferpa QR qaway',
    cancelRide: 'Puriytata Tatichiy',
    shareTrip: 'Ñanta Willay',
    rateDriver: 'Allin Kasqanta Chaninchay',
    ratePlaceholder: 'Willaykuway imaynatas mototaxi purichisqa...',
    sendFeedback: 'Kachay',
    arrivingIn: 'Chayamunqa chaypi:',
    incomingRideRequest: '¡MUSUQ PURIY MAÑAKUY!',
    acceptRide: 'CHASKIY',
    rejectRide: 'Mana Munaychu',
    arrivedAtPickup: 'Purikuqman Chayamuni',
    startTrip: 'Puriyta Qallariy',
    finishTrip: 'Puriyta Tukuy',
    collectPayment: 'Qullqita Chaskiy',
    notifications: 'Willakuykuna',
    history: 'Puriykuna Ñawpaq',
    settings: 'Allichanakuna',
    soundEnabled: 'Kunkayuq',
    soundDisabled: 'Ch\'inlla',
    language: 'Simi',
    close: 'Wisq\'ay',
    back: 'Kutimuy',
    confirm: 'Tukuy',
    success: 'Allinmi',
    stars: 'ch\'askakuna',
    themeLight: 'Punchaw Niraq (Allin Qawana)',
    themeDark: 'Tuta Niraq (Tuta)',
    toggleTheme: 'Qaway Niraqta Tikray',
  }
};
