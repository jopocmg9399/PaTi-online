import { CountryCode } from '../types';

export interface CountrySocialResponsibilityCopy {
  headline: string;
  mission: string;
  storyAndValues: string;
  socialCommitments: string[];
  commercialCommitments: string[];
}

export const COUNTRY_SOCIAL_RESPONSIBILITY_COPY: Record<CountryCode, CountrySocialResponsibilityCopy> = {
  CU: {
    headline: 'Responsabilidad Social y Comercial — PaTí Cuba',
    mission:
      'Facilitar el encuentro honesto, transparente y rápido entre las familias cubanas y los comercios locales (MIPYMES, TCP y emprendedores), reduciendo tiempo de búsqueda, gastos de transporte y desinformación de precios en toda Cuba.',
    storyAndValues:
      'PaTí nació en Cuba para resolver un problema real de la vida diaria: comparar precios confiables y comprar sin vueltas ni especulación. Creemos en el comercio local justo, el trato respetuoso hacia cada cliente y el apoyo tecnológico accesible para que los pequeños negocios crezcan sin depender de grandes capitales.',
    socialCommitments: [
      'Transparencia de precios al alcance de cualquier familia desde el móvil, con bajo consumo de datos.',
      'Inclusión digital real para emprendedores y MIPYMES locales que no pueden pagar sistemas costosos.',
      'Acceso gratuito para compradores sin exigir registro obligatorio ni comisiones ocultas.',
      'Promoción de compras en grupo y ahorro por volumen para aliviar la economía doméstica.',
    ],
    commercialCommitments: [
      'Respeto a la competencia leal entre comercios con precios visibles y verificables.',
      'Herramientas de gestión financiera responsable (margen protegido, inventario y cierre diario).',
      'Comunicación directa y sin intermediarios entre tienda y cliente vía WhatsApp.',
      'Soporte humano cercano y reglas claras en planes, comisiones y liquidaciones.',
    ],
  },
  DO: {
    headline: 'Responsabilidad Social y Comercial — PaTí República Dominicana',
    mission:
      'Impulsar el comercio de cercanía en República Dominicana conectando colmados, tiendas, distribuidores y familias mediante catálogos digitales claros, precios comparables en pesos dominicanos (DOP) y pedidos directos por WhatsApp.',
    storyAndValues:
      'Creemos que el motor económico dominicano está en sus barrios, mipymes y emprendedores. PaTí acerca herramientas profesionales de venta y control de costos para que cada negocio compita en igualdad de condiciones, fortaleciendo la confianza con su comunidad.',
    socialCommitments: [
      'Digitalización accesible para mipymes, colmados y emprendedores de todo el país.',
      'Transparencia de precios en DOP (RD$) con equivalencias claras en USD y EUR cuando aplique.',
      'Ahorro de tiempo y movilidad para las familias dominicanas al comparar antes de salir o pedir.',
      'Promoción de productos locales y compras por volumen que benefician a hogares y pequeños negocios.',
    ],
    commercialCommitments: [
      'Cero comisiones ocultas para el comprador y reglas de pago locales transparentes.',
      'Respeto a la identidad de cada tienda, sus clientes y su margen comercial.',
      'Uso responsable de datos personales: solo para coordinar pedidos y entregas.',
      'Acompañamiento comercial continuo con soporte cercano y capacitación práctica.',
    ],
  },
  UY: {
    headline: 'Responsabilidad Social y Comercial — PaTí Uruguay',
    mission:
      'Fortalecer el ecosistema comercial uruguayo conectando comercios barriales, almacenes, distribuidores y consumidores en una plaza digital clara, transparente y sin fricciones en pesos uruguayos ($U).',
    storyAndValues:
      'En Uruguay valoramos la cercanía, la palabra cumplida y el trato directo. PaTí nace con esa misma filosofía: brindar tecnología simple y confiable para que los comercios locales vendan mejor por WhatsApp, protejan su rentabilidad y atiendan con excelencia a su barrio y a todo el país.',
    socialCommitments: [
      'Apoyo directo a almacenes, feriantes, pymes y emprendedores del interior y Montevideo.',
      'Información clara de precios, envíos y disponibilidad para decisiones de compra responsables.',
      'Reducción de intermediación innecesaria, favoreciendo una economía más local y sostenible.',
      'Acceso libre y gratuito para los compradores desde cualquier teléfono.',
    ],
    commercialCommitments: [
      'Claridad en condiciones de pago local (BROU, Itaú, Santander, Mercado Pago, Prex o efectivo).',
      'Protección del margen del comerciante frente a descuentos mal calculados.',
      'Privacidad y respeto de los datos de clientes y comercios.',
      'Trato transparente en suscripciones, comisiones y liquidaciones con socios locales.',
    ],
  },
  US: {
    headline: 'Responsabilidad Social y Comercial — PaTí Estados Unidos',
    mission:
      'Conectar pequeños negocios, mercados latinos y comercios independientes en Estados Unidos con sus comunidades mediante catálogos digitales claros, pedidos rápidos por WhatsApp y precios transparentes en USD.',
    storyAndValues:
      'Los pequeños comercios comunitarios sostienen barrios enteros, pero rara vez cuentan con herramientas sencillas y asequibles frente a las grandes cadenas. PaTí les ofrece una vitrina digital ágil, humana y directa para fidelizar clientes sin comisiones abusivas ni plataformas complejas.',
    socialCommitments: [
      'Impulso a emprendedores hispanos y negocios familiares independientes.',
      'Acceso simple desde el teléfono en español para toda la comunidad.',
      'Transparencia total en precios, entregas locales y horarios de atención.',
      'Fomento del consumo local y del ahorro por compras familiares o mayoristas.',
    ],
    commercialCommitments: [
      'Comisiones justas y previsibles sin cargos sorpresa para el comprador.',
      'Respeto absoluto por la relación directa entre comercio y cliente.',
      'Buenas prácticas de privacidad y uso mínimo de datos solo para entregas.',
      'Transparencia en métodos de pago (Zelle, ACH, tarjeta o efectivo según cada tienda).',
    ],
  },
  GY: {
    headline: 'Responsabilidad Social y Comercial — PaTí Guyana',
    mission:
      'Acercar tecnología práctica y accesible a los comercios locales y familias de Guyana, facilitando catálogos organizados, comparación clara de precios en GYD y pedidos ágiles vía WhatsApp.',
    storyAndValues:
      'En un país en pleno crecimiento comercial, los pequeños y medianos negocios merecen herramientas modernas que sean fáciles de usar incluso con conexiones móviles limitadas. PaTí promueve un comercio transparente, justo y cercano para cada región de Guyana.',
    socialCommitments: [
      'Inclusión digital para comercios familiares y distribuidores en Georgetown y el interior.',
      'Plataforma ligera y rápida pensada para funcionar bien desde cualquier móvil.',
      'Transparencia de precios en GYD con referencias claras en USD y EUR cuando se requiera.',
      'Ahorro de tiempo y costos de traslado para familias y compradores por volumen.',
    ],
    commercialCommitments: [
      'Precios visibles y competencia leal entre tiendas locales.',
      'Cobros claros con bancos y billeteras locales (Republic Bank, Demerara Bank, GBTI, MMG+).',
      'Manejo responsable de datos de compradores y comerciantes.',
      'Soporte directo y capacitación sencilla para todos los vendedores.',
    ],
  },
  MX: {
    headline: 'Responsabilidad Social y Comercial — PaTí México',
    mission:
      'Fortalecer a las tienditas, comercios locales y distribuidores en México con una plaza digital transparente, rápida y accesible en pesos mexicanos (MXN) conectada directamente a WhatsApp.',
    storyAndValues:
      'La economía de barrio en México vive gracias al esfuerzo diario de millones de familias comerciantes. PaTí les da presencia digital profesional y control real de precios e inventario sin complicar su operación diaria.',
    socialCommitments: [
      'Digitalización simple y accesible para mipymes y negocios familiares.',
      'Comparación transparente de precios en MXN sin costos ocultos para el cliente.',
      'Impulso al comercio local y a compras inteligentes por caja o paquete.',
      'Ahorro de tiempo y transporte para las familias de cada colonia y ciudad.',
    ],
    commercialCommitments: [
      'Trato directo tienda–cliente sin secuestrar la cartera de clientes del vendedor.',
      'Métodos de pago claros (SPEI, transferencias bancarias, efectivo).',
      'Protección del margen de ganancia mediante reglas transparentes.',
      'Compromiso firme con la privacidad de datos y el soporte humano.',
    ],
  },
  CO: {
    headline: 'Responsabilidad Social y Comercial — PaTí Colombia',
    mission:
      'Impulsar el comercio local colombiano conectando tiendas de barrio, distribuidores y familias mediante catálogos claros en pesos colombianos (COP) y pedidos ágiles por WhatsApp.',
    storyAndValues:
      'Creemos en la fuerza del tendero y el emprendedor colombiano. PaTí democratiza herramientas de catálogo, precios por volumen y control financiero para que cada negocio crezca con orden y confianza.',
    socialCommitments: [
      'Inclusión digital real para microempresas y comercios locales.',
      'Precios visibles y comparables en COP para cuidar el bolsillo familiar.',
      'Reducción de intermediación y apoyo directo al producto local.',
      'Experiencia gratuita y sin registro obligatorio para el comprador.',
    ],
    commercialCommitments: [
      'Pagos claros con canales locales (Nequi, Daviplata, Bancolombia o efectivo).',
      'Respeto a la rentabilidad y autonomía de cada comercio.',
      'Uso responsable y mínimo de los datos de entrega del cliente.',
      'Relación transparente en tarifas, comisiones y soporte técnico.',
    ],
  },
  ES: {
    headline: 'Responsabilidad Social y Comercial — PaTí España',
    mission:
      'Digitalizar el comercio de proximidad en España facilitando escaparates claros, precios transparentes en euros (EUR) y atención directa y humana por WhatsApp.',
    storyAndValues:
      'Las tiendas de barrio aportan vida, empleo y confianza a cada municipio. PaTí les ofrece una herramienta práctica para vender online y gestionar pedidos locales sin perder su cercanía ni depender de comisiones excesivas.',
    socialCommitments: [
      'Apoyo al pequeño comercio local y a negocios familiares de proximidad.',
      'Información clara de precios en EUR, horarios y envíos.',
      'Consumo responsable y fomento de la economía local sostenible.',
      'Acceso ágil y sin barreras técnicas para clientes de todas las edades.',
    ],
    commercialCommitments: [
      'Transparencia en métodos de pago (Bizum, transferencia SEPA o efectivo en local).',
      'Protección del margen comercial y respeto a la relación directa con el cliente.',
      'Tratamiento respetuoso y mínimo de datos personales.',
      'Condiciones claras y honestas en suscripciones y soporte.',
    ],
  },
  PA: {
    headline: 'Responsabilidad Social y Comercial — PaTí Panamá',
    mission:
      'Conectar comercios locales, minisúpers y distribuidores en Panamá con clientes de todo el país mediante catálogos digitales claros en USD y pedidos directos por WhatsApp.',
    storyAndValues:
      'PaTí nace para simplificar el comercio local con transparencia, rapidez y herramientas accesibles que permiten a cada negocio competir con orden y calidad de servicio.',
    socialCommitments: [
      'Inclusión digital para pequeños comercios y emprendedores locales.',
      'Comparación transparente de precios y entregas en todo el país.',
      'Acceso libre y sin registro obligatorio para las familias compradoras.',
      'Promoción de compras por volumen y ofertas reales de ahorro.',
    ],
    commercialCommitments: [
      'Claridad en pagos locales (Yappy, ACH, Banco General o efectivo).',
      'Herramientas de control de inventario y margen protegido para el vendedor.',
      'Privacidad y respeto a los datos de cada usuario.',
      'Soporte cercano y condiciones comerciales transparentes.',
    ],
  },
  CUSTOM: {
    headline: 'Responsabilidad Social y Comercial — PaTí Plaza Digital',
    mission:
      'Impulsar el comercio local y de cercanía mediante una plaza digital transparente, accesible y directa que conecta tiendas y familias sin comisiones ocultas ni barreras técnicas.',
    storyAndValues:
      'Creemos en la economía local, el trato justo y la tecnología útil al servicio de las personas. PaTí apoya a los pequeños y medianos comercios para que crezcan con orden, precios claros y atención directa.',
    socialCommitments: [
      'Inclusión digital accesible para comercios locales y emprendedores.',
      'Precios claros y comparables para cuidar el presupuesto familiar.',
      'Acceso libre para compradores sin registros obligatorios.',
      'Fomento del comercio de barrio y compras inteligentes por volumen.',
    ],
    commercialCommitments: [
      'Competencia justa con información visible y verificable.',
      'Protección del margen comercial de cada tienda.',
      'Uso responsable y mínimo de datos personales.',
      'Reglas claras y soporte humano cercano.',
    ],
  },
};

export function getCountrySocialResponsibilityCopy(
  countryCode?: CountryCode
): CountrySocialResponsibilityCopy {
  if (countryCode && countryCode in COUNTRY_SOCIAL_RESPONSIBILITY_COPY) {
    return COUNTRY_SOCIAL_RESPONSIBILITY_COPY[countryCode];
  }
  return COUNTRY_SOCIAL_RESPONSIBILITY_COPY.CUSTOM;
}
