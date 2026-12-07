/**
 * Catálogo inicial de ítems de "El Abismo de los Ecos".
 * Incluye 18 ítems distribuidos entre armas, armaduras, pociones y reliquias.
 */
const CATALOGO_ITEMS = [
  // Pociones
  { nombre: 'Poción Menor', tipo: 'pocion', valor_efecto: 30, rareza: 'comun', precio_base: 18 },
  { nombre: 'Vial de Sangre Negra', tipo: 'pocion', valor_efecto: 55, rareza: 'raro', precio_base: 38 },
  { nombre: 'Elixir del Sepulcro', tipo: 'pocion', valor_efecto: 85, rareza: 'maldito', precio_base: 60 },

  // Armas
  { nombre: 'Daga Oxidada', tipo: 'arma', valor_efecto: 4, rareza: 'comun', precio_base: 22 },
  { nombre: 'Espada Mellada', tipo: 'arma', valor_efecto: 6, rareza: 'comun', precio_base: 32 },
  { nombre: 'Hacha del Verdugo', tipo: 'arma', valor_efecto: 9, rareza: 'raro', precio_base: 58 },
  { nombre: 'Daga Espectral', tipo: 'arma', valor_efecto: 11, rareza: 'raro', precio_base: 72 },
  { nombre: 'Mandoble de Ceniza', tipo: 'arma', valor_efecto: 15, rareza: 'maldito', precio_base: 105 },
  { nombre: 'Lanza del Último Suspiro', tipo: 'arma', valor_efecto: 18, rareza: 'maldito', precio_base: 130 },

  // Armaduras
  { nombre: 'Jubón Raído', tipo: 'armadura', valor_efecto: 2, rareza: 'comun', precio_base: 20 },
  { nombre: 'Cota de Hierro Frío', tipo: 'armadura', valor_efecto: 4, rareza: 'comun', precio_base: 38 },
  { nombre: 'Coraza del Vigía Caído', tipo: 'armadura', valor_efecto: 7, rareza: 'raro', precio_base: 68 },
  { nombre: 'Manto de Hueso Trenzado', tipo: 'armadura', valor_efecto: 10, rareza: 'maldito', precio_base: 110 },

  // Reliquias (cada una con efecto pasivo propio definido en reliquias.js)
  { nombre: 'Colmillo de Sanguijuela', tipo: 'reliquia', valor_efecto: 4, rareza: 'raro', precio_base: 65 },
  { nombre: 'Ojo de Cuervo Ciego', tipo: 'reliquia', valor_efecto: 20, rareza: 'raro', precio_base: 70 },
  { nombre: 'Moneda del Barquero', tipo: 'reliquia', valor_efecto: 35, rareza: 'comun', precio_base: 48 },
  { nombre: 'Corazón de Piedra Muda', tipo: 'reliquia', valor_efecto: 3, rareza: 'raro', precio_base: 62 },
  { nombre: 'Sello de la Agonía', tipo: 'reliquia', valor_efecto: 8, rareza: 'maldito', precio_base: 95 },
];

module.exports = CATALOGO_ITEMS;
