import {
  CountryCode,
  CountryConfigOverride,
  CountryPaymentLabels,
  Currency,
  PlatformSettings,
} from '../types';
import { CUBAN_PROVINCES_MUNICIPALITIES } from '../data/cubanLocations';

/**
 * Identificadores reales del proyecto Firebase de PaTí Cuba.
 * Se usan únicamente para detectar si una copia/clon todavía apunta a la base
 * original de Cuba y mostrar una advertencia clara antes de probar o crear tiendas reales.
 */
export const ORIGINAL_CUBA_PROJECT_ID = 'woven-stacker-3cf5x';
export const ORIGINAL_CUBA_DATABASE_ID = 'ai-studio-patonline-5a9d96a3-e8da-44b7-b522-384c2bcd43e0';

export interface CountryProfile {
  code: CountryCode;
  name: string;
  flag: string;
  locale: string;
  defaultCurrency: Currency;
  currencySymbol: string;
  secondaryCurrencies: Currency[];
  phoneCountryCode: string; // Digits only, e.g. '53', '1', '598'
  phoneDisplayPrefix: string; // e.g. '+53', '+1', '+598'
  phoneLocalLength: number; // Expected local digits without country code
  phonePlaceholder: string;
  phoneAreaPrefixes?: string[]; // Optional area codes (e.g. RD 809, 829, 849)
  regionLabel: string; // e.g. 'Provincia', 'Departamento', 'Estado'
  cityLabel: string; // e.g. 'Municipio', 'Ciudad', 'Distrito'
  localityPlaceholder: string;
  defaultRegion: string;
  defaultCity: string;
  mapCenter: [number, number];
  mapZoom: number;
  useCubaPaymentRails: boolean; // True ONLY for Cuba (Transfermóvil / EnZona / MLC)
  hideMlcCurrency: boolean;
  paymentLabels: CountryPaymentLabels;
  regions: Record<string, string[]>;
  regionCenters: Record<string, [number, number]>;
  defaultTagline: string;
  defaultLegalNotice: string;
  defaultAddressPlaceholder: string;
  defaultBrandSuffix: string;
  showFlagOnLogo?: boolean;
  flagUrl?: string;
}

const DEFAULT_CUBA_CENTERS: Record<string, [number, number]> = {
  'La Habana': [23.1136, -82.3666],
  'Santiago de Cuba': [20.0208, -75.8267],
  'Camagüey': [21.3808, -77.9169],
  'Holguín': [20.8872, -76.2631],
  'Villa Clara': [22.4069, -79.9647],
  'Matanzas': [23.0411, -81.5775],
  'Cienfuegos': [22.1496, -80.4466],
  'Pinar del Río': [22.4175, -83.6981],
  'Sancti Spíritus': [21.9325, -79.4428],
  'Ciego de Ávila': [21.84, -78.7619],
  'Las Tunas': [20.9599, -76.9544],
  'Granma': [20.3794, -76.6433],
  'Artemisa': [22.8136, -82.7561],
  'Mayabeque': [22.9614, -82.1542],
  'Guantánamo': [20.1444, -75.2092],
  'Isla de la Juventud': [21.8856, -82.8056],
};

