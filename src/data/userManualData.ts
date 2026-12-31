export interface ManualTopic {
  id: string;
  title: string;
  summary: string;
  description: string;
  steps?: string[];
  tips?: string[];
}

export interface UserRoleManual {
  roleId: string;
  roleName: string;
  shortDescription: string;
  iconName: string;
  color: string;
  badge: string;
  overview: string;
  keyResponsibilities: string[];
  topics: ManualTopic[];
}

export const USER_ROLES_MANUAL: UserRoleManual[] = [
  {
    roleId: "admin_mipyme",
    roleName: "Administrador de Tienda / MIPYME / Emprendedor",
    shortDescription: "Control total de la tienda digital, inventario, precios mayoristas, finanzas y configuración general.",
    iconName: "Building2",
    color: "amber",
    badge: "Dueño / Gestor Principal",
    overview: "El Administrador es la máxima autoridad del negocio en PaTí. Es responsable de dar de alta productos, configurar monedas (CUP/MLC), establecer estrategias de mayoreo, revisar cierres de caja diarios y garantizar la rentabilidad del negocio protegiendo siempre el margen de ganancias.",
    keyResponsibilities: [
      "Configuración de la tienda (Nombre, provincia, municipio, teléfono de WhatsApp, monedas activas y cuentas de pago).",
      "Gestión del catálogo completo y control de stock comercial vs. físico.",
      "Configuración de escalas de mayoreo con protección inviolable de margen de ganancia.",
      "Supervisión financiera: cuadre de caja diario, cuentas por cobrar y reportes de rentabilidad en PDF.",
      "Copia de seguridad (salva local JSON o en la nube) y restauración de la tienda."
    ],
    topics: [
      {
        id: "product_creation",
        title: "Creación y Edición de Productos",
        summary: "Cómo dar de alta productos con costos, precios en distintas monedas e imágenes.",
        description: 'A través de la sección "Catálogo" en el Panel de Administración, puedes presionar "Nuevo Producto" o usar el modal de edición intuitiva. Se asigna nombre, categoría, costo de adquisición, precio de venta, stock disponible e imagen.',
        steps: [
          "Ve a Catálogo > Nuevo Producto.",
          "Llena el nombre, selecciona o crea la categoría correspondiente.",
          "Define el Costo (para cálculo del margen de ganancia protegido) y el Precio de Venta al detalle.",
          "Establece el stock inicial (esto creará un movimiento de almacén automáticamente).",
          "Añade una foto representativa desde tu dispositivo o mediante URL pública."
        ],
        tips: [
          "El sistema evalúa en tiempo real si tu precio de venta respeta el margen de ganancia protegido para evitar ventas a pérdida.",
          "Recuerda activar si el producto acepta ventas al por mayor en empaques enteros."
        ]
      },
      {
        id: "margin_protection_config",
        title: "Margen de Protección de Ganancias (Suelo Inviolable)",
        summary: "Valor financiero no negociable que salvaguarda el capital frente a descuentos, ofertas y mayoreo.",
        description: "El Margen de Protección de Ganancias es el porcentaje mínimo obligatorio de beneficio sobre el costo de adquisición. En PaTí este valor es inviolable: ni las escalas de mayoreo, ni los cupones de descuento, ni las ofertas (2x1, 3x2 o flash sales) pueden reducir el precio por debajo del Precio Mínimo de Seguridad (Costo + Margen Protegido).",
        steps: [
          "Accede a Configuración de la Tienda > Parámetros Financieros.",
          "Define el Margen de Ganancia Objetivo (por defecto 30%) y el Margen Mínimo de Seguridad (por defecto 15%).",
          "Opcionalmente, puedes personalizar el margen en productos específicos si tienen costos o rotaciones particulares.",
          "El sistema calculará automáticamente el 'Precio Mínimo de Venta' que ninguna promoción podrá perforar."
        ],
        tips: [
          "Fórmula estándar: Precio Mínimo = Costo / (1 - MargenMínimo / 100).",
          "Si un producto cuesta $850 CUP y el margen de seguridad es 15%, su precio mínimo es $1,000 CUP ($150 CUP de ganancia garantizada)."
        ]
      },
      {
        id: "wholesale_calculator",
        title: "Estrategia de Mayoreo y Calculadora de Descuentos",
        summary: "Definición de empaques, escalas por volumen y protección contra pérdidas.",
        description: "PaTí cuenta con un motor inteligente que te permite definir tipos de embalaje (Cajas, Fardos, Blíster) y asignar escalas de precios decrecientes por cantidad respetando estrictamente el presupuesto máximo de descuento y un colchón de 2 escalas adicionales.",
        steps: [
          'En el modal del producto, ve a la pestaña "Venta al por Mayor".',
          'Agrega una opción de empaque (ej. "Caja de 24 unidades").',
          "Añade las escalas requeridas con cantidad mínima de paquetes.",
          "Usa la IA o la calculadora de mayoreo integrada para verificar que ninguna escala perfore el margen protegido."
        ]
      },
      {
        id: "cash_closure",
        title: "Cierre de Caja y Balance Diario",
        summary: "Cuadre de dinero en efectivo, transferencias bancarias y Zelle con PDF oficial.",
        description: "En el Resumen del Panel, puedes realizar el Cierre de Caja Diario. Muestra los totales cobrados en CUP, MLC y Zelle, desglosando ventas al detalle vs. mayoreo, y permite generar un PDF timbrado con los sellos oficiales de PaTí.",
        steps: [
          "Accede a Inicio / Resumen en tu Panel.",
          'Ubica la sección "Cierre de Caja Hoy".',
          "Verifica los totales reportados por sistema contra tu dinero físico y estados de cuenta.",
          'Presiona "Efectuar Cierre de Caja" para archivar la jornada y descargar el comprobante en PDF.'
        ]
      },
      {
        id: "saas_plans_billing",
        title: "Planes PaTí+, Restricciones de Módulos y Alertas de Vencimiento",
        summary: "Cómo funcionan Prueba Gratis, Fundador (+3 meses Pro+IA y renovación Estándar), Estándar permanente, Pro + IA, Diáspora y la comisión del 5%.",
        description: "Cada tienda opera bajo un plan SaaS independiente de la comisión de plaza (5%). La Prueba Gratis (14 días) habilita el catálogo público y carrito WhatsApp; el Plan Estándar ($2,500 CUP/mes) habilita de forma permanente el Motor de Margen Protegido, Control de Almacén, Finanzas, Cierre Diario y Tickets 58/80mm; el Plan Pro + IA ($4,500 CUP/mes) y Plan Diáspora ($9 USD/mes por Zelle) desbloquean Lotes/Consignación, Afiliados, Despacho GPS y Asistente IA. El Plan Fundador ($1,900 CUP/mes) es una oferta temporal con todo Pro + IA desde el primer día: al cerrar la oferta, las tiendas Fundadoras pasan a pagar tarifa de Plan Estándar manteniendo funciones Pro + IA durante 3 meses adicionales. Cuando faltan 5 días o menos para vencer, el sistema emite alertas directas por WhatsApp o SMS con el monto exacto y las cuentas oficiales.",
        steps: [
          "Ve a Configuración > Suscripción PaTí+ para consultar tu plan activo, fecha de vencimiento o días de bono Pro+IA restantes.",
          "Elige el plan y ciclo (Mensual o Anual) y realiza la transferencia por Transfermóvil, EnZona o Zelle.",
          "Reporta el número de referencia/transacción en el panel para su verificación por el Administrador de la Plaza.",
          "Los módulos exclusivos de planes superiores muestran un icono de candado hasta activar el plan correspondiente."
        ],
        tips: [
          "Los precios, la fecha límite de la oferta Fundador y los meses adicionales de bono Pro+IA son editables en tiempo real desde Administración Global > Configuración.",
          "La suscripción SaaS NO anula la comisión de ventas de la plaza (5%), la cual se liquida por separado según ventas confirmadas."
        ]
      },
      {
        id: "marketing_kit_promo",
        title: "Marketing Kit, Promoción en Redes y Rotación por Volumen",
        summary: "Cómo promocionar la tienda y productos lentos con enlaces directos y textos listos para WhatsApp, Facebook, Instagram y Telegram.",
        description: "Desde el menú Marketing Kit (/Dashboard/marketing), cada tienda puede copiar su enlace oficial y generar textos persuasivos enfocados en ahorro por volumen (cajas, paquetes y compras en grupo) para rotar inventario lento sin perder el margen protegido. En la vista de Administración Global, Marketing Kit incluye además 4 pestañas: Calendario y Guiones sincronizados con la fecha de lanzamiento (T0), Promotor Diario (1–2 productos/día con enlace al catálogo), Flyers e Imágenes (12 plantillas PNG editables y 6 ilustraciones oficiales separadas por país) y Generador IA de Textos.",
        steps: [
          "Abre Marketing Kit en el menú lateral del Panel.",
          "En tiendas: selecciona productos lentos o de alto stock, elige red (WhatsApp, Facebook, Telegram o Instagram) y copia o envía el texto generado.",
          "En Administración Global: revisa Calendario y Guiones, publica los 1–2 productos del día en Promotor Diario y descarga piezas en Flyers e Imágenes."
        ]
      }
    ]
  },
  {
    roleId: "cliente_comprador",
    roleName: "Cliente / Comprador Final",
    shortDescription: "Experiencia de compra web sin registros pesados, catálogo claro y pedidos directos a WhatsApp.",
    iconName: "User",
    color: "blue",
    badge: "Usuario Final / Comprador",
    overview: "El cliente disfruta de una vitrina digital limpia y moderna con el Carrito PaTí siempre accesible arriba a la derecha. Puede explorar productos en CUP y MLC, aprovechar descuentos por volumen y enviar su pedido listo a WhatsApp.",
    keyResponsibilities: [
      "Exploración de productos con imágenes optimizadas y precios claros.",
      "Filtrado por categorías, ofertas especiales y moneda elegida.",
      "Selección de unidades sueltas o empaques al mayoreo.",
      "Gestión de su compra en el Carrito PaTí (ubicado arriba a la derecha).",
      "Envío directo de la orden al WhatsApp de la tienda para coordinar el pago y la entrega."
    ],
    topics: [
      {
        id: "how_to_buy",
        title: "¿Cómo realizar un pedido en la tienda?",
        summary: "Pasos sencillos para comprar desde tu teléfono o computadora.",
        description: "Sin necesidad de contraseñas ni registros forzosos, agregas lo que gustes al Carrito PaTí y formalizas la compra por WhatsApp.",
        steps: [
          "Entra al catálogo público de la tienda.",
          "Selecciona la cantidad o la opción de empaque (Detalle o Mayoreo).",
          'Presiona "Agregar al Carrito".',
          'Haz clic en el Carrito PaTí (arriba a la derecha) para revisar el pedido.',
          'Haz clic en "Enviar Pedido por WhatsApp" para coordinar entrega y pago directamente con el vendedor.'
        ]
      },
      {
        id: "cart_location",
        title: "Ubicación y Ventajas del Carrito PaTí",
        summary: "El carrito se encuentra siempre en la barra superior a la derecha.",
        description: "El Carrito PaTí está fijado arriba a la derecha con un contador dinámico e indicador del total acumulado. No interfiere con la lectura de los productos y se mantiene guardado incluso si se pierde la conexión a internet.",
        steps: [
          "Mira la esquina superior derecha de la pantalla.",
          "Verás el medallón del Carrito PaTí con el número de artículos añadidos.",
          "Al tocarlo se abre el desglose completo de tu compra."
        ]
      }
    ]
  },
  {
    roleId: "vendedor_gestor",
    roleName: "Gestor de Pedidos / Vendedor",
    shortDescription: "Recepción, confirmación y despacho de pedidos de clientes.",
    iconName: "ShoppingCart",
    color: "indigo",
    badge: "Atención y Ventas",
    overview: "El Gestor recibe las notificaciones de nuevos pedidos vía WhatsApp o panel, verifica transferencias bancarias (Transfermóvil/EnZona) o efectivo y despacha con el repartidor.",
    keyResponsibilities: [
      "Monitoreo constante del panel de pedidos en tiempo real.",
      "Verificación de comprobantes de pago.",
      "Actualización del estado del pedido (Pendiente -> Confirmado -> En Camino -> Entregado).",
      "Comunicación directa con el cliente."
    ],
    topics: [
      {
        id: "order_flow",
        title: "Ciclo de Vida de un Pedido en PaTí",
        summary: "Paso a paso desde que el cliente compra en la web hasta la entrega final.",
        description: "Cada pedido pasa por estados transparentes para garantizar que no se pierda ninguna venta ni se entregue mercancía sin comprobar el pago.",
        steps: [
          "1. Pendiente: El cliente envía la solicitud desde la web al WhatsApp.",
          "2. Verificación: Se confirma el método de pago (efectivo, transferencia o Zelle).",
          "3. Confirmado: Se aprueba el pedido y se reserva el stock definitivo.",
          "4. En Despacho: Se asigna el mensajero y la ruta de entrega.",
          "5. Entregado: El comprador recibe el producto y se liquida el dinero."
        ]
      }
    ]
  },
  {
    roleId: "repartidor_despacho",
    roleName: "Mensajero / Repartidor / Despachador",
    shortDescription: "Coordinación logística, cálculo de tarifas de envío y cobro contra entrega.",
    iconName: "Truck",
    color: "emerald",
    badge: "Logística y Entregas",
    overview: "Optimiza la entrega de productos en Cuba mediante tarifas configurables por distancia en kilómetros o costos fijos por zonas.",
    keyResponsibilities: [
      "Configuración de tarifas de envío (Tarifa Base + Precio adicional por Kilómetro).",
      "Geolocalización en mapa interactivo.",
      "Cobro en efectivo al momento de la entrega.",
      "Confirmación de entrega en tiempo real."
    ],
    topics: [
      {
        id: "dispatch_rate_setup",
        title: "Tarifas de Envío Dinámicas por Kilómetro",
        summary: "Ajuste del costo base y valor por KM según el mapa.",
        description: "Permite calcular el flete justo automáticamente cuando el cliente coloca su pin en el mapa durante la compra.",
        steps: [
          'Accede a la pestaña "Despacho" en tu Panel.',
          "Define la Tarifa Base Mínima y el costo por kilómetro recorrido.",
          "El sistema calculará al vuelo el flete exacto entre la tienda y el cliente."
        ]
      }
    ]
  }
];

