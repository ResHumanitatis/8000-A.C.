// =============================================================================
// 8000 A.C. - CATÁLOGO Y DEFINICIÓN DE ARMAS PREHISTÓRICAS
// =============================================================================

const WEAPON_CATEGORIES = {
  CORTA: 'corta',               // 1 Mano: Se equipa en mano principal y/o secundaria
  SEGUNDA_MANO: 'segunda_mano', // Solo Mano Secundaria (escudos, rodelas, dagas de parada)
  DOS_MANOS: 'dos_manos'        // 2 Manos: Ocupa ambas manos, bloquea mano secundaria
};

const WEAPONS_CATALOG = {
  // --- CATEGORÍA 1: ARMAS CORTAS (1 MANO) ---
  macana_corta: {
    id: 'macana_corta',
    name: 'Macana de Sílex',
    category: WEAPON_CATEGORIES.CORTA,
    slotType: 'mano_ppal',
    hands: 1,
    damage: 12,
    range: 1.8,
    speed: 210,
    staminaCost: 14,
    materials: {
      'Madera': 4,
      'Sílex': 10
    },
    classes: ['cazador', 'guerrero', 'chaman', 'recolector', 'artesano'],
    desc: 'Espada corta de madera noble armada con lascas afiladas de sílex incrustadas.',
    actions: [
      {
        id: 'macana_hendiente',
        name: 'Golpe Hendiente',
        damageBonus: 0,
        range: 1.8,
        arc: 1.1,
        speed: 200,
        staminaCost: 12,
        cooldown: 0.8,
        icon: '🗡️',
        desc: 'Tajo rápido y firme con el filo de sílex que rasga el cuero de la presa.'
      },
      {
        id: 'macana_tajo_preciso',
        name: 'Tajo Preciso',
        damageBonus: 6,
        range: 1.9,
        arc: 1.0,
        speed: 240,
        staminaCost: 18,
        cooldown: 2.5,
        icon: '⚡',
        desc: 'Golpe certero a puntos vulnerables que inflige daño crítico superior.'
      },
      {
        id: 'macana_mutilar',
        name: 'Corte de Tendón',
        damageBonus: 3,
        range: 1.7,
        arc: 1.2,
        speed: 220,
        staminaCost: 16,
        cooldown: 3.5,
        icon: '🩸',
        desc: 'Ataque bajo a las articulaciones que frena e incapacita la marcha del animal.'
      },
      {
        id: 'macana_barrido',
        name: 'Tajo en Molinete',
        damageBonus: 4,
        range: 2.1,
        arc: 1.7,
        speed: 260,
        staminaCost: 22,
        cooldown: 4.0,
        icon: '🌪️',
        desc: 'Amplio barrido curvo que alcanza presas en semicírculo.'
      },
      {
        id: 'macana_pomo',
        name: 'Golpe de Pomo',
        damageBonus: 1,
        range: 1.5,
        arc: 0.9,
        speed: 180,
        staminaCost: 14,
        cooldown: 5.0,
        icon: '💥',
        desc: 'Impacto contundente con la empuñadura que empuja y descoloca al rival.'
      }
    ],
    offhandActions: [
      {
        id: 'macana_off_tajo',
        name: 'Tajo de Izquierda',
        damageBonus: -2,
        range: 1.7,
        arc: 1.0,
        speed: 190,
        staminaCost: 10,
        cooldown: 1.2,
        icon: '🗡️',
        desc: 'Ataque secundario rápido para mantener la presión de combate.'
      },
      {
        id: 'macana_off_parada',
        name: 'Parada Cortante',
        damageBonus: 2,
        range: 1.6,
        arc: 1.2,
        speed: 210,
        staminaCost: 14,
        cooldown: 3.0,
        icon: '⚔️',
        desc: 'Interpone el filo para frenar acometidas y contraatacar de inmediato.'
      },
      {
        id: 'macana_off_doble',
        name: 'Tajo Cruzado',
        damageBonus: 8,
        range: 1.8,
        arc: 1.3,
        speed: 280,
        staminaCost: 22,
        cooldown: 5.0,
        icon: '✖️',
        desc: 'Acometida coordinada con ambas manos descargando todo el peso del sílex.'
      }
    ]
  },

  cuchillo_silex: {
    id: 'cuchillo_silex',
    name: 'Cuchillo de Caza',
    category: WEAPON_CATEGORIES.CORTA,
    slotType: 'mano_ppal',
    hands: 1,
    damage: 7,
    range: 1.5,
    speed: 160,
    staminaCost: 8,
    materials: {
      'Madera': 2,
      'Sílex': 5
    },
    classes: ['cazador', 'guerrero', 'chaman', 'recolector', 'artesano'],
    desc: 'Hoja laminar tallada de sílex para estocadas ágiles y desuello rápido.',
    actions: [
      {
        id: 'cuchillo_estocada',
        name: 'Estocada Rápida',
        damageBonus: 0,
        range: 1.5,
        arc: 0.9,
        speed: 150,
        staminaCost: 7,
        cooldown: 0.6,
        icon: '🗡️',
        desc: 'Rápida punzada frontal de bajo consumo de resuello.'
      },
      {
        id: 'cuchillo_degüello',
        name: 'Tajo al Cuello',
        damageBonus: 5,
        range: 1.4,
        arc: 0.8,
        speed: 180,
        staminaCost: 12,
        cooldown: 2.2,
        icon: '🩸',
        desc: 'Ataque profundo a la yugular del animal.'
      },
      {
        id: 'cuchillo_desuello',
        name: 'Tajo Rastrero',
        damageBonus: 2,
        range: 1.6,
        arc: 1.1,
        speed: 170,
        staminaCost: 10,
        cooldown: 3.0,
        icon: '🔪',
        desc: 'Paso oblicuo con corte en carrera.'
      },
      {
        id: 'cuchillo_finta',
        name: 'Finta y Picotazo',
        damageBonus: 4,
        range: 1.7,
        arc: 1.0,
        speed: 190,
        staminaCost: 14,
        cooldown: 3.8,
        icon: '⚡',
        desc: 'Finta esquiva seguida de estocada sorpresiva.'
      },
      {
        id: 'cuchillo_rabia',
        name: 'Ráfaga de Filo',
        damageBonus: 7,
        range: 1.5,
        arc: 1.2,
        speed: 230,
        staminaCost: 18,
        cooldown: 5.5,
        icon: '🔥',
        desc: 'Serie veloz de cuchilladas implacables.'
      }
    ],
    offhandActions: [
      {
        id: 'cuchillo_off_punzada',
        name: 'Punzada Sorpresa',
        damageBonus: -1,
        range: 1.5,
        arc: 0.9,
        speed: 150,
        staminaCost: 7,
        cooldown: 1.0,
        icon: '🔪',
        desc: 'Rápida puñalada con la mano izquierda.'
      },
      {
        id: 'cuchillo_off_desvio',
        name: 'Desvío de Aguja',
        damageBonus: 1,
        range: 1.4,
        arc: 1.0,
        speed: 180,
        staminaCost: 10,
        cooldown: 2.8,
        icon: '🛡️',
        desc: 'Parada ágil que neutraliza zarpazos.'
      },
      {
        id: 'cuchillo_off_combo',
        name: 'Doble Daga',
        damageBonus: 6,
        range: 1.6,
        arc: 1.2,
        speed: 220,
        staminaCost: 16,
        cooldown: 4.5,
        icon: '⚔️',
        desc: 'Estocada combinada simultánea.'
      }
    ]
  },

  // --- CATEGORÍA 2: ARMAS DE SEGUNDA MANO ---
  escudo_cuero: {
    id: 'escudo_cuero',
    name: 'Rodela de Cuero y Mimbre',
    category: WEAPON_CATEGORIES.SEGUNDA_MANO,
    slotType: 'mano_sec',
    hands: 1,
    armor: 3,
    damage: 4,
    range: 1.4,
    speed: 240,
    staminaCost: 12,
    materials: {
      'Madera': 6,
      'Sílex': 4
    },
    classes: ['cazador', 'guerrero', 'chaman', 'recolector', 'artesano'],
    desc: 'Escudo circular trenzado forrado de cuero resistente para desviar acometidas.',
    actions: [],
    offhandActions: [
      {
        id: 'escudo_embestida',
        name: 'Golpe de Rodela',
        damageBonus: 2,
        range: 1.5,
        arc: 1.2,
        speed: 220,
        staminaCost: 14,
        cooldown: 2.0,
        icon: '🛡️',
        desc: 'Impacto frontal con la madera reforzada que empuja a la fiera.'
      },
      {
        id: 'escudo_bloqueo',
        name: 'Guardia Firme',
        damageBonus: 0,
        range: 0,
        arc: 0,
        speed: 180,
        staminaCost: 16,
        cooldown: 4.5,
        icon: '🔰',
        desc: 'Adopta postura cerrada reduciendo el daño de los próximos golpes.'
      },
      {
        id: 'escudo_desvio',
        name: 'Rechazo Ofensivo',
        damageBonus: 5,
        range: 1.6,
        arc: 1.3,
        speed: 250,
        staminaCost: 18,
        cooldown: 6.0,
        icon: '↩️',
        desc: 'Desvía la garra del animal y contraataca con el canto endurecido.'
      }
    ]
  },

  // --- CATEGORÍA 3: ARMAS LARGAS DE DOS MANOS ---
  lanza_pesada: {
    id: 'lanza_pesada',
    name: 'Lanza Larga con Punta de Sílex',
    category: WEAPON_CATEGORIES.DOS_MANOS,
    slotType: 'mano_ppal',
    hands: 2,
    damage: 22,
    range: 2.8,
    speed: 320,
    staminaCost: 24,
    materials: {
      'Madera': 8,
      'Sílex': 12
    },
    classes: ['cazador', 'guerrero', 'chaman', 'recolector', 'artesano'],
    desc: 'Arma larga a dos manos con astil de roble y punta foliácea; mantiene a las bestias a gran distancia.',
    actions: [
      {
        id: 'lanza_estocada',
        name: 'Estocada de Alcance',
        damageBonus: 0,
        range: 2.8,
        arc: 0.8,
        speed: 300,
        staminaCost: 18,
        cooldown: 1.2,
        icon: '🔱',
        desc: 'Potente golpe penetrante a gran distancia frontal manteniendo la fiera a raya.'
      },
      {
        id: 'lanza_ensartar',
        name: 'Ensartar al Asalto',
        damageBonus: 10,
        range: 3.0,
        arc: 0.7,
        speed: 340,
        staminaCost: 26,
        cooldown: 3.5,
        icon: '🎯',
        desc: 'Impulso hacia adelante con todo el peso corporal que perfora las defensas.'
      },
      {
        id: 'lanza_barrido',
        name: 'Barrido de Astil',
        damageBonus: 4,
        range: 2.4,
        arc: 1.8,
        speed: 310,
        staminaCost: 22,
        cooldown: 4.2,
        icon: '🌀',
        desc: 'Giro con el fuste de madera que derriba a los atacantes cercanos.'
      },
      {
        id: 'lanza_empalizada',
        name: 'Freno de Carga',
        damageBonus: 8,
        range: 2.9,
        arc: 0.9,
        speed: 320,
        staminaCost: 24,
        cooldown: 5.5,
        icon: '🛑',
        desc: 'Planta el regatón en el suelo para frenar animales a la carrera.'
      },
      {
        id: 'lanza_remate',
        name: 'Pica Mortal',
        damageBonus: 14,
        range: 2.7,
        arc: 0.8,
        speed: 360,
        staminaCost: 32,
        cooldown: 7.0,
        icon: '⚡',
        desc: 'Golpe supremo a dos manos que abate bestias colosales.'
      }
    ]
  },

  garrote_pesado: {
    id: 'garrote_pesado',
    name: 'Gran Maza de Hueso y Tronco',
    category: WEAPON_CATEGORIES.DOS_MANOS,
    slotType: 'mano_ppal',
    hands: 2,
    damage: 25,
    range: 2.1,
    speed: 380,
    staminaCost: 28,
    materials: {
      'Madera': 12,
      'Sílex': 6
    },
    classes: ['cazador', 'guerrero', 'chaman', 'recolector', 'artesano'],
    desc: 'Colosal maza a dos manos capaz de quebrar cornamentas y defensas pesadas.',
    actions: [
      {
        id: 'garrote_machacar',
        name: 'Machaque Descendente',
        damageBonus: 0,
        range: 2.1,
        arc: 1.0,
        speed: 360,
        staminaCost: 22,
        cooldown: 1.4,
        icon: '🔨',
        desc: 'Tremendo impacto vertical que conmociona a la bestia.'
      },
      {
        id: 'garrote_aplastar',
        name: 'Aplastamiento Sísmico',
        damageBonus: 12,
        range: 2.2,
        arc: 1.2,
        speed: 400,
        staminaCost: 30,
        cooldown: 4.0,
        icon: '💥',
        desc: 'Descarga devastadora que quiebra huesos.'
      },
      {
        id: 'garrote_giro',
        name: 'Remolino Pesado',
        damageBonus: 6,
        range: 2.3,
        arc: 1.9,
        speed: 380,
        staminaCost: 26,
        cooldown: 4.8,
        icon: '🌪️',
        desc: 'Giro completo a dos manos que despeja el entorno.'
      },
      {
        id: 'garrote_empuje',
        name: 'Carga de Tronco',
        damageBonus: 5,
        range: 2.0,
        arc: 1.1,
        speed: 340,
        staminaCost: 24,
        cooldown: 5.0,
        icon: '🚪',
        desc: 'Embestida frontal que arroja al objetivo hacia atrás.'
      },
      {
        id: 'garrote_destrozo',
        name: 'Quebrantahuesos',
        damageBonus: 16,
        range: 2.1,
        arc: 0.9,
        speed: 420,
        staminaCost: 36,
        cooldown: 7.5,
        icon: '⚡',
        desc: 'Golpe brutal final que aplasta a la presa.'
      }
    ]
  }
};