export const COUNTRY_PRESETS: Record<CountryCode, CountryProfile> = {
  CU: {
    code: 'CU',
    name: 'Cuba',
    flag: '🇨🇺',
    locale: 'es-CU',
    defaultCurrency: 'CUP',
    currencySymbol: '$',
    secondaryCurrencies: ['MLC', 'USD', 'EUR', 'ZELLE'],
    phoneCountryCode: '53',
    phoneDisplayPrefix: '+53',
    phoneLocalLength: 8,
    phonePlaceholder: '+53 5466 1605',
    regionLabel: 'Provincia',
    cityLabel: 'Municipio',
    localityPlaceholder: 'Ej. Vedado, Reparto San Matías',
    defaultRegion: 'La Habana',
    defaultCity: 'Plaza de la Revolución',
    mapCenter: [21.8, -79.5],
    mapZoom: 6,
    useCubaPaymentRails: true,
    hideMlcCurrency: false,
    paymentLabels: {
      transferLabel: 'Transferencia',
      transferSubtitle: 'Transfermóvil / EnZona',
      transferInstructions: 'Transferir vía Transfermóvil o EnZona a la cuenta bancaria de la tienda.',
      digitalLabel: 'Zelle (USD)',
      digitalSubtitle: 'Dólares Zelle Directo',
      digitalInstructions: 'Realiza tu pago vía Zelle en USD según las instrucciones de la tienda. Confirma los detalles vía WhatsApp antes de transferir.',
      cashLabel: 'Efectivo',
      cashSubtitle: 'Pago en Mano',
      cashInstructions: 'Puedes realizar el pago en efectivo directamente al repartidor o al momento de recoger la mercancía en la tienda.',
    },
    regions: CUBAN_PROVINCES_MUNICIPALITIES,
    regionCenters: DEFAULT_CUBA_CENTERS,
    defaultTagline: 'Plataforma multi-tienda escalable para el comercio cubano.',
    defaultLegalNotice: 'PaTí Plaza Digital opera como plataforma tecnológica de intermediación comercial y catálogos locales para emprendedores y familias en Cuba.',
    defaultAddressPlaceholder: 'Calle Línea y L, Vedado, Plaza de la Revolución, La Habana, Cuba',
    defaultBrandSuffix: 'Cuba',
  },

  DO: {
    code: 'DO',
    name: 'República Dominicana',
    flag: '🇩🇴',
    locale: 'es-DO',
    defaultCurrency: 'DOP',
    currencySymbol: 'RD$',
    secondaryCurrencies: ['USD', 'ZELLE'],
    phoneCountryCode: '1',
    phoneDisplayPrefix: '+1',
    phoneLocalLength: 10,
    phonePlaceholder: '+1 809 555 0123',
    phoneAreaPrefixes: ['809', '829', '849'],
    regionLabel: 'Provincia',
    cityLabel: 'Municipio / Sector',
    localityPlaceholder: 'Ej. Piantini, Gazcue, Bella Vista',
    defaultRegion: 'Distrito Nacional',
    defaultCity: 'Santo Domingo de Guzmán',
    mapCenter: [18.7357, -70.1627],
    mapZoom: 8,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Transferencia Bancaria',
      transferSubtitle: 'Popular / BHD / Banreservas',
      transferInstructions: 'Realiza una transferencia bancaria (Banco Popular, BHD o Banreservas) a la cuenta de la tienda y comparte el comprobante por WhatsApp.',
      digitalLabel: 'Tarjeta / Zelle',
      digitalSubtitle: 'Azul / CardNET / Zelle USD',
      digitalInstructions: 'Coordina el pago digital (link de pago con tarjeta o Zelle en USD) vía WhatsApp con la tienda antes de completar el envío.',
      cashLabel: 'Efectivo (RD$)',
      cashSubtitle: 'Contra entrega o en tienda',
      cashInstructions: 'Puedes pagar en efectivo (pesos dominicanos RD$ o USD acordado) al recibir tu pedido o al recogerlo en tienda.',
    },
    regions: {
      'Distrito Nacional': ['Santo Domingo de Guzmán', 'Piantini', 'Naco', 'Gazcue', 'Bella Vista', 'Evaristo Morales', 'Zona Colonial'],
      'Santo Domingo': ['Santo Domingo Este', 'Santo Domingo Norte', 'Santo Domingo Oeste', 'Los Alcarrizos', 'Boca Chica', 'Pedro Brand', 'San Antonio de Guerra'],
      'Santiago': ['Santiago de los Caballeros', 'Tamboril', 'Villa González', 'Licey al Medio', 'Puñal', 'San José de las Matas', 'Navarrete'],
      'La Altagracia': ['Higüey', 'Punta Cana', 'Bávaro', 'Verón', 'San Rafael del Yuma'],
      'La Romana': ['La Romana', 'Villa Hermosa', 'Guaymate'],
      'Puerto Plata': ['San Felipe de Puerto Plata', 'Sosúa', 'Cabarete', 'Montellano', 'Imbert', 'Luperón'],
      'La Vega': ['Concepción de La Vega', 'Jarabacoa', 'Constanza', 'Jima Abajo'],
      'San Cristóbal': ['San Cristóbal', 'Bajos de Haina', 'Yaguate', 'Villa Altagracia'],
      'Duarte': ['San Francisco de Macorís', 'Arenoso', 'Castillo', 'Pimentel', 'Las Guáranas'],
      'Espaillat': ['Moca', 'Gaspar Hernández', 'Cayetano Germosén', 'Jamao al Norte'],
      'San Pedro de Macorís': ['San Pedro de Macorís', 'Consuelo', 'Quisqueya', 'Juan Dolio'],
      'Samaná': ['Santa Bárbara de Samaná', 'Las Terrenas', 'Sánchez'],
      'Peravia': ['Baní', 'Nizao', 'Matanzas'],
      'Azua': ['Azua de Compostela', 'Las Charcas', 'Sabana Yegua'],
      'Barahona': ['Barahona', 'Cabral', 'Paraíso', 'Enriquillo'],
    },
    regionCenters: {
      'Distrito Nacional': [18.4861, -69.9312],
      'Santo Domingo': [18.4885, -69.8571],
      'Santiago': [19.4517, -70.6970],
      'La Altagracia': [18.5820, -68.4055],
      'La Romana': [18.4273, -68.9728],
      'Puerto Plata': [19.7934, -70.6884],
      'La Vega': [19.2221, -70.5296],
      'San Cristóbal': [18.4167, -70.1000],
      'Duarte': [19.3009, -70.2526],
      'Samaná': [19.2056, -69.3369],
    },
    defaultTagline: 'Plataforma multi-tienda para el comercio local en República Dominicana.',
    defaultLegalNotice: 'Plataforma tecnológica de catálogos digitales y pedidos para comercios locales en República Dominicana. Precios expresados en DOP (RD$) salvo indicación expresa.',
    defaultAddressPlaceholder: 'Av. Abraham Lincoln, Piantini, Santo Domingo, República Dominicana',
    defaultBrandSuffix: 'RD',
  },

  UY: {
    code: 'UY',
    name: 'Uruguay',
    flag: '🇺🇾',
    locale: 'es-UY',
    defaultCurrency: 'UYU',
    currencySymbol: '$U',
    secondaryCurrencies: ['USD'],
    phoneCountryCode: '598',
    phoneDisplayPrefix: '+598',
    phoneLocalLength: 8,
    phonePlaceholder: '+598 99 123 456',
    regionLabel: 'Departamento',
    cityLabel: 'Ciudad / Barrio',
    localityPlaceholder: 'Ej. Pocitos, Centro, Carrasco',
    defaultRegion: 'Montevideo',
    defaultCity: 'Montevideo',
    mapCenter: [-32.5228, -55.7658],
    mapZoom: 7,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Transferencia Bancaria',
      transferSubtitle: 'BROU / Itaú / Santander',
      transferInstructions: 'Realiza una transferencia bancaria (BROU, Itaú, Santander o BBVA) a la cuenta de la tienda y envía el comprobante por WhatsApp.',
      digitalLabel: 'Mercado Pago / Prex',
      digitalSubtitle: 'Link de pago / MiDinero / Tarjeta',
      digitalInstructions: 'Solicita el link de Mercado Pago o datos de Prex / MiDinero por WhatsApp para abonar de forma digital.',
      cashLabel: 'Efectivo ($U)',
      cashSubtitle: 'Al recibir o en local',
      cashInstructions: 'Puedes abonar en efectivo (pesos uruguayos $U o dólares USD acordados) al recibir tu pedido o retirarlo en el local.',
    },
    regions: {
      'Montevideo': ['Montevideo', 'Pocitos', 'Centro', 'Cordón', 'Punta Carretas', 'Carrasco', 'Malvín', 'Buceo', 'Parque Rodó', 'Prado', 'Unión', 'Cerro'],
      'Canelones': ['Ciudad de la Costa', 'Las Piedras', 'Pando', 'Canelones', 'Atlántida', 'La Paz', 'Progreso', 'Barros Blancos', 'Santa Lucía'],
      'Maldonado': ['Maldonado', 'Punta del Este', 'San Carlos', 'Piriápolis', 'Pan de Azúcar'],
      'Colonia': ['Colonia del Sacramento', 'Carmelo', 'Nueva Helvecia', 'Juan Lacaze', 'Rosario'],
      'Salto': ['Salto', 'Constitución', 'Belén'],
      'Paysandú': ['Paysandú', 'Guichón', 'Quebracho'],
      'Rivera': ['Rivera', 'Tranqueras', 'Vichadero'],
      'Rocha': ['Rocha', 'Chuy', 'La Paloma', 'Castillos', 'Punta del Diablo'],
      'Tacuarembó': ['Tacuarembó', 'Paso de los Toros'],
      'Cerro Largo': ['Melo', 'Río Branco'],
      'San José': ['San José de Mayo', 'Ciudad del Plata', 'Libertad'],
      'Soriano': ['Mercedes', 'Dolores', 'Cardona'],
      'Florida': ['Florida', 'Sarandí Grande'],
      'Lavalleja': ['Minas', 'José Pedro Varela'],
      'Artigas': ['Artigas', 'Bella Unión'],
      'Durazno': ['Durazno', 'Sarandí del Yí'],
      'Río Negro': ['Fray Bentos', 'Young'],
      'Treinta y Tres': ['Treinta y Tres', 'Vergara'],
      'Flores': ['Trinidad'],
    },
    regionCenters: {
      'Montevideo': [-34.9011, -56.1645],
      'Canelones': [-34.7833, -55.9667],
      'Maldonado': [-34.9000, -54.9500],
      'Colonia': [-34.4626, -57.8398],
      'Salto': [-31.3833, -57.9667],
      'Paysandú': [-32.3214, -58.0756],
      'Rivera': [-30.9053, -55.5508],
      'Rocha': [-34.4833, -54.3333],
      'Tacuarembó': [-31.7167, -55.9833],
    },
    defaultTagline: 'Plataforma multi-tienda para comercios y emprendedores en Uruguay.',
    defaultLegalNotice: 'Plataforma tecnológica de catálogos digitales y pedidos locales en Uruguay. Precios expresados en pesos uruguayos (UYU / $U) salvo indicación expresa.',
    defaultAddressPlaceholder: 'Av. 18 de Julio, Centro, Montevideo, Uruguay',
    defaultBrandSuffix: 'Uruguay',
  },

  MX: {
    code: 'MX',
    name: 'México',
    flag: '🇲🇽',
    locale: 'es-MX',
    defaultCurrency: 'MXN',
    currencySymbol: 'MX$',
    secondaryCurrencies: ['USD'],
    phoneCountryCode: '52',
    phoneDisplayPrefix: '+52',
    phoneLocalLength: 10,
    phonePlaceholder: '+52 55 1234 5678',
    regionLabel: 'Estado',
    cityLabel: 'Municipio / Alcaldía',
    localityPlaceholder: 'Ej. Roma Norte, Polanco, Centro',
    defaultRegion: 'Ciudad de México',
    defaultCity: 'Cuauhtémoc',
    mapCenter: [23.6345, -102.5528],
    mapZoom: 5,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Transferencia SPEI',
      transferSubtitle: 'CLABE / Banco local',
      transferInstructions: 'Realiza tu transferencia vía SPEI a la cuenta CLABE de la tienda y envía el comprobante por WhatsApp.',
      digitalLabel: 'Mercado Pago / Tarjeta',
      digitalSubtitle: 'Link de pago / CoDi',
      digitalInstructions: 'Solicita el enlace de pago digital (Mercado Pago, tarjeta o CoDi) vía WhatsApp con la tienda.',
      cashLabel: 'Efectivo (MXN)',
      cashSubtitle: 'Contra entrega o en tienda',
      cashInstructions: 'Puedes pagar en efectivo (pesos mexicanos MXN) al recibir tu pedido o al recogerlo en tienda.',
    },
    regions: {
      'Ciudad de México': ['Cuauhtémoc', 'Miguel Hidalgo', 'Benito Juárez', 'Coyoacán', 'Álvaro Obregón', 'Iztapalapa', 'Tlalpan'],
      'Jalisco': ['Guadalajara', 'Zapopan', 'Tlaquepaque', 'Tlajomulco', 'Puerto Vallarta'],
      'Nuevo León': ['Monterrey', 'San Pedro Garza García', 'San Nicolás', 'Guadalupe', 'Apodaca'],
      'Estado de México': ['Naucalpan', 'Tlalnepantla', 'Ecatepec', 'Toluca', 'Metepec'],
      'Puebla': ['Puebla', 'San Andrés Cholula', 'San Pedro Cholula', 'Tehuacán'],
      'Querétaro': ['Santiago de Querétaro', 'El Marqués', 'Corregidora'],
      'Yucatán': ['Mérida', 'Valladolid', 'Progreso'],
      'Quintana Roo': ['Cancún', 'Playa del Carmen', 'Tulum', 'Chetumal'],
    },
    regionCenters: {
      'Ciudad de México': [19.4326, -99.1332],
      'Jalisco': [20.6597, -103.3496],
      'Nuevo León': [25.6866, -100.3161],
      'Puebla': [19.0414, -98.2063],
      'Yucatán': [20.9674, -89.5926],
      'Quintana Roo': [21.1619, -86.8515],
    },
    defaultTagline: 'Plataforma multi-tienda para comercios locales en México.',
    defaultLegalNotice: 'Plataforma tecnológica de catálogos y pedidos para comercios en México. Precios expresados en pesos mexicanos (MXN).',
    defaultAddressPlaceholder: 'Av. Reforma, Cuauhtémoc, CDMX, México',
    defaultBrandSuffix: 'México',
  },

  CO: {
    code: 'CO',
    name: 'Colombia',
    flag: '🇨🇴',
    locale: 'es-CO',
    defaultCurrency: 'COP',
    currencySymbol: 'COL$',
    secondaryCurrencies: ['USD'],
    phoneCountryCode: '57',
    phoneDisplayPrefix: '+57',
    phoneLocalLength: 10,
    phonePlaceholder: '+57 300 123 4567',
    regionLabel: 'Departamento',
    cityLabel: 'Ciudad / Municipio',
    localityPlaceholder: 'Ej. Chapinero, El Poblado, Bocagrande',
    defaultRegion: 'Bogotá D.C.',
    defaultCity: 'Bogotá',
    mapCenter: [4.5709, -74.2973],
    mapZoom: 6,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Transferencia / Nequi',
      transferSubtitle: 'Bancolombia / Daviplata / PSE',
      transferInstructions: 'Transfiere vía Nequi, Daviplata o Bancolombia a la cuenta de la tienda y envía el comprobante por WhatsApp.',
      digitalLabel: 'Wompi / Tarjeta',
      digitalSubtitle: 'Link de pago PSE / Tarjeta',
      digitalInstructions: 'Solicita el enlace de pago electrónico (PSE, Wompi o tarjeta) por WhatsApp con el comercio.',
      cashLabel: 'Efectivo (COP)',
      cashSubtitle: 'Contra entrega',
      cashInstructions: 'Puedes pagar en efectivo (pesos colombianos COP) al recibir tu pedido o al recoger en tienda.',
    },
    regions: {
      'Bogotá D.C.': ['Bogotá', 'Chapinero', 'Usaquén', 'Suba', 'Teusaquillo', 'Kennedy'],
      'Antioquia': ['Medellín', 'Envigado', 'Itagüí', 'Sabaneta', 'Bello', 'Rionegro'],
      'Valle del Cauca': ['Cali', 'Palmira', 'Jamundí', 'Yumbo'],
      'Atlántico': ['Barranquilla', 'Soledad', 'Puerto Colombia'],
      'Bolívar': ['Cartagena de Indias', 'Turbaco', 'Magangué'],
      'Santander': ['Bucaramanga', 'Floridablanca', 'Girón', 'Piedecuesta'],
    },
    regionCenters: {
      'Bogotá D.C.': [4.7110, -74.0721],
      'Antioquia': [6.2442, -75.5812],
      'Valle del Cauca': [3.4516, -76.5320],
      'Atlántico': [10.9685, -74.7813],
      'Bolívar': [10.3910, -75.4794],
      'Santander': [7.1193, -73.1227],
    },
    defaultTagline: 'Plataforma multi-tienda para comercios locales en Colombia.',
    defaultLegalNotice: 'Plataforma tecnológica de catálogos y pedidos locales en Colombia. Precios expresados en pesos colombianos (COP).',
    defaultAddressPlaceholder: 'Calle 85, Chapinero, Bogotá, Colombia',
    defaultBrandSuffix: 'Colombia',
  },

  ES: {
    code: 'ES',
    name: 'España',
    flag: '🇪🇸',
    locale: 'es-ES',
    defaultCurrency: 'EUR',
    currencySymbol: '€',
    secondaryCurrencies: ['USD'],
    phoneCountryCode: '34',
    phoneDisplayPrefix: '+34',
    phoneLocalLength: 9,
    phonePlaceholder: '+34 612 345 678',
    regionLabel: 'Provincia',
    cityLabel: 'Ciudad / Distrito',
    localityPlaceholder: 'Ej. Salamanca, Eixample, Triana',
    defaultRegion: 'Madrid',
    defaultCity: 'Madrid',
    mapCenter: [40.4168, -3.7038],
    mapZoom: 6,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Bizum / Transferencia',
      transferSubtitle: 'Bizum / SEPA inmediata',
      transferInstructions: 'Realiza tu pago por Bizum o transferencia SEPA a los datos facilitados por la tienda.',
      digitalLabel: 'Tarjeta / Link de pago',
      digitalSubtitle: 'Pago online seguro',
      digitalInstructions: 'Solicita el enlace de pago con tarjeta bancaria por WhatsApp antes de confirmar el envío.',
      cashLabel: 'Efectivo (€)',
      cashSubtitle: 'Contra reembolso o tienda',
      cashInstructions: 'Puedes abonar en efectivo (EUR) al recoger tu pedido en tienda o a la entrega.',
    },
    regions: {
      'Madrid': ['Madrid', 'Alcalá de Henares', 'Getafe', 'Leganés', 'Móstoles', 'Alcobendas'],
      'Barcelona': ['Barcelona', 'L\'Hospitalet', 'Badalona', 'Terrassa', 'Sabadell'],
      'Valencia': ['Valencia', 'Torrent', 'Gandia', 'Paterna'],
      'Sevilla': ['Sevilla', 'Dos Hermanas', 'Alcalá de Guadaíra'],
      'Málaga': ['Málaga', 'Marbella', 'Fuengirola', 'Benalmádena'],
      'Islas Canarias': ['Las Palmas de Gran Canaria', 'Santa Cruz de Tenerife', 'San Cristóbal de La Laguna'],
    },
    regionCenters: {
      'Madrid': [40.4168, -3.7038],
      'Barcelona': [41.3874, 2.1686],
      'Valencia': [39.4699, -0.3763],
      'Sevilla': [37.3891, -5.9845],
      'Málaga': [36.7213, -4.4214],
    },
    defaultTagline: 'Plataforma multi-tienda para comercios locales en España.',
    defaultLegalNotice: 'Plataforma digital de catálogos y pedidos para comercios locales en España. Precios expresados en euros (EUR).',
    defaultAddressPlaceholder: 'Calle Gran Vía, Madrid, España',
    defaultBrandSuffix: 'España',
  },

  PA: {
    code: 'PA',
    name: 'Panamá',
    flag: '🇵🇦',
    locale: 'es-PA',
    defaultCurrency: 'USD',
    currencySymbol: '$',
    secondaryCurrencies: ['EUR'],
    phoneCountryCode: '507',
    phoneDisplayPrefix: '+507',
    phoneLocalLength: 8,
    phonePlaceholder: '+507 6123 4567',
    regionLabel: 'Provincia',
    cityLabel: 'Distrito / Corregimiento',
    localityPlaceholder: 'Ej. San Francisco, Bella Vista, Costa del Este',
    defaultRegion: 'Panamá',
    defaultCity: 'Ciudad de Panamá',
    mapCenter: [8.9824, -79.5199],
    mapZoom: 8,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Yappy / ACH',
      transferSubtitle: 'Banco General / Transferencia local',
      transferInstructions: 'Envía el pago por Yappy o transferencia ACH a los datos de la tienda y adjunta captura por WhatsApp.',
      digitalLabel: 'Tarjeta / Link de pago',
      digitalSubtitle: 'Clave / Visa / Mastercard',
      digitalInstructions: 'Coordina el pago con tarjeta o enlace digital vía WhatsApp con el comercio.',
      cashLabel: 'Efectivo (USD)',
      cashSubtitle: 'Contra entrega o en tienda',
      cashInstructions: 'Paga en efectivo (USD) directamente al recibir tu pedido o al retirarlo en el local.',
    },
    regions: {
      'Panamá': ['Ciudad de Panamá', 'San Miguelito', 'San Francisco', 'Bella Vista', 'Costa del Este', 'Juan Díaz'],
      'Panamá Oeste': ['La Chorrera', 'Arraiján', 'Chame', 'Coronado'],
      'Chiriquí': ['David', 'Boquete', 'Bugaba', 'Tierras Altas'],
      'Colón': ['Colón', 'Sabanitas'],
      'Coclé': ['Penonomé', 'Aguadulce', 'Antón'],
      'Herrera': ['Chitré'],
    },
    regionCenters: {
      'Panamá': [8.9824, -79.5199],
      'Panamá Oeste': [8.8803, -79.7834],
      'Chiriquí': [8.4273, -82.4308],
      'Colón': [9.3545, -79.9001],
    },
    defaultTagline: 'Plataforma multi-tienda para comercios locales en Panamá.',
    defaultLegalNotice: 'Plataforma tecnológica de catálogos y pedidos para comercios locales en Panamá. Precios expresados en USD.',
    defaultAddressPlaceholder: 'Calle 50, San Francisco, Ciudad de Panamá, Panamá',
    defaultBrandSuffix: 'Panamá',
  },

  GY: {
    code: 'GY',
    name: 'Guyana',
    flag: '🇬🇾',
    locale: 'es-GY',
    defaultCurrency: 'GYD',
    currencySymbol: 'G$',
    secondaryCurrencies: ['USD', 'EUR'],
    phoneCountryCode: '592',
    phoneDisplayPrefix: '+592',
    phoneLocalLength: 7,
    phonePlaceholder: '+592 600 1234',
    regionLabel: 'Región',
    cityLabel: 'Ciudad / Zona',
    localityPlaceholder: 'Ej. Georgetown, Kitty, New Amsterdam',
    defaultRegion: 'Demerara-Mahaica',
    defaultCity: 'Georgetown',
    mapCenter: [6.8013, -58.1551],
    mapZoom: 8,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Transferencia Bancaria',
      transferSubtitle: 'Republic Bank / Demerara Bank / GBTI',
      transferInstructions: 'Realiza la transferencia bancaria a la cuenta indicada por la tienda y envía el comprobante por WhatsApp.',
      digitalLabel: 'MMG+ / Tarjeta',
      digitalSubtitle: 'Mobile Money Guyana / Pago digital',
      digitalInstructions: 'Paga mediante MMG+ o coordina tu enlace digital de pago vía WhatsApp con el comercio.',
      cashLabel: 'Efectivo (GYD)',
      cashSubtitle: 'Contra entrega o en local',
      cashInstructions: 'Puedes pagar en efectivo (dólares guyaneses GYD) al recibir o retirar tu pedido.',
    },
    regions: {
      'Demerara-Mahaica': ['Georgetown', 'Kitty', 'Campbellville', 'Diamond', 'Eccles', 'Providence', 'Vreed en Hoop'],
      'East Berbice-Corentyne': ['New Amsterdam', 'Rose Hall', 'Corriverton'],
      'Essequibo Islands-West Demerara': ['Parika', 'Leonora', 'Tuschen'],
      'Upper Demerara-Berbice': ['Linden', 'Ituni'],
    },
    regionCenters: {
      'Demerara-Mahaica': [6.8013, -58.1551],
      'East Berbice-Corentyne': [6.2456, -57.5167],
      'Essequibo Islands-West Demerara': [6.8667, -58.4167],
      'Upper Demerara-Berbice': [6.0081, -58.3071],
    },
    defaultTagline: 'Plataforma multi-tienda para comercios locales en Guyana.',
    defaultLegalNotice: 'Plataforma tecnológica de catálogos y pedidos para comercios locales en Guyana. Precios expresados en dólares guyaneses (GYD).',
    defaultAddressPlaceholder: 'Regent Street, Georgetown, Guyana',
    defaultBrandSuffix: 'Guyana',
  },

  US: {
    code: 'US',
    name: 'Estados Unidos',
    flag: '🇺🇸',
    locale: 'es-US',
    defaultCurrency: 'USD',
    currencySymbol: '$',
    secondaryCurrencies: ['EUR', 'ZELLE'],
    phoneCountryCode: '1',
    phoneDisplayPrefix: '+1',
    phoneLocalLength: 10,
    phonePlaceholder: '+1 (305) 555-0199',
    regionLabel: 'Estado',
    cityLabel: 'Ciudad',
    localityPlaceholder: 'Ej. Miami, Hialeah, Orlando, Houston',
    defaultRegion: 'Florida',
    defaultCity: 'Miami',
    mapCenter: [25.7617, -80.1918],
    mapZoom: 6,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Zelle / Transferencia ACH',
      transferSubtitle: 'Chase / Bank of America / Wells Fargo',
      transferInstructions: 'Envía tu pago por Zelle o transferencia ACH a los datos indicados por la tienda y comparte el comprobante por WhatsApp.',
      digitalLabel: 'Tarjeta / Cash App / Venmo',
      digitalSubtitle: 'Link de pago / Apple Pay / Stripe',
      digitalInstructions: 'Solicita el enlace de pago digital o abona con tarjeta según las instrucciones del comercio.',
      cashLabel: 'Efectivo (USD)',
      cashSubtitle: 'Contra entrega o en tienda',
      cashInstructions: 'Puedes abonar en efectivo (USD) al recibir o recoger tu compra.',
    },
    regions: {
      Florida: ['Miami', 'Hialeah', 'Doral', 'Orlando', 'Tampa', 'Fort Lauderdale', 'Kendall'],
      Texas: ['Houston', 'Dallas', 'Austin', 'San Antonio'],
      'New York': ['New York City', 'Brooklyn', 'Queens', 'Bronx'],
      California: ['Los Angeles', 'San Diego', 'San Jose'],
      'New Jersey': ['Union City', 'Newark', 'Elizabeth'],
    },
    regionCenters: {
      Florida: [25.7617, -80.1918],
      Texas: [29.7604, -95.3698],
      'New York': [40.7128, -74.006],
      California: [34.0522, -118.2437],
      'New Jersey': [40.7795, -74.0238],
    },
    defaultTagline: 'Plataforma multi-tienda para comercios locales en Estados Unidos.',
    defaultLegalNotice: 'Plataforma tecnológica de catálogos y pedidos para comercios locales en Estados Unidos. Precios expresados en dólares estadounidenses (USD).',
    defaultAddressPlaceholder: 'Calle 8, SW 8th St, Miami, FL 33135, USA',
    defaultBrandSuffix: 'USA',
  },

  CUSTOM: {
    code: 'CUSTOM',
    name: 'Otros',
    flag: '🌎',
    locale: 'es',
    defaultCurrency: 'USD',
    currencySymbol: '$',
    secondaryCurrencies: ['EUR'],
    phoneCountryCode: '1',
    phoneDisplayPrefix: '+1',
    phoneLocalLength: 10,
    phonePlaceholder: '+1 555 000 0000',
    regionLabel: 'Región / Estado',
    cityLabel: 'Ciudad / Municipio',
    localityPlaceholder: 'Ej. Centro, Zona Norte',
    defaultRegion: 'Capital',
    defaultCity: 'Centro',
    mapCenter: [18.5, -70.0],
    mapZoom: 6,
    useCubaPaymentRails: false,
    hideMlcCurrency: true,
    paymentLabels: {
      transferLabel: 'Transferencia Bancaria',
      transferSubtitle: 'Banco local',
      transferInstructions: 'Realiza una transferencia bancaria a los datos indicados por la tienda y comparte el comprobante por WhatsApp.',
      digitalLabel: 'Pago Digital / Tarjeta',
      digitalSubtitle: 'Link de pago / Billetera digital',
      digitalInstructions: 'Coordina tu pago digital o con tarjeta bancaria vía WhatsApp con el comercio.',
      cashLabel: 'Efectivo',
      cashSubtitle: 'Contra entrega o en tienda',
      cashInstructions: 'Puedes pagar en efectivo al recibir tu pedido o al recogerlo en tienda.',
    },
    regions: {
      Capital: ['Centro', 'Zona Norte', 'Zona Sur', 'Zona Este', 'Zona Oeste'],
    },
    regionCenters: {
      Capital: [18.5, -70.0],
    },
    defaultTagline: 'Plataforma multi-tienda adaptable para comercios locales.',
    defaultLegalNotice: 'Plataforma digital de catálogos y pedidos para comercios locales.',
    defaultAddressPlaceholder: 'Dirección de la sede principal',
    defaultBrandSuffix: 'Local',
  },
};