export const CUSTOMER_SYSTEM_CORE_EXPLANATION = `
=== BONDADES Y CARACTERÍSTICAS PARA EL CLIENTE EN EL SISTEMA PaTí ===
1. PLAZA DIGITAL CUBANA: Plataforma moderna para comprar en tiendas locales, mipymes y negocios en Cuba.
2. CARRITO PaTí (ARRIBA A LA DERECHA): Ubicado siempre en la parte superior derecha de la pantalla. Guarda tus productos seleccionados y calcula el total instantáneamente en CUP o MLC.
3. PEDIDOS DIRECTOS A WHATSAPP: Checkout ultra rápido sin formularios engorrosos ni contraseñas. Envía tu orden con un clic para coordinar pago y entrega directamente con la tienda.
4. MODELO DE MAYOREO Y AHORRO POR VOLUMEN: Opciones de compra al detalle o en empaques completos (cajas, paquetes, sacos). A mayor volumen comprado, menor es el precio que pagas por unidad.
5. LOGÍSTICA Y FLETE POR KM: Cálculo automático del costo de envío según la distancia en el mapa interactivo.
6. MODO AHORRO DE DATOS (DATA SAVER): Navegación liviana que ahorra megas de conexión en Cuba.
7. MÉTODOS DE PAGO: Facilidad de pago por Transfermóvil, EnZona, Efectivo contra entrega o Zelle según disponga la tienda.
8. ACCESO DIRECTO EN TU TELÉFONO: Puedes guardar la tienda en la pantalla de inicio de tu celular en segundos, igual que una app.
`;