// Acciones desarmado (Mano Desnuda)
const UNARMED_ACTIONS = [
  {
    id: 'unarmed_jab',
    name: 'Puñetazo Básico',
    damageBonus: 0,
    range: 1.5,
    arc: 1.1,
    speed: 180,
    staminaCost: 6,
    cooldown: 0.4,
    icon: '👊',
    desc: 'Impacto básico con el puño cerrado.'
  },
  {
    id: 'unarmed_cross',
    name: 'Puño Directo',
    damageBonus: 3,
    range: 1.5,
    arc: 1.0,
    speed: 210,
    staminaCost: 10,
    cooldown: 1.8,
    icon: '💥',
    desc: 'Golpe directo aprovechando el peso del torso.'
  },
  {
    id: 'unarmed_hook',
    name: 'Gancho Corto',
    damageBonus: 2,
    range: 1.4,
    arc: 1.3,
    speed: 190,
    staminaCost: 8,
    cooldown: 2.5,
    icon: '🥊',
    desc: 'Gancho lateral para golpear flancos.'
  },
  {
    id: 'unarmed_push',
    name: 'Empujón Vital',
    damageBonus: 1,
    range: 1.6,
    arc: 1.4,
    speed: 200,
    staminaCost: 12,
    cooldown: 3.5,
    icon: '🖐️',
    desc: 'Empujón a dos manos para ganar distancia de seguridad.'
  },
  {
    id: 'unarmed_guard',
    name: 'Guardia Primitiva',
    damageBonus: 0,
    range: 0,
    arc: 0,
    speed: 160,
    staminaCost: 6,
    cooldown: 4.0,
    icon: '🛡️',
    desc: 'Adopta guardia con los antebrazos para amortiguar golpes.'
  }
];

function getWeaponData(weaponId) {
  return WEAPONS_CATALOG[weaponId] || null;
}