export const COUNTRY_PRESET_LIST: CountryProfile[] = [
  COUNTRY_PRESETS.CU,
  COUNTRY_PRESETS.DO,
  COUNTRY_PRESETS.UY,
  COUNTRY_PRESETS.US,
  COUNTRY_PRESETS.GY,
  COUNTRY_PRESETS.MX,
  COUNTRY_PRESETS.CO,
  COUNTRY_PRESETS.ES,
  COUNTRY_PRESETS.PA,
  COUNTRY_PRESETS.CUSTOM,
];

/**
 * Labels humanos y símbolos para todas las monedas soportadas.
 */
export const CURRENCY_METADATA: Record<string, { label: string; symbol: string; name: string }> = {
  CUP: { label: 'CUP (Moneda Local)', symbol: '$', name: 'Peso Cubano' },
  MLC: { label: 'MLC', symbol: '$', name: 'Moneda Libremente Convertible' },
  DOP: { label: 'DOP (RD$)', symbol: 'RD$', name: 'Peso Dominicano' },
  UYU: { label: 'UYU ($U)', symbol: '$U', name: 'Peso Uruguayo' },
  GYD: { label: 'GYD (G$)', symbol: 'G$', name: 'Dólar Guyanés' },
  MXN: { label: 'MXN (MX$)', symbol: 'MX$', name: 'Peso Mexicano' },
  COP: { label: 'COP (COL$)', symbol: 'COL$', name: 'Peso Colombiano' },
  ARS: { label: 'ARS (AR$)', symbol: 'AR$', name: 'Peso Argentino' },
  USD: { label: 'USD (Dólar)', symbol: '$', name: 'Dólar Estadounidense' },
  EUR: { label: 'EUR (€)', symbol: '€', name: 'Euro' },
  ZELLE: { label: 'Zelle (USD)', symbol: '$', name: 'Zelle USD' },
};