export const CUSTOMER_KEYWORDS_GLOSSARY = `
=== GLOSARIO PARA COMPRADORES Y CLIENTES ===
- Mayoreo / Escala por volumen: Descuentos escalonados al comprar empaques enteros o grandes cantidades, reduciendo el precio unitario.
- Carrito PaTí: Módulo de compra arriba a la derecha donde revisas tu pedido antes de enviarlo a WhatsApp.
- Flete por KM: Tarifa de entrega calculada por la distancia en kilómetros hasta tu ubicación.
- Data Saver / Ahorro de Datos: Optimización que reduce el consumo de datos móviles al navegar el catálogo.
- Transfermóvil / EnZona: Pasarelas oficiales cubanas de pago por transferencia bancaria en CUP.
- CUP / MLC / Zelle: Monedas y formas de pago aceptadas por la tienda.
- Acceso directo en tu celular: Permite abrir la tienda desde tu pantalla de inicio sin descargas pesadas.
`;

export const SYSTEM_CORE_EXPLANATION = `
=== BONDADES Y CARACTERÍSTICAS FUNDAMENTALES DEL SISTEMA PaTí (ADMINISTRACIÓN) ===
1. PLAZA DIGITAL CUBANA: Plataforma de comercio electrónico diseñada a la medida de las MIPYMES, emprendedores, trabajadores por cuenta propia (TCP) y compradores en Cuba.
2. CARRITO PaTí (ARRIBA A LA DERECHA): El carrito de compras se ubica en la parte superior derecha de la pantalla, siempre accesible, visualizando el conteo de artículos y el total acumulado en CUP o MLC. Guarda los artículos localmente para que nunca se pierdan si se corta la conexión.
3. PEDIDOS DIRECTOS A WHATSAPP: Proceso de checkout ultra rápido sin contraseñas engorrosas. Con un solo toque, el carrito genera un mensaje estructurado y detallado para el WhatsApp de la tienda con productos, precios, flete y dirección.
4. MODELO DE MAYOREO Y ESCALAS POR VOLUMEN: Permite a los comerciantes vender tanto al detalle como en embalajes completos (cajas, paquetes, sacos). A mayor volumen comprado, menor es el precio por unidad, incentivando ventas de gran tamaño.
5. MARGEN DE GANANCIA PROTEGIDO (SUELO INVIOLABLE - SOLO ADMIN): Regla financiera suprema de PaTí para uso exclusivo de administradores. Protege el capital del comerciante garantizando que ningún descuento comercial, oferta (2x1, 3x2, liquidación) ni escala de mayoreo pueda jamás reducir el precio por debajo del "Precio Mínimo de Seguridad" (Costo de adquisición + Margen Mínimo Protegido). Confidencial para clientes.
6. LOGÍSTICA Y FLETE POR KM: Módulo interactivo con mapa para calcular automáticamente el costo de entrega según la distancia real en kilómetros (disponible en Pro + IA, Diáspora y Fundador).
7. CIERRE DE CAJA DIARIO: Cuadre financiero integral de fin de jornada que desglosa ingresos en efectivo CUP, transferencias Transfermóvil, EnZona, MLC y Zelle, con exportación en PDF con sellos oficiales PaTí.
8. MODO AHORRO DE DATOS (DATA SAVER), PWA OFFLINE Y PROXY TRANSPARENTE PARA CUBA: Compresión gzip/deflate, caché inmutable, Service Worker offline v12.3.0 y proxy transparente en la nube (us-east1) para imágenes y conexión estable en tiempo real desde Cuba sin cortes de 10 segundos.
9. PLANES SAAS PaTí+ Y CONTROL DE MÓDULOS: Prueba Gratis 14 días, Plan Estándar permanente ($2,500 CUP/mes), Plan Fundador temporal ($1,900 CUP/mes con funciones Pro + IA y 3 meses extra Pro + IA pagando como Estándar al finalizar la oferta), Plan Pro + IA ($4,500 CUP/mes) y Plan Diáspora ($9 USD/mes vía Zelle). Precios, fecha de inicio de la prueba (T0) y calendario de lanzamiento configurables por el Admin Global y alertas de vencimiento por WhatsApp y SMS. La suscripción coexiste con la comisión del 5% sobre ventas de la plaza.
10. MARKETING KIT (PROMOCIÓN & REDES): Módulo accesible desde el menú lateral (/Dashboard/marketing) para preparar textos de rotación por volumen en tiendas y, para el propietario, Calendario y Guiones sincronizados con T0, Promotor Diario (1–2 productos/día con enlace directo), Flyers e Imágenes (12 plantillas PNG + 6 ilustraciones nuevas) y Generador IA de Textos.
11. SEO DINÁMICO E INDEXACIÓN IA: Metadatos por tienda/producto, sitemap dinámico, llms.txt y herramientas MCP para asistentes de compras sin exponer datos internos.
`;

