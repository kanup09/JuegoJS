/**
 * Efectos únicos de cada reliquia al estar equipada.
 * Se vinculan por nombre para respetar el esquema obligatorio de `catalogo_items`.
 */
const EFECTOS_RELIQUIAS = {
  'Colmillo de Sanguijuela': {
    clave: 'vampirismo',
    descripcion: 'Drena HP al acertar un golpe',
    obtenerBonusAtaque: () => 1,
    obtenerBonusDefensa: () => 0,
    alGolpear({ valorEfecto }) {
      return { curacion: valorEfecto, mensaje: `El Colmillo de Sanguijuela absorbe ${valorEfecto} HP.` };
    },
  },
  'Ojo de Cuervo Ciego': {
    clave: 'critico',
    descripcion: 'Probabilidad de golpe crítico (150% daño)',
    obtenerBonusAtaque: () => 2,
    obtenerBonusDefensa: () => 0,
    obtenerProbabilidadCritico(valorEfecto) {
      return Math.min(0.5, valorEfecto / 100);
    },
  },
  'Moneda del Barquero': {
    clave: 'codicia',
    descripcion: 'Aumenta el oro obtenido tras combates',
    obtenerBonusAtaque: () => 0,
    obtenerBonusDefensa: () => 1,
    obtenerMultiplicadorOro(valorEfecto) {
      return valorEfecto / 100;
    },
  },
  'Corazón de Piedra Muda': {
    clave: 'regeneracion',
    descripcion: 'Regenera HP al descender a un nuevo piso',
    obtenerBonusAtaque: () => 0,
    obtenerBonusDefensa: (valorEfecto) => valorEfecto,
    alDescender({ valorEfecto }) {
      const curacion = valorEfecto * 2;
      return { curacion, mensaje: `El Corazón de Piedra Muda restaura ${curacion} HP al descender.` };
    },
  },
  'Sello de la Agonía': {
    clave: 'espinas',
    descripcion: 'Devuelve daño al atacante y potencia tu ataque',
    obtenerBonusAtaque: (valorEfecto) => Math.ceil(valorEfecto / 2),
    obtenerBonusDefensa: () => 0,
    alRecibirGolpe({ valorEfecto, enemigo }) {
      if (!enemigo || enemigo.hp_actual <= 0) return null;
      const danoReflejado = Math.max(2, Math.floor(valorEfecto * 0.75));
      enemigo.hp_actual = Math.max(0, enemigo.hp_actual - danoReflejado);
      return {
        danoReflejado,
        mensaje: `El Sello de la Agonía devuelve ${danoReflejado} de daño a ${enemigo.nombre}.`,
      };
    },
  },
};

function obtenerEfectoReliquia(nombre) {
  return EFECTOS_RELIQUIAS[nombre] || null;
}

module.exports = {
  EFECTOS_RELIQUIAS,
  obtenerEfectoReliquia,
};
