const { PLANTILLAS_ENEMIGOS, JEFE_ABISMO } = require('../datos/enemigos');

/**
 * Crea enemigos escalados por piso, espectros de tumbas y al Jefe del Abismo.
 */
class FabricaEnemigos {
  crearEnemigoParaPiso(piso) {
    const candidatos = PLANTILLAS_ENEMIGOS.filter(
      (enemigo) => piso >= enemigo.pisoMin && piso <= enemigo.pisoMax
    );
    const piscina = candidatos.length > 0 ? candidatos : PLANTILLAS_ENEMIGOS;
    const plantilla = piscina[Math.floor(Math.random() * piscina.length)];

    const factor = 1 + (piso - 1) * 0.22;
    const hpMax = Math.round(plantilla.hpBase * factor);
    const ataque = Math.round(plantilla.ataqueBase * (1 + (piso - 1) * 0.16));
    const oroRecompensa = Math.round(plantilla.oroBase * (1 + (piso - 1) * 0.15));

    return {
      nombre: plantilla.nombre,
      descripcion: plantilla.descripcion,
      hp_actual: hpMax,
      hp_max: hpMax,
      ataque,
      oro_recompensa: oroRecompensa,
      es_espectro: false,
      es_jefe: false,
    };
  }

  crearJefeFinal(piso) {
    return {
      nombre: JEFE_ABISMO.nombre,
      descripcion: JEFE_ABISMO.descripcion,
      hp_actual: JEFE_ABISMO.hpBase,
      hp_max: JEFE_ABISMO.hpBase,
      ataque: JEFE_ABISMO.ataqueBase,
      oro_recompensa: JEFE_ABISMO.oroBase,
      es_espectro: false,
      es_jefe: true,
      piso,
    };
  }

  crearEspectroDeTumba(datosTumba) {
    const poder = Number(datosTumba.poder_espectro) || 15;
    const hpMax = Math.max(45, Math.round(poder * 3.2));
    const ataque = Math.max(8, Math.round(poder * 0.65));

    return {
      nombre: `Espectro de ${datosTumba.jugador_caido}`,
      descripcion: `La sombra furiosa de ${datosTumba.jugador_caido} emerge de la piedra profanada.`,
      hp_actual: hpMax,
      hp_max: hpMax,
      ataque,
      oro_recompensa: Math.max(25, Math.round(poder * 1.4)),
      es_espectro: true,
      es_jefe: false,
      tumba_id: Number(datosTumba.tumba_id),
      item_botin_id: datosTumba.item_botin_id ? Number(datosTumba.item_botin_id) : null,
    };
  }
}

module.exports = FabricaEnemigos;