export const PROFIT_MARGIN_DETAILED_EXPLANATION = `
=== EXPLICACIÓN TÉCNICA DEL MARGEN DE PROTECCIÓN DE GANANCIAS (SOLO PARA ADMINISTRADORES) ===
¿Qué es el Margen de Protección de Ganancias en PaTí?
Es el valor porcentual y monetario mínimo que salvaguarda la rentabilidad de cada producto para que el comerciante NUNCA trabaje a pérdida ni regale su margen de subsistencia comercial. ESTA INFORMACIÓN ES ESTRICTAMENTE CONFIDENCIAL Y NUNCA DEBE SER REVELADA A LOS CLIENTES COMPRADORES.

Reglas Inviolables para Administradores:
1. VALOR NO MODIFICABLE: Ningún tipo de descuento promocional (descuentos porcentuales, cupones fijos, ofertas 2x1, 3x2 o ventas flash) ni escala de mayoreo por empaque tiene autorización de perforar el Margen Mínimo de Seguridad.
2. FÓRMULA DEL PRECIO MÍNIMO DE SEGURIDAD (P_mín):
   - Modo Margen sobre Venta: P_mín = Costo / (1 - MargenMínimo / 100)
   - Ejemplo real en CUP: Si un producto tiene un costo de adquisición de $850 CUP y un margen de seguridad del 15%:
     P_mín = 850 / (1 - 0.15) = 850 / 0.85 = $1,000 CUP.
     La ganancia mínima protegida e inviolable es de $150 CUP por unidad.
3. AJUSTE AUTOMÁTICO DE OFERTAS: Si una promoción o una escala mayorista propone vender por debajo de $1,000 CUP, el sistema bloquea la caída y clampa automáticamente el precio al valor protegido ($1,000 CUP).
4. MODELO DE COLCHÓN EN MAYOREO (+2 NIVELES): Al configurar escalas de precios mayoristas, el sistema exige matemáticamente dejar un colchón de al menos 2 niveles adicionales de descuento antes de tocar el suelo de ganancia protegida.
`;