/**
 * Lee el código de país inicial desde variables de entorno (Render / Vite / Node).
 * Permite que un despliegue nuevo (ej. República Dominicana) arranque en `DO`
 * desde el primer segundo, antes de guardar la configuración en Firestore.
 * Cuando la variable no está definida, SIEMPRE retorna `CU` para no alterar PaTí Cuba.
 */
export function getEnvDefaultCountryCode(): CountryCode {
  let raw = '';
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_COUNTRY_CODE) {
      raw = String((import.meta as any).env.VITE_COUNTRY_CODE);
    }
  } catch {
    // ignore in non-ESM runtimes
  }
  if (!raw) {
    try {
      if (typeof process !== 'undefined' && process.env) {
        raw = String(process.env.VITE_COUNTRY_CODE || process.env.COUNTRY_CODE || '');
      }
    } catch {
      // ignore in browser runtimes
    }
  }
  const normalized = raw.trim().toUpperCase() as CountryCode;
  if (normalized && normalized !== 'CUSTOM' && normalized in COUNTRY_PRESETS) {
    return normalized;
  }
  return 'CU';
}

/**
 * Resuelve el perfil regional activo a partir de PlatformSettings.
 * Si no hay configuración guardada todavía, usa `VITE_COUNTRY_CODE` (si existe y es válido)
 * o Cuba (`CU`) por defecto para mantener compatibilidad total con PaTí Cuba.
 */
