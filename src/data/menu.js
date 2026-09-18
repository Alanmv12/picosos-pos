// ─── Menú completo de Picoso's Snack ───────────────────────────────────────
// Basado en el menú oficial. Aquí puedes agregar, quitar o cambiar precios.

export const CATEGORIAS = [
  'Lo más pedido',
  'Alitas',
  'Boneless',
  'Papas',
  'Snacks',
  'Bebidas',
]

export const PRODUCTOS = [
  // ── ALITAS ──────────────────────────────────────────────────────────────
  {
    id: 'ali-medio',
    nombre: 'Alitas ½ kg',
    precio: 95,
    categoria: 'Alitas',
    descripcion: 'Crujientes alitas con salsa a elegir + zanahoria, apio y elote',
    popular: true,
    maxSalsas: 2,
  },
  {
    id: 'ali-kilo',
    nombre: 'Alitas 1 kg',
    precio: 170,
    categoria: 'Alitas',
    descripcion: 'Alitas crujientes con dos salsas a elegir + guarnición',
    popular: true,
    maxSalsas: 4,
  },

  // ── BONELESS ─────────────────────────────────────────────────────────────
  {
    id: 'bon-300',
    nombre: 'Boneless 300g',
    precio: 130,
    categoria: 'Boneless',
    descripcion: 'Pechuga empanizada bañada en tu salsa favorita + apio y zanahoria',
    popular: true,
    maxSalsas: 1,
  },
  {
    id: 'bon-kilo',
    nombre: 'Boneless 1 kg',
    precio: 350,
    categoria: 'Boneless',
    descripcion: 'Boneless con cuatro salsas a elegir + guarnición',
    popular: false,
    maxSalsas: 4,
  },

  // ── PAPAS ────────────────────────────────────────────────────────────────
  {
    id: 'pap-fran-300',
    nombre: 'Papas Francesa 300g',
    precio: 50,
    categoria: 'Papas',
    descripcion: 'Crujientes papas a la francesa',
    popular: false,
  },
  {
    id: 'pap-fran-600',
    nombre: 'Papas Francesa 600g',
    precio: 90,
    categoria: 'Papas',
    descripcion: 'Crujientes papas a la francesa tamaño grande',
    popular: true,
  },
  {
    id: 'pap-gajo-250',
    nombre: 'Papas Gajo 250g',
    precio: 60,
    categoria: 'Papas',
    descripcion: 'Papas en gajo crujientes',
    popular: false,
  },
  {
    id: 'pap-gajo-500',
    nombre: 'Papas Gajo 500g',
    precio: 100,
    categoria: 'Papas',
    descripcion: 'Papas en gajo crujientes tamaño grande',
    popular: false,
  },
  {
    id: 'pap-salchi',
    nombre: 'Papas + Salchipulpos',
    precio: 60,
    categoria: 'Papas',
    descripcion: 'Papas a la francesa con divertidos salchipulpos',
    popular: false,
  },
  {
    id: 'pap-waffle',
    nombre: 'Papas Waffle + Pollo',
    precio: 70,
    categoria: 'Papas',
    descripcion: 'Papas waffle (150g) + pollo empanizado (150g) en salsa dulce ahumada',
    popular: false,
  },
  {
    id: 'pap-cheddar',
    nombre: 'Papas Cheddar + Tocino',
    precio: 70,
    categoria: 'Papas',
    descripcion: 'Papas a la francesa bañadas en queso cheddar con tocino',
    popular: true,
  },

  // ── SNACKS ───────────────────────────────────────────────────────────────
  {
    id: 'sal-nat',
    nombre: 'Salchipulpos Naturales',
    precio: 65,
    categoria: 'Snacks',
    descripcion: 'Salchipulpos naturales, salséalos a tu gusto',
    popular: false,
  },
  {
    id: 'sal-pic',
    nombre: 'Salpicosos',
    precio: 70,
    categoria: 'Snacks',
    descripcion: 'Salchipulpos Salpicoso\'s, salséalos a tu gusto',
    popular: false,
    maxSalsas: 1,
  },
  {
    id: 'nachos',
    nombre: 'Nachos',
    precio: 70,
    categoria: 'Snacks',
    descripcion: 'Totopos crujientes con queso cheddar derretido',
    popular: true,
  },
  {
    id: 'band-1',
    nombre: 'Banderilla x1',
    precio: 35,
    categoria: 'Snacks',
    descripcion: 'Deliciosa banderilla crujiente con interior suave',
    popular: false,
  },
  {
    id: 'band-2',
    nombre: 'Banderilla x2',
    precio: 60,
    categoria: 'Snacks',
    descripcion: 'Dos banderillas crujientes',
    popular: false,
  },
  {
    id: 'ques-1',
    nombre: 'Quesitos x1',
    precio: 35,
    categoria: 'Snacks',
    descripcion: 'Trozo de mozzarella empanizado con centro suave y fundido',
    popular: false,
    maxSalsas: 1,
  },
  {
    id: 'ques-3',
    nombre: 'Quesitos x3',
    precio: 80,
    categoria: 'Snacks',
    descripcion: 'Tres trozos de mozzarella empanizados',
    popular: false,
    maxSalsas: 3,
  },
  {
    id: 'picositos',
    nombre: 'Picositos 4pz',
    precio: 60,
    categoria: 'Snacks',
    descripcion: 'Chile jalapeño relleno de queso crema y Takis Fuego',
    popular: true,
  },
  {
    id: 'choco-6',
    nombre: 'Choco-Balls 6pz',
    precio: 50,
    categoria: 'Snacks',
    descripcion: 'Preparación de chocolate con capa dorada crujiente + fruta a elegir',
    popular: false,
  },
  {
    id: 'choco-10',
    nombre: 'Choco-Balls 10pz',
    precio: 75,
    categoria: 'Snacks',
    descripcion: 'Preparación de chocolate con capa dorada crujiente + fruta a elegir',
    popular: false,
  },
  {
    id: 'infantil',
    nombre: 'Menú Infantil',
    precio: 90,
    categoria: 'Snacks',
    descripcion: 'Nuggets de dinosaurio (200g) + papas a la francesa (150g)',
    popular: false,
  },

  // ── BEBIDAS ───────────────────────────────────────────────────────────────
  {
    id: 'refresco',
    nombre: 'Refresco',
    precio: 23,
    categoria: 'Bebidas',
    descripcion: 'Refresco Coca-Cola',
    popular: false,
  },
]

// Filtra los populares para la categoría "Lo más pedido"
export function getProductosPorCategoria(categoria) {
  if (categoria === 'Lo más pedido') {
    return PRODUCTOS.filter((p) => p.popular)
  }
  return PRODUCTOS.filter((p) => p.categoria === categoria)
}

// Formatea precio en MXN
export function fmtMXN(n) {
  return '$' + Number(n).toFixed(2)
}