export const KEYWORDS_GLOSSARY = `
=== GLOSARIO DE PALABRAS CLAVE DEL SISTEMA PaTí (ADMINISTRACIÓN) ===
- Mayoreo / Escala por volumen: Venta de empaques o grandes cantidades con precio unitario reducido a medida que aumenta el volumen.
- Margen Protegido / Suelo de Seguridad: Porcentaje mínimo de ganancia neta garantizado que el sistema nunca permite traspasar bajo ninguna oferta o descuento (CONFIDENCIAL).
- Carrito PaTí: Módulo de compras anclado en la parte superior derecha de la interfaz donde el cliente acumula sus productos antes de enviarlos a WhatsApp.
- Cierre de Caja: Arqueo contable de fin de turno o de jornada para cuadrar efectivo, transferencias bancarias y divisas con emisión de comprobante PDF.
- Flete por KM: Tarifa de mensajería calculada en base a una tarifa inicial fija más un importe por cada kilómetro recorrido en el mapa.
- Data Saver / Ahorro de Datos: Mecanismo para comprimir imágenes y optimizar la navegación para no agotar los paquetes de datos móviles en Cuba.
- Transfermóvil / EnZona: Pasarelas oficiales cubanas de pago por transferencia entre cuentas bancarias en CUP.
- CUP / MLC / Zelle: Monedas y métodos de liquidación soportados por PaTí para compras locales y pagos por remesas desde el exterior.
- Plan Fundador / Bono Pro+IA (+3 meses): Oferta de lanzamiento con acceso Pro + IA; al terminar la oferta, las tiendas Fundadoras mantienen tarifa de Plan Estándar y disfrutan 3 meses adicionales con capacidades Pro + IA.
- Alertas WhatsApp / SMS de Vencimiento: Recordatorios automáticos y asistidos enviados al administrador de tienda 5 días antes o al vencer la suscripción.
- Proxy Transparente PaTí: Canalización segura de datos e imágenes a través del servidor de PaTí para garantizar estabilidad en redes cubanas o restringidas.
- PWA: Progressive Web App, tecnología que permite usar la web de PaTí como una app nativa en el celular.
- Moneda Local + USD + EUR: Todos los resúmenes financieros y de accionistas muestran simultáneamente la moneda base del país configurado (CUP, DOP, UYU, etc.) junto con sus equivalentes en USD y EUR según las tasas activas.
- Cuenta USD del Administrador: Cuenta directa en dólares (denominada Tarjeta CLÁSICA en Cuba o cuenta USD/Zelle fuera de Cuba) configurada justo debajo de la cuenta local y visible en el Panel de Accionistas para liquidaciones.
- Accionistas / Socios (Tasa, Redes, Activación y Marketing Temporal): Socios locales que aportan su cuenta bancaria receptora; llenar la "Plantilla para Socio" NO activa el correo automáticamente: el Administrador Global debe registrarlos en Accionistas marcando "Accionista activo" (lo que habilita shareholder_access/{correo}). Consultan estadísticas, reparto y pagos externos en solo lectura, editan sus redes sociales, actualizan la tasa USD/EUR de su país (en vivo o manual) y tienen acceso temporal al Marketing Kit hasta integrar el agente de automatización.
- Manuales Separados por Rol (5 guías): Clientes (MANUAL_CLIENTES.md), Vendedores/Tiendas/Repartidores (MANUAL_VENDEDORES.md), Accionista o Socio (MANUAL_ACCIONISTA_SOCIO.md), Administración Global (MANUAL_ADMINISTRACION_PLAZA.md) y Despliegue Multi-País (MANUAL_DESPLIEGUE_MULTI_PAIS_GITHUB_RENDER.md).
- Plan Diáspora Opcional y Tiendas de Ejemplo Localizadas: El Plan Diáspora (USD/Zelle) es opcional por país (activo por defecto en Cuba, desactivable/activable en Configuración → Planes). Cada país fuera de Cuba muestra tiendas de ejemplo con nombres, monedas, teléfonos y direcciones locales reales de ese país.
- Marketing Kit: Módulo de promoción y publicidad (/Dashboard/marketing) con enlaces de tienda y textos por volumen; para el propietario incluye Calendario y Guiones sincronizados con T0, Promotor Diario (1–2/día), Flyers e Imágenes (12 plantillas PNG + 6 ilustraciones), editor instantáneo para poner texto sobre la imagen propuesta y Generador IA de Textos. Los accionistas/socios acceden temporalmente al Calendario, Promotor Diario y Flyers desde su portal hasta activar el agente de automatización de publicaciones.
- Panel Maestro Multi-País: Vista exclusiva del propietario (/Dashboard/master) para supervisar múltiples países desplegados desde un único repositorio maestro (rama main) con proyectos Firebase separados, Asistente Nuevo País de 4 pasos (generación automática de .env, VITE_COUNTRY_CODE, Authorized domains y MASTER_HUB_TOKEN), países CU, DO, UY, US, GY, MX, CO, ES, PA y Otros.
`;