export function resolveActiveCountryProfile(
  platformSettings?: Partial<PlatformSettings> | null
): CountryProfile {
  const defaultCode = getEnvDefaultCountryCode();
  const code = (platformSettings?.countryCode || platformSettings?.countryConfig?.code || defaultCode) as CountryCode;
  const base = COUNTRY_PRESETS[code] || COUNTRY_PRESETS[defaultCode] || COUNTRY_PRESETS.CU;
  const ov: CountryConfigOverride | undefined = platformSettings?.countryConfig;

  if (!ov) return { ...base, showFlagOnLogo: true };

  const cleanPhoneCode = String(ov.phoneCountryCode ?? base.phoneCountryCode).replace(/\D/g, '') || base.phoneCountryCode;
  const useCubaRails =
    typeof ov.useCubaPaymentRails === 'boolean' ? ov.useCubaPaymentRails : base.useCubaPaymentRails;
  const hideMlc =
    typeof ov.hideMlcCurrency === 'boolean'
      ? ov.hideMlcCurrency
      : !useCubaRails
      ? true
      : base.hideMlcCurrency;

  const lat = Number(ov.mapCenterLat);
  const lng = Number(ov.mapCenterLng);
  const hasValidCenter =
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat !== 0 || lng !== 0);

  const zoom = Number(ov.mapZoom);
  const hasValidZoom = Number.isFinite(zoom) && zoom >= 2 && zoom <= 18;

  const customRegions =
    ov.customRegions && typeof ov.customRegions === 'object' && Object.keys(ov.customRegions).length > 0
      ? ov.customRegions
      : base.regions;

  const regionNames = Object.keys(customRegions);
  const defaultRegion =
    ov.defaultRegion && customRegions[ov.defaultRegion]
      ? ov.defaultRegion
      : customRegions[base.defaultRegion]
      ? base.defaultRegion
      : regionNames[0] || base.defaultRegion;
  const citiesForDefault = customRegions[defaultRegion] || [];
  const defaultCity =
    ov.defaultCity && citiesForDefault.includes(ov.defaultCity)
      ? ov.defaultCity
      : citiesForDefault[0] || base.defaultCity;

  const defaultCurrency = (ov.defaultCurrency || base.defaultCurrency) as Currency;
  const rawSecondary = Array.isArray(ov.secondaryCurrencies) ? ov.secondaryCurrencies : base.secondaryCurrencies;
  const secondaryCurrencies = rawSecondary.filter((curr) => !(hideMlc && curr === 'MLC'));

  return {
    ...base,
    code,
    name: ov.name?.trim() || base.name,
    flag: ov.flag?.trim() || base.flag,
    locale: ov.locale?.trim() || base.locale,
    defaultCurrency,
    currencySymbol: ov.currencySymbol?.trim() || CURRENCY_METADATA[defaultCurrency]?.symbol || base.currencySymbol,
    secondaryCurrencies,
    phoneCountryCode: cleanPhoneCode,
    phoneDisplayPrefix: `+${cleanPhoneCode}`,
    phoneLocalLength:
      typeof ov.phoneLocalLength === 'number' && ov.phoneLocalLength >= 6 && ov.phoneLocalLength <= 12
        ? ov.phoneLocalLength
        : base.phoneLocalLength,
    phonePlaceholder: ov.phonePlaceholder?.trim() || `+${cleanPhoneCode} ...`,
    regionLabel: ov.regionLabel?.trim() || base.regionLabel,
    cityLabel: ov.cityLabel?.trim() || base.cityLabel,
    localityPlaceholder: ov.localityPlaceholder?.trim() || base.localityPlaceholder,
    defaultRegion,
    defaultCity,
    mapCenter: hasValidCenter ? [lat, lng] : base.mapCenter,
    mapZoom: hasValidZoom ? Math.round(zoom) : base.mapZoom,
    useCubaPaymentRails: useCubaRails,
    hideMlcCurrency: hideMlc,
    paymentLabels: {
      transferLabel: ov.paymentLabels?.transferLabel?.trim() || base.paymentLabels.transferLabel,
      transferSubtitle: ov.paymentLabels?.transferSubtitle?.trim() || base.paymentLabels.transferSubtitle,
      transferInstructions: ov.paymentLabels?.transferInstructions?.trim() || base.paymentLabels.transferInstructions,
      digitalLabel: ov.paymentLabels?.digitalLabel?.trim() || base.paymentLabels.digitalLabel,
      digitalSubtitle: ov.paymentLabels?.digitalSubtitle?.trim() || base.paymentLabels.digitalSubtitle,
      digitalInstructions: ov.paymentLabels?.digitalInstructions?.trim() || base.paymentLabels.digitalInstructions,
      cashLabel: ov.paymentLabels?.cashLabel?.trim() || base.paymentLabels.cashLabel,
      cashSubtitle: ov.paymentLabels?.cashSubtitle?.trim() || base.paymentLabels.cashSubtitle,
      cashInstructions: ov.paymentLabels?.cashInstructions?.trim() || base.paymentLabels.cashInstructions,
    },
    regions: customRegions,
    showFlagOnLogo: typeof ov.showFlagOnLogo === 'boolean' ? ov.showFlagOnLogo : true,
    flagUrl: ov.flagUrl?.trim() || undefined,
  };
}

