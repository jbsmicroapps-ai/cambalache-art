// ==========================================================================
// CAMBALACHE ART — Catálogo, Precios, Accesorios y Galería
// Fácil de actualizar cuando Micaela sume sus fotos propias o ajuste precios.
// ==========================================================================

export const BRAND = {
  name: 'Cambalache Art',
  owner: 'Micaela Jimenez Gallardo',
  whatsappNumber: '5492236816289',
  whatsappDisplay: '223 681-6289',
  instagramHandle: '@cambalache.art',
  instagramUrl: 'https://www.instagram.com/cambalache.art/',
  location: 'Argentina',
  leadTimeDays: 15,
};

export const PRICING = {
  baseBudita: 30000,
  extraAccessory: 5000,
  shipping: {
    mdp: {
      id: 'mdp',
      label: 'Mar del Plata',
      description: 'Envío dentro de Mar del Plata',
      cost: 19500,
    },
    other: {
      id: 'other',
      label: 'Otras regiones',
      description: 'Envío a resto del país (Argentina)',
      cost: 26400,
    },
  },
  mercadoPagoAlias: 'cambalache.art.mp',
};

export const ACCESSORIES = [
  { name: 'Anteojos en porcelana fría', price: PRICING.extraAccessory, included: false },
  { name: 'Sombrero / Gorra / Vincha', price: PRICING.extraAccessory, included: false },
  { name: 'Guitarra o instrumento mini', price: PRICING.extraAccessory, included: false },
  { name: 'Micrófono', price: PRICING.extraAccessory, included: false },
  { name: 'Logo o camiseta pintada', price: PRICING.extraAccessory, included: false },
  { name: 'Mate con bombilla', price: PRICING.extraAccessory, included: false },
  { name: 'Copa / Trofeo mini', price: PRICING.extraAccessory, included: false },
  { name: 'Caja personalizada con stickers (Incluida)', price: 0, included: true },
];

export const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'musica', label: 'Música & Rock' },
  { id: 'deporte', label: 'Ídolos & Deporte' },
  { id: 'familia', label: 'Familia & Retratos' },
  { id: 'pop', label: 'Pop & Packaging' },
  { id: 'otros', label: 'Otros Trabajos' },
];

