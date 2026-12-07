const { obtenerEfectoReliquia } = require('./datos/reliquias');

const PRIORIDAD_RAREZA = {
  comun: 1,
  raro: 2,
  maldito: 3,
};

/**
 * Entidad de dominio que representa el estado vivo de una partida en curso.
 */
class PartidaJugador {
  constructor({
    id,
    usuario_id,
    piso_actual,
    hp_actual,
    hp_max,
    ataque_base,
    defensa_base,
    oro,
    estado,
    tipo_sala,
    datos_sala,
    inventario = [],
    mejora_oro = 0,
  }) {
    this.id = Number(id);
    this.usuarioId = Number(usuario_id);
    this.pisoActual = Number(piso_actual);
    this.hpActual = Number(hp_actual);
    this.hpMax = Number(hp_max);
    this.ataqueBase = Number(ataque_base);
    this.defensaBase = Number(defensa_base);
    this.oro = Number(oro);
    this.estado = estado;
    this.tipoSala = tipo_sala;
    this.datosSala = typeof datos_sala === 'string' ? JSON.parse(datos_sala) : datos_sala;
    this.inventario = inventario.map((item) => ({
      ...item,
      equipado: Boolean(item.equipado),
      valor_efecto: Number(item.valor_efecto),
      cantidad: Number(item.cantidad),
    }));
    this.mejoraOro = Number(mejora_oro) || 0;
  }

  obtenerReliquiaEquipada() {
    const item = this.inventario.find((entry) => entry.tipo === 'reliquia' && entry.equipado);
    if (!item) return null;
    return {
      item,
      efecto: obtenerEfectoReliquia(item.nombre),
    };
  }

  obtenerAtaqueTotal() {
    let total = this.ataqueBase;
    for (const item of this.inventario) {
      if (!item.equipado) continue;
      if (item.tipo === 'arma') {
        total += item.valor_efecto;
      } else if (item.tipo === 'reliquia') {
        const efecto = obtenerEfectoReliquia(item.nombre);
        if (efecto && efecto.obtenerBonusAtaque) {
          total += efecto.obtenerBonusAtaque(item.valor_efecto);
        }
      }
    }
    return total;
  }

  obtenerDefensaTotal() {
    let total = this.defensaBase;
    for (const item of this.inventario) {
      if (!item.equipado) continue;
      if (item.tipo === 'armadura') {
        total += item.valor_efecto;
      } else if (item.tipo === 'reliquia') {
        const efecto = obtenerEfectoReliquia(item.nombre);
        if (efecto && efecto.obtenerBonusDefensa) {
          total += efecto.obtenerBonusDefensa(item.valor_efecto);
        }
      }
    }
    return total;
  }

  curar(cantidad) {
    const antes = this.hpActual;
    this.hpActual = Math.min(this.hpMax, this.hpActual + Math.max(0, Math.floor(cantidad)));
    return this.hpActual - antes;
  }

  recibirDano(cantidad) {
    const dano = Math.max(0, Math.floor(cantidad));
    this.hpActual = Math.max(0, this.hpActual - dano);
    return dano;
  }

  ganarOro(cantidadBase) {
    const bonusHub = 1 + this.mejoraOro * 0.1;
    const reliquia = this.obtenerReliquiaEquipada();
    const bonusReliquia =
      reliquia && reliquia.efecto && reliquia.efecto.obtenerMultiplicadorOro
        ? reliquia.efecto.obtenerMultiplicadorOro(reliquia.item.valor_efecto)
        : 0;
    const totalGanado = Math.max(1, Math.round(cantidadBase * (bonusHub + bonusReliquia)));
    this.oro += totalGanado;
    return totalGanado;
  }

  gastarOro(cantidad) {
    if (this.oro < cantidad) {
      return false;
    }
    this.oro -= cantidad;
    return true;
  }

  estaMuerto() {
    return this.hpActual <= 0;
  }

  obtenerMejorItemEquipado() {
    const equipados = this.inventario.filter((item) => item.equipado);
    if (equipados.length === 0) return null;

    equipados.sort((a, b) => {
      if (b.valor_efecto !== a.valor_efecto) {
        return b.valor_efecto - a.valor_efecto;
      }
      return (PRIORIDAD_RAREZA[b.rareza] || 0) - (PRIORIDAD_RAREZA[a.rareza] || 0);
    });

    return equipados[0];
  }

  calcularPoderEspectro() {
    return this.obtenerAtaqueTotal() + this.obtenerDefensaTotal() + this.pisoActual * 2;
  }

  calcularEsenciaMuerte() {
    return Math.floor(this.oro * 0.5) + this.pisoActual * 5;
  }
}

module.exports = PartidaJugador;