export function isCubaProfile(profile?: CountryProfile | null): boolean {
  return !profile || profile.code === 'CU';
}

export const COUNTRY_PREVIEW_STORAGE_KEY = 'pati_country_preview_override';

export interface CountryPreviewOverride {
  countryCode: CountryCode;
  countryConfig?: CountryConfigOverride;
  activatedAt?: number;
}

/**
 * Lee el modo de simulación/prueba local del navegador (no modifica Firestore ni afecta PaTí Cuba).
 */
export function getCountryPreviewOverride(): CountryPreviewOverride | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(COUNTRY_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const code = parsed?.countryCode as CountryCode | undefined;
    if (!code || !(code in COUNTRY_PRESETS)) return null;
    return {
      countryCode: code,
      countryConfig: parsed?.countryConfig && typeof parsed.countryConfig === 'object' ? parsed.countryConfig : undefined,
      activatedAt: typeof parsed?.activatedAt === 'number' ? parsed.activatedAt : undefined,
    };
  } catch {
    return null;
  }
}

export function isCountryPreviewActive(): boolean {
  return Boolean(getCountryPreviewOverride());
}

/**
 * Activa el modo de prueba local para trabajar en este navegador como si fuera otro país (ej. DO)
 * sin escribir nada en la base de datos real de PaTí Cuba.
 */