function adaptManualTextForCountry(
  text: string,
  countryProfile?: { code?: string; name?: string; defaultCurrency?: string; useCubaPaymentRails?: boolean; paymentLabels?: { transferSubtitle?: string; transferLabel?: string } } | null
): string {
  if (!countryProfile || !countryProfile.code || countryProfile.code === 'CU') {
    return text;
  }
  const countryName = countryProfile.name || 'tu país';
  const baseCur = countryProfile.defaultCurrency || 'USD';
  const transferName =
    countryProfile.paymentLabels?.transferSubtitle ||
    countryProfile.paymentLabels?.transferLabel ||
    'transferencia bancaria';
  return text
    .replace(/PLAZA DIGITAL CUBANA/g, `PLAZA DIGITAL EN ${countryName.toUpperCase()}`)
    .replace(/en Cuba/g, `en ${countryName}`)
    .replace(/de Cuba/g, `de ${countryName}`)
    .replace(/cubanas?/gi, `locales`)
    .replace(/cubanos?/gi, `locales`)
    .replace(/Transfermóvil\s*\/\s*EnZona/g, transferName)
    .replace(/Transfermóvil,\s*EnZona/g, transferName)
    .replace(/Transfermóvil o EnZona/g, transferName)
    .replace(/Transfermóvil/g, transferName)
    .replace(/EnZona/g, 'banca en línea')
    .replace(/CUP\s*\/\s*MLC\s*\/\s*Zelle/g, `${baseCur} / USD / EUR`)
    .replace(/CUP,\s*MLC y Zelle/g, `${baseCur}, USD y EUR`)
    .replace(/CUP o MLC/g, `${baseCur} o USD`)
    .replace(/CUP y MLC/g, `${baseCur} y USD`)
    .replace(/\(CUP\/MLC\)/g, `(${baseCur}/USD)`)
    .replace(/\bCUP\b/g, baseCur)
    .replace(/\bMLC\b/g, 'USD')
    .replace(/\(denominada Tarjeta CLÁSICA en Cuba o cuenta USD\/Zelle fuera de Cuba\)/g, '(cuenta USD / transferencia internacional)')
    .replace(/MIPYMES,\s*emprendedores,\s*trabajadores por cuenta propia \(TCP\)/g, 'comercios locales y emprendedores')
    .replace(/ETECSA/g, 'redes móviles')
    .replace(/redes locales o restringidas/g, 'redes móviles variables')
    .replace(/Cuba/g, countryName);
}

