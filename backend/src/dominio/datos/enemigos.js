const PISO_JEFE_FINAL = 10;

const PLANTILLAS_ENEMIGOS = [
  // Pisos bajos (1 - 3)
  {
    nombre: 'Rata de Osario',
    descripcion: 'Roedor ciego y deforme que roe los restos de los últimos errantes.',
    hpBase: 26,
    ataqueBase: 6,
    oroBase: 10,
    pisoMin: 1,
    pisoMax: 4,
  },
  {
    nombre: 'Saqueador Quebrado',
    descripcion: 'Un antiguo buscador de reliquias cuya mente se disolvió en la penumbra.',
    hpBase: 32,
    ataqueBase: 7,
    oroBase: 14,
    pisoMin: 1,
    pisoMax: 5,
  },
  {
    nombre: 'Centinela de Hierro Oxidado',
    descripcion: 'Armadura hueca sostenida por un rencor antiguo y silencioso.',
    hpBase: 38,
    ataqueBase: 8,
    oroBase: 16,
    pisoMin: 2,
    pisoMax: 6,
  },

  // Pisos medios (4 - 7)
  {
    nombre: 'Sabueso de Ceniza',
    descripcion: 'Bestia esquelética que exhala brasas frías entre las grietas.',
    hpBase: 48,
    ataqueBase: 11,
    oroBase: 22,
    pisoMin: 4,
    pisoMax: 8,
  },
  {
    nombre: 'Penitente Desollado',
    descripcion: 'Arrastra cadenas de hierro mientras recita plegarias incomprensibles.',
    hpBase: 55,
    ataqueBase: 12,
    oroBase: 26,
    pisoMin: 4,
    pisoMax: 9,
  },
  {
    nombre: 'Tejedora de Ecos',
    descripcion: 'Figura encorvada que imita las voces de quienes cayeron más arriba.',
    hpBase: 52,
    ataqueBase: 14,
    oroBase: 28,
    pisoMin: 5,
    pisoMax: 9,
  },

  // Pisos profundos (7 - 9)
  {
    nombre: 'Caballero del Silencio',
    descripcion: 'Guarda la entrada hacia el fondo con una hoja teñida de hollín.',
    hpBase: 72,
    ataqueBase: 16,
    oroBase: 36,
    pisoMin: 7,
    pisoMax: 9,
  },
  {
    nombre: 'Engendro del Foso',
    descripcion: 'Masa de extremidades pálidas que se arrastra por las paredes húmedas.',
    hpBase: 78,
    ataqueBase: 17,
    oroBase: 40,
    pisoMin: 7,
    pisoMax: 9,
  },
];

const JEFE_ABISMO = {
  nombre: 'Malakor, el Eco Primordial',
  descripcion: 'En el corazón del Piso 10, un trono de lápidas rotas sostiene al devorador de memorias.',
  hpBase: 195,
  ataqueBase: 22,
  oroBase: 120,
};

module.exports = {
  PISO_JEFE_FINAL,
  PLANTILLAS_ENEMIGOS,
  JEFE_ABISMO,
};