export function setCountryPreviewOverride(
  countryCode: CountryCode,
  countryConfig?: CountryConfigOverride
): void {
  if (typeof window === 'undefined') return;
  try {
    const preset = COUNTRY_PRESETS[countryCode] || COUNTRY_PRESETS.CU;
    const payload: CountryPreviewOverride = {
      countryCode: preset.code,
      countryConfig: countryConfig || {
        code: preset.code,
        showFlagOnLogo: true,
      },
      activatedAt: Date.now(),
    };
    window.localStorage.setItem(COUNTRY_PREVIEW_STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new Event('pati_platform_settings_changed'));
  } catch {
    // safe fallback
  }
}

export function clearCountryPreviewOverride(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(COUNTRY_PREVIEW_STORAGE_KEY);
    window.dispatchEvent(new Event('pati_platform_settings_changed'));
  } catch {
    // safe fallback
  }
}

/**
 * Combina la configuración de Firestore con la simulación local del navegador si está activa.
 */
export function getEffectivePlatformSettings<T extends Partial<PlatformSettings> | null | undefined>(
  rawSettings?: T
): Partial<PlatformSettings> | null {
  const preview = getCountryPreviewOverride();
  if (!preview) return rawSettings || null;
  return {
    ...(rawSettings || {}),
    countryCode: preview.countryCode,
    countryConfig: {
      ...(rawSettings?.countryConfig || {}),
      ...(preview.countryConfig || {}),
      code: preview.countryCode,
    },
  };
}

/**
 * Lee de forma segura la configuración de plataforma cacheada en localStorage (navegador).
 * Siempre cae de vuelta a Cuba (CU) si no existe o está en SSR/Node.
 */
export function getCachedPlatformSettings(): Partial<PlatformSettings> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('pati_platform_settings');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<PlatformSettings>) : null;
  } catch {
    return null;
  }
}

export function getCachedActiveCountryProfile(): CountryProfile {
  return resolveActiveCountryProfile(getEffectivePlatformSettings(getCachedPlatformSettings()));
}

/**
 * Frase gramatical natural: "Toda Cuba", "Toda República Dominicana", "Todo Uruguay", etc.
 */
export function getAllOfCountryPhrase(profile?: CountryProfile | null): string {
  const active = profile || COUNTRY_PRESETS.CU;
  const feminine = new Set<CountryCode>(['CU', 'DO', 'CO', 'ES', 'GY']);
  return `${feminine.has(active.code) ? 'Toda' : 'Todo'} ${active.name}`;
}

/**
 * Formatea un número telefónico aplicando automáticamente el prefijo del país activo.
 * - Preserva intacto el comportamiento histórico para Cuba (+53 para 8 dígitos).
 * - Soporta prefijos como RD (+1 con 809/829/849), Uruguay (+598), México (+52), etc.
 */
