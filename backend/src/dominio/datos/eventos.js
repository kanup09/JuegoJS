/**
 * Catálogo de eventos aleatorios de riesgo/recompensa en el abismo.
 */
const EVENTOS_ABISMO = [
  {
    codigo: 'altar_sangre',
    titulo: 'Altar de Sangre Coagulada',
    descripcion: 'Un cuenco de basalto aún tibio exige un tributo vivo a cambio de filo y furia.',
    etiquetaAceptar: 'Ofrecer sangre (-18 HP, +3 Ataque base)',
    riesgoAceptar: 'medio',
    etiquetaRechazar: 'Apartar la vista y descender',
    resolverAceptar(partida) {
      const costoHp = Math.min(18, Math.max(1, partida.hpActual - 1));
      if (partida.hpActual <= 18) {
        partida.recibirDano(partida.hpActual);
        return [
          'El altar bebe hasta tu última gota de aliento.',
          'Tu cuerpo se desploma sobre la piedra fría.',
        ];
      }
      partida.recibirDano(costoHp);
      partida.ataqueBase += 3;
      return [
        `Dejás caer tu sangre sobre la runa (-${costoHp} HP).`,
        'Una fuerza oscura endurece tu brazo (+3 Ataque base).',
      ];
    },
  },
  {
    codigo: 'cofre_maldito',
    titulo: 'Cofre Sellado con Cera Negra',
    descripcion: 'Entre raíces secas reposa un cofre que late suavemente. Algo respira adentro.',
    etiquetaAceptar: 'Forzar la cerradura (Oro o trampa)',
    riesgoAceptar: 'alto',
    etiquetaRechazar: 'Dejarlo cerrado y seguir bajando',
    resolverAceptar(partida) {
      if (Math.random() < 0.65) {
        const oroGanado = 28 + partida.pisoActual * 6;
        const oroReal = partida.ganarOro(oroGanado);
        return [
          'La cerradura cede con un chasquido húmedo.',
          `Recogés ${oroReal} piezas de oro manchadas de ceniza.`,
        ];
      }
      const dano = 12 + partida.pisoActual * 3;
      partida.recibirDano(dano);
      return [
        'Una aguja oxidada se dispara desde la cerradura al abrirla.',
        `El veneno te desgarra por dentro (-${dano} HP).`,
      ];
    },
  },
  {
    codigo: 'fuente_oscura',
    titulo: 'Fuente de Agua Estancada',
    descripcion: 'Un hilo de agua negra gotea desde el techo sobre una pila agrietada.',
    etiquetaAceptar: 'Beber del agua oscura (Curación incierta)',
    riesgoAceptar: 'bajo',
    etiquetaRechazar: 'Evitar el agua y continuar',
    resolverAceptar(partida) {
      if (Math.random() < 0.75) {
        const curacion = 25 + partida.pisoActual * 3;
        const curado = partida.curar(curacion);
        return [
          'El líquido sabe a hierro y tierra mojada, pero calma tus heridas.',
          `Recuperás ${curado} HP.`,
        ];
      }
      const dano = 10 + partida.pisoActual * 2;
      partida.recibirDano(dano);
      return [
        'Al tragar sentís ceniza viva quemándote la garganta.',
        `Perdés ${dano} HP.`,
      ];
    },
  },
  {
    codigo: 'peregrino_mudo',
    titulo: 'Cadáver del Cartógrafo',
    descripcion: 'Un errante antiguo yace sentado contra el muro, aferrando una bolsa y un escudo roto.',
    etiquetaAceptar: 'Registrar sus pertenencias (Oro y defensa)',
    riesgoAceptar: 'bajo',
    etiquetaRechazar: 'Respetar su descanso y descender',
    resolverAceptar(partida) {
      if (Math.random() < 0.7) {
        const oroReal = partida.ganarOro(18 + partida.pisoActual * 4);
        partida.defensaBase += 1;
        return [
          `Rescatás una placa intacta (+1 Defensa base) y ${oroReal} de oro.`,
          'El cadáver parece sonreír en la penumbra.',
        ];
      }
      const dano = 14 + partida.pisoActual * 2;
      partida.recibirDano(dano);
      return [
        'Al tocar el cuerpo, una nube de esporas negras estalla en tu rostro.',
        `Retrocedés ahogado (-${dano} HP).`,
      ];
    },
  },
];

function obtenerEventoPorCodigo(codigo) {
  return EVENTOS_ABISMO.find((evento) => evento.codigo === codigo) || null;
}

module.exports = {
  EVENTOS_ABISMO,
  obtenerEventoPorCodigo,
};