export const PRODUCTS = [
  {
    id: 'budita-rock',
    title: 'Budita Ícono de Rock & Música',
    category: 'musica',
    categoryLabel: 'Música & Rock',
    badge: 'Más pedido',
    badgeStyle: 'badge-tag',
    image: 'assets/images/budita-rock.jpg',
    description:
      'Convertimos a tu músico, cantante o banda favorita en un Budita irrepetible. Pintado a mano con acrílicos vibrantes y accesorios modelados en porcelana fría.',
    details: ['Guitarra / Micrófono mini', 'Anteojos y sombrero', 'Caja + stickers'],
    defaultAccessories: ['Caja personalizada con stickers (Incluida)'],
    keywords: 'rock musica cantante guitarra microfono banda anteojos sombrero yeso',
  },
  {
    id: 'budita-deporte',
    title: 'Budita Campeón & Ídolo Deportivo',
    category: 'deporte',
    categoryLabel: 'Ídolos & Deporte',
    badge: 'Edición Fan',
    badgeStyle: 'badge-tag--cyan',
    image: 'assets/images/budita-deporte.jpg',
    description:
      'Tu futbolista, deportista o camiseta del alma en versión Budita. Incluye detalles de indumentaria pintados a pincel, número, escudo y copa o pelota en porcelana fría.',
    details: ['Camiseta y escudo a mano', 'Copa / pelota mini', 'Caja + stickers'],
    defaultAccessories: ['Caja personalizada con stickers (Incluida)'],
    keywords: 'futbol argentina seleccion messi maradona deporte camiseta copa trofeo club',
  },
  {
    id: 'budita-familiar',
    title: 'Budita Retrato Familiar o Amigos',
    category: 'familia',
    categoryLabel: 'Familia & Retratos',
    badge: 'Regalo Único',
    badgeStyle: 'badge-tag--purple',
    image: 'assets/images/budita-familiar.jpg',
    description:
      'Mandanos fotos de esa persona especial y la transformamos en Budita con su peinado, anteojos, ropa favorita, mate, profesión o hobby. ¡Un regalo que emociona!',
    details: ['100% a partir de tus fotos', 'Accesorios de su personalidad', 'Caja + stickers'],
    defaultAccessories: ['Caja personalizada con stickers (Incluida)'],
    keywords: 'familiar amigo pareja cumpleanos regalo personalizado foto mate anteojos gorro',
  },
  {
    id: 'budita-pop-box',
    title: 'Budita Pop + Caja con Stickers',
    category: 'pop',
    categoryLabel: 'Pop & Packaging',
    badge: 'Listo para regalar',
    badgeStyle: 'badge-tag',
    image: 'assets/images/budita-caja.jpg',
    description:
      'Personajes de cine, series, anime o cultura pop creados al detalle. Todos nuestros Buditas se entregan en una caja intervenida con stickers del personaje elegido.',
    details: ['Personajes de cine y series', 'Detalles en porcelana fría', 'Caja con stickers temáticos'],
    defaultAccessories: ['Caja personalizada con stickers (Incluida)'],
    keywords: 'pop cine series anime disney marvel caja regalo stickers packaging corona',
  },
  {
    id: 'budita-duo-coleccion',
    title: 'Colección o Dúo de Buditas',
    category: 'musica',
    categoryLabel: 'Música & Rock',
    badge: 'Combo Especial',
    badgeStyle: 'badge-tag--cyan',
    image: 'assets/images/hero-buditas.jpg',
    description:
      '¿Querés una pareja, tu banda completa o varios personajes para tu estantería? Armamos dúos y colecciones personalizadas combinando colores y accesorios a tu gusto.',
    details: ['2 o más personajes', 'Paleta y poses a medida', 'Cajas personalizadas'],
    defaultAccessories: ['Caja personalizada con stickers (Incluida)'],
    keywords: 'duo pareja banda coleccion varios personajes combo amigos musica pop',
  },
  {
    id: 'otros-trabajos-artesanales',
    title: 'Adornos y Pintura Artesanal',
    category: 'otros',
    categoryLabel: 'Otros Trabajos',
    badge: 'A pedido',
    badgeStyle: 'badge-tag--purple',
    image: 'assets/images/otros-trabajos.jpg',
    description:
      'Además de nuestros Buditas, creamos adornos en porcelana fría y piezas pintadas a mano sobre madera, yeso, vidrio y tela con diseños originales llenos de color.',
    details: ['Porcelana fría', 'Madera, yeso, vidrio y tela', 'Diseños personalizados'],
    defaultAccessories: ['Caja personalizada con stickers (Incluida)'],
    keywords: 'madera vidrio tela porcelana fria adornos cajas frascos pintura decoracion',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'Trío Pop & Rock en Yeso',
    tag: 'Colección Buditas',
    materials: 'Yeso artesanal · Porcelana fría · Pintura acrílica',
    image: 'assets/images/hero-buditas.jpg',
    wide: true,
  },
  {
    id: 'gal-2',
    title: 'Budita Rockero con Guitarra',
    tag: 'Música & Rock',
    materials: 'Anteojos, galera y guitarra modelados en porcelana fría',
    image: 'assets/images/budita-rock.jpg',
    wide: false,
  },
  {
    id: 'gal-3',
    title: 'Budita Campeón Argentino',
    tag: 'Ídolos & Deporte',
    materials: 'Camiseta pintada a mano + copa dorada en porcelana fría',
    image: 'assets/images/budita-deporte.jpg',
    wide: false,
  },
  {
    id: 'gal-4',
    title: 'Retrato Personalizado con Mate',
    tag: 'Familia & Regalos',
    materials: 'Basado en fotos reales · Gorro, anteojos y mate mini',
    image: 'assets/images/budita-familiar.jpg',
    wide: false,
  },
  {
    id: 'gal-5',
    title: 'Caja Personalizada con Stickers',
    tag: 'Packaging Incluido',
    materials: 'Caja intervenida con stickers del personaje elegido',
    image: 'assets/images/budita-caja.jpg',
    wide: false,
  },
  {
    id: 'gal-6',
    title: 'Mesa del Taller de Cambalache',
    tag: 'Proceso Artesanal',
    materials: 'Acrílicos vibrantes, pinceles finos y modelado 100% manual',
    image: 'assets/images/taller-micaela.jpg',
    wide: false,
  },
  {
    id: 'gal-7',
    title: 'Pintura en Madera, Vidrio y Porcelana',
    tag: 'Otros Trabajos',
    materials: 'Cajas, frascos y adornos decorativos hechos a pedido',
    image: 'assets/images/otros-trabajos.jpg',
    wide: true,
  },
];