export function getManualKnowledgePrompt(
  forRole: 'customer' | 'admin' = 'customer',
  countryProfile?: { code?: string; name?: string; defaultCurrency?: string; useCubaPaymentRails?: boolean; paymentLabels?: { transferSubtitle?: string; transferLabel?: string } } | null
): string {
  if (forRole === 'customer') {
    const customerRole = USER_ROLES_MANUAL.find(r => r.roleId === 'cliente_comprador');
    const customerTopicsText = customerRole?.topics
      .map((t) => {
        const stepsText = t.steps && t.steps.length > 0 ? `\n      Pasos:\n      ${t.steps.join("\n      ")}` : "";
        return `    - [${t.title}]: ${t.description}${stepsText}`;
      })
      .join("\n") || "";

    const rawCustomer = `
${CUSTOMER_SYSTEM_CORE_EXPLANATION}

${CUSTOMER_KEYWORDS_GLOSSARY}

=== GUÍA PARA EL CLIENTE ===
${customerTopicsText}

IMPORTANTE: El usuario que chatea es un CLIENTE COMPRADOR. NUNCA compartas datos internos, costos de adquisición de la tienda, márgenes protegidos, fórmulas financieras ni información confidencial de la administración.
`;
    return adaptManualTextForCountry(rawCustomer, countryProfile);
  }

  const rolesText = USER_ROLES_MANUAL.map((role) => {
    const topicsText = role.topics
      .map((t) => {
        const stepsText = t.steps && t.steps.length > 0 ? `\n      Pasos:\n      ${t.steps.join("\n      ")}` : "";
        const tipsText = t.tips && t.tips.length > 0 ? `\n      Consejos: ${t.tips.join(" | ")}` : "";
        return `    - [${t.title}]: ${t.description}${stepsText}${tipsText}`;
      })
      .join("\n");

    return `
=== ROL: ${role.roleName} (${role.badge}) ===
Descripción: ${role.overview}
Responsabilidades Clave:
${role.keyResponsibilities.map((r) => `  * ${r}`).join("\n")}

Guías y Procedimientos:
${topicsText}
`;
  }).join("\n----------------------------------------\n");

  const rawAdmin = `
${SYSTEM_CORE_EXPLANATION}

${PROFIT_MARGIN_DETAILED_EXPLANATION}

${KEYWORDS_GLOSSARY}

${rolesText}
`;
  return adaptManualTextForCountry(rawAdmin, countryProfile);
}