export function formatPhoneForCountry(
  rawNumber?: string | null,
  profile?: CountryProfile | null
): { digits: string; display: string } | null {
  const active = profile || COUNTRY_PRESETS.CU;
  const cleanDigits = String(rawNumber || '').replace(/[^0-9]/g, '');
  if (!cleanDigits) return null;

  let finalDigits = cleanDigits;

  if (cleanDigits.startsWith('00') && cleanDigits.length > 4) {
    finalDigits = cleanDigits.substring(2);
  } else if (active.code === 'CU') {
    if (cleanDigits.length === 8) {
      finalDigits = `53${cleanDigits}`;
    }
  } else if (active.phoneCountryCode === '1') {
    if (cleanDigits.length === 10) {
      finalDigits = `1${cleanDigits}`;
    }
  } else if (!cleanDigits.startsWith(active.phoneCountryCode)) {
    // Remover cero troncal local si aplica (ej. Uruguay 099123456 -> 59899123456)
    const strippedZero = cleanDigits.startsWith('0') && cleanDigits.length === active.phoneLocalLength + 1
      ? cleanDigits.substring(1)
      : cleanDigits;
    if (strippedZero.length <= active.phoneLocalLength + 1) {
      finalDigits = `${active.phoneCountryCode}${strippedZero}`;
    }
  }

  return {
    digits: finalDigits,
    display: `+${finalDigits}`,
  };
}

/**
 * Devuelve la lista de monedas habilitadas para el país activo,
 * excluyendo automáticamente MLC cuando se desactiva el modo Cuba.
 */
export function getEnabledCurrenciesForCountry(profile?: CountryProfile | null): Currency[] {
  const active = profile || COUNTRY_PRESETS.CU;
  const list: Currency[] = [active.defaultCurrency, ...active.secondaryCurrencies];
  const unique = Array.from(new Set(list));
  return active.hideMlcCurrency ? unique.filter((c) => c !== 'MLC') : unique;
}

export function getPaymentLabelsForCountry(profile?: CountryProfile | null): CountryPaymentLabels {
  return (profile || COUNTRY_PRESETS.CU).paymentLabels;
}

export function getDefaultRegionsForCountry(profile?: CountryProfile | null): string[] {
  const active = profile || COUNTRY_PRESETS.CU;
  return Object.keys(active.regions);
}

export function getCitiesForRegion(profile?: CountryProfile | null, region?: string): string[] {
  const active = profile || COUNTRY_PRESETS.CU;
  if (!region) return [];
  const exact = active.regions[region];
  if (exact) return exact;
  const key = Object.keys(active.regions).find(
    (k) => k.toLowerCase().trim() === region.toLowerCase().trim()
  );
  return key ? active.regions[key] : [];
}

/**
 * Detecta si la configuración actual sigue conectada al proyecto o base de datos original de PaTí Cuba.
 */
export function isUsingOriginalCubaFirebase(projectId?: string | null, databaseId?: string | null): boolean {
  const p = String(projectId || '').trim();
  const d = String(databaseId || '').trim();
  return p === ORIGINAL_CUBA_PROJECT_ID || d === ORIGINAL_CUBA_DATABASE_ID;
}

export interface CloneChecklistItem {
  id: string;
  label: string;
  detail: string;
  done: boolean;
  severity: 'critical' | 'recommended';
}

/**
 * Genera el checklist interactivo de separación y adaptación para clones multi-país.
 */
export function getCloneReadinessChecklist(params: {
  projectId?: string | null;
  databaseId?: string | null;
  platformSettings?: Partial<PlatformSettings> | null;
}): CloneChecklistItem[] {
  const profile = resolveActiveCountryProfile(params.platformSettings);
  const usingCubaDb = isUsingOriginalCubaFirebase(params.projectId, params.databaseId);
  const isCuba = isCubaProfile(profile);
  const brandCustomized = Boolean(params.platformSettings?.platformBrandName?.trim());
  const legalCustomized = Boolean(params.platformSettings?.platformLegalText?.trim());
  const contactCustomized = Boolean(
    params.platformSettings?.supportWhatsapp &&
      !String(params.platformSettings.supportWhatsapp).replace(/\D/g, '').endsWith('54661605')
  );

  return [
    {
      id: 'firebase-separated',
      label: 'Base de datos Firebase separada de PaTí Cuba',
      detail: usingCubaDb
        ? 'Actualmente conectado a la base original de Cuba. Para otro país, crea un servicio nuevo en Render desde la misma rama main con su propio proyecto Firebase en variables de entorno (VITE_FIREBASE_*).'
        : 'Conectado a un proyecto/base de datos independiente de PaTí Cuba.',
      done: !usingCubaDb,
      severity: 'critical',
    },
    {
      id: 'country-selected',
      label: `País y moneda definidos (${profile.flag} ${profile.name} · ${profile.defaultCurrency})`,
      detail: isCuba
        ? 'Modo Cuba activo por defecto (sin afectar la app publicada). En el servicio de Render del nuevo país selecciona República Dominicana, Uruguay u otro país.'
        : `Prefijo ${profile.phoneDisplayPrefix}, mapa centrado y regiones de ${profile.name} listas.`,
      done: !isCuba,
      severity: 'recommended',
    },
    {
      id: 'cuba-rails-clean',
      label: 'Métodos de pago locales (sin Transfermóvil / EnZona / MLC fuera de Cuba)',
      detail:
        isCuba || profile.useCubaPaymentRails
          ? 'Los rieles de Cuba siguen activos. Desactívalos en la instancia del nuevo país para mostrar solo sus métodos de pago locales.'
          : `Rieles cubanos desactivados. Se muestra: ${profile.paymentLabels.transferLabel}, ${profile.paymentLabels.digitalLabel} y ${profile.paymentLabels.cashLabel}.`,
      done: !isCuba && !profile.useCubaPaymentRails && profile.hideMlcCurrency,
      severity: 'recommended',
    },
    {
      id: 'brand-contacts',
      label: 'Nombre de marca y WhatsApp de soporte actualizados',
      detail:
        brandCustomized && contactCustomized
          ? 'Marca y WhatsApp propios configurados.'
          : 'Actualiza el nombre de plataforma y el WhatsApp oficial para no redirigir soporte al número de Cuba (+53 5466 1605).',
      done: brandCustomized && contactCustomized,
      severity: 'recommended',
    },
    {
      id: 'legal-text',
      label: 'Textos legales y dirección adaptados al país',
      detail: legalCustomized
        ? 'Aviso legal personalizado guardado.'
        : 'Edita la dirección sede y aviso legal para cumplir con la normativa del nuevo mercado.',
      done: legalCustomized,
      severity: 'recommended',
    },
  ];
}
