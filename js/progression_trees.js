// =============================================================================
// 8000 A.C. - SISTEMA DE ÁRBOLES DE PROGRESIÓN (ÁRBOL DE LA VIDA Y DEL CONOCIMIENTO)
// =============================================================================

const LIFE_TREE = {
  id: 'life_tree',
  name: 'Árbol de la Vida',
  subtitle: 'Bio-Evolución, Vitalidad Primordial y Adaptación al Entorno',
  icon: '🌳',
  nodes: [
    {
      id: 'life_genesis',
      name: 'Génesis Primordial',
      cost: 1,
      req: [],
      x: 50,
      y: 84,
      icon: '🌱',
      desc: 'Despierta la resistencia celular arcaica: aumenta la salud máxima en +15 PS.',
      effect: { maxHp: 15 }
    },
    {
      id: 'life_mammoth_heart',
      name: 'Corazón de Mamut',
      cost: 1,
      req: ['life_genesis'],
      x: 26,
      y: 60,
      icon: '🦣',
      desc: 'Bomba cardíaca implacable: aumenta la salud en +25 PS y otorga +2 de Vigor.',
      effect: { maxHp: 25, vigor: 2 }
    },
    {
      id: 'life_rhino_skin',
      name: 'Piel de Rinoceronte',
      cost: 2,
      req: ['life_mammoth_heart'],
      x: 18,
      y: 32,
      icon: '🦏',
      desc: 'Epidermis endurecida por la escarcha: otorga +3 puntos de Armadura física natural.',
      effect: { armor: 3 }
    },
    {
      id: 'life_bison_lungs',
      name: 'Pulmones de Bisonte',
      cost: 1,
      req: ['life_genesis'],
      x: 50,
      y: 52,
      icon: '🫁',
      desc: 'Capacidad pulmonar colosal: +25 de Resuello (Stamina) máxima.',
      effect: { stam: 25 }
    },
    {
      id: 'life_deer_stride',
      name: 'Zancada de Ciervo',
      cost: 2,
      req: ['life_bison_lungs'],
      x: 50,
      y: 24,
      icon: '🦌',
      desc: 'Tendones elásticos y paso ligero: +15% de velocidad de movimiento continuo.',
      effect: { speed: 0.18 }
    },
    {
      id: 'life_feline_reflexes',
      name: 'Reflejos Felinos',
      cost: 1,
      req: ['life_genesis'],
      x: 74,
      y: 60,
      icon: '🐆',
      desc: 'Percepción kinestésica salvaje: +6% de Evasión y +5% de Bloqueo natural.',
      effect: { evasion: 6, block: 5 }
    },
    {
      id: 'life_berserk_vitality',
      name: 'Savia Regenerativa',
      cost: 2,
      req: ['life_feline_reflexes'],
      x: 82,
      y: 32,
      icon: '🌿',
      desc: 'Regeneración celular constante: recupera +3 PS periódicamente en reposo o marcha.',
      effect: { regen: 3 }
    }
  ]
};

const KNOWLEDGE_TREE = {
  id: 'knowledge_tree',
  name: 'Árbol del Conocimiento',
  subtitle: 'Ramas de Clase, Profesiones y Habilidades Ancestrales',
  icon: '📜',
  
  // 1. RAMAS DE CLASE (5 Clases Oficiales)
  classes: {
    guerrero: {
      name: 'Guerrero del Clan',
      icon: '🛡️',
      desc: 'Combatiente implacable de primera línea, baluarte de defensa y embates pesados.',
      nodes: [
        {
          id: 'guer_fuerza',
          name: 'Embate de Vanguardia',
          cost: 1,
          req: [],
          x: 50,
          y: 84,
          icon: '🔨',
          desc: 'Entrenamiento con maza y garrote: +2 Vigor y +10% daño con armas contundentes.',
          effect: { vigor: 2, damageBonus: 3 }
        },
        {
          id: 'guer_muro',
          name: 'Muro Infranqueable',
          cost: 1,
          req: ['guer_fuerza'],
          x: 30,
          y: 56,
          icon: '🛡️',
          desc: 'Posición defensiva con escudo o arma: +12% Bloqueo y +2 Armadura.',
          effect: { block: 12, armor: 2 }
        },
        {
          id: 'guer_frenesi',
          name: 'Furia de Sangre',
          cost: 2,
          req: ['guer_muro'],
          x: 25,
          y: 28,
          icon: '🩸',
          desc: 'Al golpear a las bestias genera un frenesí que reduce el consumo de resuello en 25%.',
          effect: { staminaEfficiency: 0.25 }
        },
        {
          id: 'guer_hendedura',
          name: 'Tajo Hendidor Letal',
          cost: 2,
          req: ['guer_fuerza'],
          x: 70,
          y: 56,
          icon: '🪓',
          desc: 'Aumenta el área de impacto de tus golpes en abanico un 25% y +4 daño base.',
          effect: { damageBonus: 4, arcBonus: 0.3 }
        },
        {
          id: 'guer_titan',
          name: 'Titán del Pleistoceno',
          cost: 3,
          req: ['guer_frenesi', 'guer_hendedura'],
          x: 50,
          y: 20,
          icon: '👑',
          desc: 'La cumbre de la fuerza física: +35 PS máximos, +4 Vigor y golpes devastadores.',
          effect: { maxHp: 35, vigor: 4, damageBonus: 5 }
        }
      ]
    },

    arquero: {
      name: 'Arquero Cazador',
      icon: '🏹',
      desc: 'Maestro de la puntería, hostigamiento a distancia y trampas en la espesura.',
      nodes: [
        {
          id: 'arq_ojo',
          name: 'Ojo de Halcón',
          cost: 1,
          req: [],
          x: 50,
          y: 84,
          icon: '👁️',
          desc: 'Agudeza visual a larga distancia: +2 Pericia y +15% de alcance con proyectiles.',
          effect: { pericia: 2, rangeBonus: 0.3 }
        },
        {
          id: 'arq_perforante',
          name: 'Punta Foliácea',
          cost: 1,
          req: ['arq_ojo'],
          x: 30,
          y: 56,
          icon: '🏹',
          desc: 'Las puntas de flecha y jabalina de sílex ignoran un 20% de la armadura enemiga.',
          effect: { armorPenetration: 0.2 }
        },
        {
          id: 'arq_trampa',
          name: 'Cepo de Espinos',
          cost: 2,
          req: ['arq_perforante'],
          x: 25,
          y: 28,
          icon: '🕸️',
          desc: 'Aprende a sembrar abrojos de madera y hueso que frenan a las bestias que cargan.',
          effect: { trapMastery: true }
        },
        {
          id: 'arq_movil',
          name: 'Tiro en Movimiento',
          cost: 2,
          req: ['arq_ojo'],
          x: 70,
          y: 56,
          icon: '💨',
          desc: 'No pierdes velocidad al tensar el arco o apuntar una lanza arrojadiza.',
          effect: { agilidad: 2, speed: 0.1 }
        },
        {
          id: 'arq_maestro',
          name: 'Señor del Viento',
          cost: 3,
          req: ['arq_trampa', 'arq_movil'],
          x: 50,
          y: 20,
          icon: '🦅',
          desc: 'Tus ataques a distancia tienen un +20% de probabilidad de asestar golpes críticos.',
          effect: { critRate: 0.2, pericia: 4 }
        }
      ]
    },

    picaro: {
      name: 'Pícaro de la Niebla',
      icon: '🗡️',
      desc: 'Asesino certero, maestro del sigilo, dagas de obsidiana y ponzoñas vegetales.',
      nodes: [
        {
          id: 'pic_paso',
          name: 'Paso de Sombra',
          cost: 1,
          req: [],
          x: 50,
          y: 84,
          icon: '👣',
          desc: 'Paso inaudible: +2 Agilidad y los animales no te detectan hasta estar a corta distancia.',
          effect: { agilidad: 2, stealthRadius: 0.3 }
        },
        {
          id: 'pic_veneno',
          name: 'Hoja Ponzoñosa',
          cost: 1,
          req: ['pic_paso'],
          x: 30,
          y: 56,
          icon: '🧪',
          desc: 'Unta resina venenosa en hojas de sílex causando daño continuado a la fauna.',
          effect: { poisonDmg: 4 }
        },
        {
          id: 'pic_critico',
          name: 'Tajo a la Yugular',
          cost: 2,
          req: ['pic_veneno'],
          x: 25,
          y: 28,
          icon: '🩸',
          desc: 'Aumenta el daño de golpes críticos un 35% al golpear por la espalda o flanco.',
          effect: { critDmgBonus: 0.35 }
        },
        {
          id: 'pic_evasion',
          name: 'Danza Evasiva',
          cost: 2,
          req: ['pic_paso'],
          x: 70,
          y: 56,
          icon: '🌪️',
          desc: 'Cuerpo escurridizo: +10% de Evasión y al esquivar recuperas 10 de Stamina.',
          effect: { evasion: 10, agilidad: 2 }
        },
        {
          id: 'pic_maestro',
          name: 'Espectro de la Estepa',
          cost: 3,
          req: ['pic_critico', 'pic_evasion'],
          x: 50,
          y: 20,
          icon: '🥷',
          desc: 'Al matar una presa o enemigo entras en un frenesí de velocidad del +40% durante 4s.',
          effect: { agilidad: 4, speed: 0.2 }
        }
      ]
    },

    chaman: {
      name: 'Chamán de los Espíritus',
      icon: '🔮',
      desc: 'Canalizador de las fuerzas de la tierra, espíritus totémicos y trances curativos.',
      nodes: [
        {
          id: 'cham_comunion',
          name: 'Comunión Ancestral',
          cost: 1,
          req: [],
          x: 50,
          y: 84,
          icon: '🌀',
          desc: 'Conexión con los espíritus de la cueva: +2 Intuición y +25 de Trance (Maná).',
          effect: { intuicion: 2, mana: 25 }
        },
        {
          id: 'cham_totem',
          name: 'Tótem de Raíces',
          cost: 1,
          req: ['cham_comunion'],
          x: 30,
          y: 56,
          icon: '🪵',
          desc: 'Aura protectora que emana calma, reduciendo la agresividad de bestias cercanas.',
          effect: { auraBeastCalm: true }
        },
        {
          id: 'cham_sanacion',
          name: 'Trance Sanador',
          cost: 2,
          req: ['cham_totem'],
          x: 25,
          y: 28,
          icon: '✨',
          desc: 'Tus habilidades de trance curan un 50% más de vida tanto a ti como al clan.',
          effect: { healBoost: 0.5 }
        },
        {
          id: 'cham_rayo',
          name: 'Chispa del Trueno',
          cost: 2,
          req: ['cham_comunion'],
          x: 70,
          y: 56,
          icon: '⚡',
          desc: 'Imbuye tus armas con carga eléctrica estática que salta entre presas cercanas.',
          effect: { lightningProc: true, intuicion: 2 }
        },
        {
          id: 'cham_maestro',
          name: 'Voz del Espíritu Madre',
          cost: 3,
          req: ['cham_sanacion', 'cham_rayo'],
          x: 50,
          y: 20,
          icon: '🧝',
          desc: 'Si sufres daño letal, los espíritus te salvan restableciendo un 40% de tu salud máxima.',
          effect: { secondChance: true, temple: 4 }
        }
      ]
    },

    mago: {
      name: 'Mago Primordial',
      icon: '🔥',
      desc: 'Dominador del fuego primigenio, la ceniza volcánica y los misterios arcanos del sílex.',
      nodes: [
        {
          id: 'mag_chispa',
          name: 'Chispa Ígnea',
          cost: 1,
          req: [],
          x: 50,
          y: 84,
          icon: '🔥',
          desc: 'Prende fuego ritual: +2 Inteligencia y añade +3 de daño ígneo a cada impacto.',
          effect: { inteligencia: 2, fireDmg: 3 }
        },
        {
          id: 'mag_ceniza',
          name: 'Manto de Ceniza',
          cost: 1,
          req: ['mag_chispa'],
          x: 30,
          y: 56,
          icon: '💨',
          desc: 'Levanta una nube sofocante que ciega temporalmente a las bestias hostiles.',
          effect: { ashCloud: true }
        },
        {
          id: 'mag_cristal',
          name: 'Barrera de Pedernal',
          cost: 2,
          req: ['mag_ceniza'],
          x: 25,
          y: 28,
          icon: '💎',
          desc: 'Escudo de esquirlas brillantes que absorbe hasta 40 puntos de daño entrante.',
          effect: { shieldHp: 40 }
        },
        {
          id: 'mag_estallido',
          name: 'Estallido Volcánico',
          cost: 2,
          req: ['mag_chispa'],
          x: 70,
          y: 56,
          icon: '🌋',
          desc: 'Genera una onda expansiva de calor que empuja a los atacantes 2 casillas atrás.',
          effect: { flameWave: true, inteligencia: 2 }
        },
        {
          id: 'mag_maestro',
          name: 'Señor del Fuego Sagrado',
          cost: 3,
          req: ['mag_cristal', 'mag_estallido'],
          x: 50,
          y: 20,
          icon: '☄️',
          desc: 'Tus ataques mágicos queman al objetivo y propagan llamas continuas por el suelo.',
          effect: { inteligencia: 4, mana: 40, burnAura: true }
        }
      ]
    }
  },

  // 2. RAMAS DE PROFESIONES
  professions: {
    name: 'Ramas de Profesiones',
    icon: '⚒️',
    nodes: [
      {
        id: 'prof_talla',
        name: 'Talla Lítica Maestra',
        cost: 1,
        req: [],
        x: 50,
        y: 84,
        icon: '🪨',
        desc: 'Golpe preciso en percutor: las armas de sílex forjadas tienen +2 de daño adicional.',
        effect: { flintCraftBonus: 2 }
      },
      {
        id: 'prof_carpinteria',
        name: 'Carpintería de Astiles',
        cost: 1,
        req: ['prof_talla'],
        x: 30,
        y: 56,
        icon: '🪵',
        desc: 'Tratamiento de ramas al fuego: reduce el coste de madera de todas las recetas en un 25%.',
        effect: { woodCostDiscount: 0.25 }
      },
      {
        id: 'prof_curtido',
        name: 'Peletería & Curtido',
        cost: 2,
        req: ['prof_carpinteria'],
        x: 25,
        y: 28,
        icon: '📜',
        desc: 'Técnica de raspado de piel: obtienes un 50% más de cuero y tendones al faenar presas.',
        effect: { skinLootMultiplier: 1.5 }
      },
      {
        id: 'prof_herboristeria',
        name: 'Herboristería Tribal',
        cost: 1,
        req: ['prof_talla'],
        x: 70,
        y: 56,
        icon: '🌿',
        desc: 'Reconoce hojas medicinales y raíces: permite crear emplastos curativos en la mesa.',
        effect: { herbCrafting: true }
      },
      {
        id: 'prof_alquimia',
        name: 'Pigmentos y Amuletos Sagrados',
        cost: 2,
        req: ['prof_herboristeria'],
        x: 75,
        y: 28,
        icon: '🎨',
        desc: 'Elabora amuletos con ocre y colmillos que aumentan los atributos un +1 adicional.',
        effect: { amuletBonus: 1 }
      }
    ]
  },

  // 3. RAMAS DE HABILIDADES
  skills: {
    name: 'Ramas de Habilidades',
    icon: '⚡',
    nodes: [
      {
        id: 'hab_supervivencia',
        name: 'Supervivencia al Frío',
        cost: 1,
        req: [],
        x: 50,
        y: 84,
        icon: '❄️',
        desc: 'Adaptación al permafrost: reduce la pérdida de calor y aumenta la resistencia al hielo.',
        effect: { coldResistance: 0.3, temple: 2 }
      },
      {
        id: 'hab_faenado',
        name: 'Desuello Rápido',
        cost: 1,
        req: ['hab_supervivencia'],
        x: 30,
        y: 56,
        icon: '🔪',
        desc: 'Cuchillada limpia: faena presas abatidas en un instante y sin estropear la carne.',
        effect: { harvestSpeed: 2.0 }
      },
      {
        id: 'hab_rastreo',
        name: 'Lectura de Huellas',
        cost: 2,
        req: ['hab_faenado'],
        x: 25,
        y: 28,
        icon: '🐾',
        desc: 'Las pisadas de las manadas y depredadores aparecen marcadas en el terreno.',
        effect: { trackMarks: true }
      },
      {
        id: 'hab_nado',
        name: 'Nado de Corriente',
        cost: 1,
        req: ['hab_supervivencia'],
        x: 70,
        y: 56,
        icon: '🏊',
        desc: 'Fuerza braquial en agua: no te ahogas ni consumes resistencia extra al cruzar ríos.',
        effect: { swimEfficiency: 0.5 }
      },
      {
        id: 'hab_resistencia',
        name: 'Piel de Bronce Primigenio',
        cost: 2,
        req: ['hab_nado'],
        x: 75,
        y: 28,
        icon: '🛡️',
        desc: 'Inmune al cansancio extremo: tu stamina nunca baja del 10% aunque esprintes sin cesar.',
        effect: { staminaFloor: 10 }
      }
    ]
  }
};

const ProgressionTrees = {
  activeTree: 'knowledge', // 'life' | 'knowledge'
  activeKnowledgeTab: 'class', // 'class' | 'professions' | 'skills'
  isOpen: false,

  init: function() {
    this.createModalDOM();
    this.bindEvents();
  },

  createModalDOM: function() {
    const existing = document.getElementById('tree-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'tree-modal';
    modal.className = 'tree-modal';
    modal.innerHTML = `
      <div class="tree-dialog">
        <!-- CABECERA DEL ÁRBOL -->
        <div class="tree-header">
          <div class="tree-tabs-left">
            <button class="tree-nav-btn active" id="btn-tree-knowledge" onclick="ProgressionTrees.openTree('knowledge')">
              📜 Árbol del Conocimiento
            </button>
            <button class="tree-nav-btn" id="btn-tree-life" onclick="ProgressionTrees.openTree('life')">
              🌳 Árbol de la Vida
            </button>
          </div>

          <div class="tree-points-display" id="tree-points-badge">
            Puntos Disponibles: <span id="tree-available-pts">0</span>
          </div>

          <button class="tree-close-btn" onclick="ProgressionTrees.close()">✕</button>
        </div>

        <!-- SUB-BARRA DE PESTAÑAS (PARA ÁRBOL DEL CONOCIMIENTO) -->
        <div class="tree-subbar" id="tree-knowledge-subbar">
          <div class="knowledge-tabs">
            <button class="sub-tab-btn active" id="tab-know-class" onclick="ProgressionTrees.switchKnowledgeTab('class')">
              ⚔️ Ramas de Clase
            </button>
            <button class="sub-tab-btn" id="tab-know-professions" onclick="ProgressionTrees.switchKnowledgeTab('professions')">
              ⚒️ Ramas de Profesiones
            </button>
            <button class="sub-tab-btn" id="tab-know-skills" onclick="ProgressionTrees.switchKnowledgeTab('skills')">
              ⚡ Ramas de Habilidades
            </button>
          </div>

          <!-- SELECTOR DE CLASE (5 Clases Oficiales) -->
          <div class="class-picker-row" id="class-picker-row">
            <span class="class-picker-label">Clase Activa:</span>
            <div class="class-selector-btns">
              <button class="class-badge-btn" id="cl-btn-guerrero" onclick="ProgressionTrees.selectClass('guerrero')">🛡️ Guerrero</button>
              <button class="class-badge-btn" id="cl-btn-arquero" onclick="ProgressionTrees.selectClass('arquero')">🏹 Arquero</button>
              <button class="class-badge-btn" id="cl-btn-picaro" onclick="ProgressionTrees.selectClass('picaro')">🗡️ Pícaro</button>
              <button class="class-badge-btn" id="cl-btn-chaman" onclick="ProgressionTrees.selectClass('chaman')">🔮 Chamán</button>
              <button class="class-badge-btn" id="cl-btn-mago" onclick="ProgressionTrees.selectClass('mago')">🔥 Mago</button>
            </div>
          </div>
        </div>

        <!-- ÁREA CENTRAL DEL ÁRBOL (CANVAS DE RAMAS + NODOS HTML) -->
        <div class="tree-content-area" id="tree-content-area">
          <div class="tree-canvas-container">
            <svg id="tree-branches-svg" class="tree-branches-svg"></svg>
            <div id="tree-nodes-layer" class="tree-nodes-layer"></div>
          </div>
        </div>

        <!-- PIE DE INFORMACIÓN DEL NODO SELECCIONADO / TOOLTIP INFERIOR -->
        <div class="tree-footer" id="tree-footer-info">
          <div class="footer-hint">Haz clic en un nodo disponible para desbloquearlo usando tus puntos de evolución.</div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  },

  bindEvents: function() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  },

  openTree: function(treeType) {
    this.activeTree = treeType || 'knowledge';
    this.isOpen = true;
    const modal = document.getElementById('tree-modal');
    if (modal) modal.classList.add('active');

    // Actualizar botones de navegación principal
    const btnK = document.getElementById('btn-tree-knowledge');
    const btnL = document.getElementById('btn-tree-life');
    const subbar = document.getElementById('tree-knowledge-subbar');

    if (this.activeTree === 'knowledge') {
      if (btnK) btnK.classList.add('active');
      if (btnL) btnL.classList.remove('active');
      if (subbar) subbar.style.display = 'flex';
    } else {
      if (btnK) btnK.classList.remove('active');
      if (btnL) btnL.classList.add('active');
      if (subbar) subbar.style.display = 'none';
    }

    this.render();
    // En móvil el lienzo del árbol es panorámico: abrir centrado y desplazar con el dedo.
    requestAnimationFrame(() => {
      const area = document.getElementById('tree-content-area');
      if (area && area.scrollWidth > area.clientWidth) {
        area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
        area.scrollTop = Math.max(0, area.scrollHeight - area.clientHeight);
      }
    });
  },

  close: function() {
    this.isOpen = false;
    const modal = document.getElementById('tree-modal');
    if (modal) modal.classList.remove('active');
  },

  switchKnowledgeTab: function(tabName) {
    this.activeKnowledgeTab = tabName;
    ['class', 'professions', 'skills'].forEach(t => {
      const b = document.getElementById(`tab-know-${t}`);
      if (b) b.classList.toggle('active', t === tabName);
    });

    const pickerRow = document.getElementById('class-picker-row');
    if (pickerRow) {
      pickerRow.style.display = (tabName === 'class') ? 'flex' : 'none';
    }

    this.render();
  },

  selectClass: function(classId) {
    if (typeof STATE !== 'undefined') {
      STATE.classId = classId;
      STATE.selectedClass = classId;
    }
    // Sincronizar barra de acciones F1-F4
    if (typeof ActionBar !== 'undefined' && ActionBar.update) {
      ActionBar.update();
    }
    if (typeof showNotification === 'function') {
      const name = KNOWLEDGE_TREE.classes[classId]?.name || classId;
      showNotification(`Clase seleccionada: ${name}. Habilidades F1-F4 actualizadas.`);
    }
    this.render();
  },

  getAvailablePoints: function(treeType) {
    if (typeof STATE === 'undefined') return 0;
    if (treeType === 'life') {
      return (typeof STATE.lifePoints === 'number') ? STATE.lifePoints : 3;
    } else {
      return (typeof STATE.knowledgePoints === 'number') ? STATE.knowledgePoints : 5;
    }
  },

  consumePoints: function(treeType, amount) {
    if (typeof STATE === 'undefined') return;
    if (treeType === 'life') {
      STATE.lifePoints = Math.max(0, this.getAvailablePoints('life') - amount);
    } else {
      STATE.knowledgePoints = Math.max(0, this.getAvailablePoints('knowledge') - amount);
    }
  },

  isNodeUnlocked: function(nodeId) {
    if (!STATE || !STATE.unlockedNodes) return false;
    return STATE.unlockedNodes.includes(nodeId);
  },

  canUnlockNode: function(node, treeType) {
    if (this.isNodeUnlocked(node.id)) return false;
    const pts = this.getAvailablePoints(treeType);
    if (pts < node.cost) return false;

    // Comprobar requisitos previos
    if (node.req && node.req.length > 0) {
      for (let rId of node.req) {
        if (!this.isNodeUnlocked(rId)) return false;
      }
    }
    return true;
  },

  unlockNode: function(node, treeType) {
    if (!this.canUnlockNode(node, treeType)) {
      if (typeof showNotification === 'function') {
        const pts = this.getAvailablePoints(treeType);
        if (pts < node.cost) {
          showNotification(`Puntos insuficientes: requieres ${node.cost} puntos.`);
        } else {
          showNotification('Requisitos previos no completados en el árbol.');
        }
      }
      return;
    }

    this.consumePoints(treeType, node.cost);
    if (!STATE.unlockedNodes) STATE.unlockedNodes = [];
    STATE.unlockedNodes.push(node.id);

    // Aplicar efectos al jugador
    this.applyNodeEffect(node.effect);

    if (typeof addFloatingText === 'function') {
      const cx = (typeof width !== 'undefined') ? width / 2 : 300;
      const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
      addFloatingText(`¡DESBLOQUEADO: ${node.name.toUpperCase()}!`, cx, cy - 60, 240, 210, 80);
    }
    if (typeof showNotification === 'function') {
      showNotification(`¡Nodo desbloqueado: ${node.name}! Beneficio activado.`);
    }

    if (typeof calculatePlayerStats === 'function') calculatePlayerStats();
    if (typeof updateInventoryUI === 'function') updateInventoryUI();

    this.render();
  },

  applyNodeEffect: function(effect) {
    if (!effect) return;
    if (effect.maxHp) {
      STATE.maxHp = (STATE.maxHp || 100) + effect.maxHp;
      STATE.currentHp = (STATE.currentHp || 100) + effect.maxHp;
      STATE.hp = STATE.currentHp;
    }
    if (effect.stam) {
      STATE.stam = (STATE.stam || 100) + effect.stam;
    }
    if (effect.mana) {
      STATE.mana = (STATE.mana || 50) + effect.mana;
    }
    if (effect.armor) {
      STATE.armorBonus = (STATE.armorBonus || 0) + effect.armor;
    }
    if (effect.vigor && STATE.assigned) {
      STATE.assigned.vigor = (STATE.assigned.vigor || 0) + effect.vigor;
    }
    if (effect.agilidad && STATE.assigned) {
      STATE.assigned.agilidad = (STATE.assigned.agilidad || 0) + effect.agilidad;
    }
    if (effect.pericia && STATE.assigned) {
      STATE.assigned.pericia = (STATE.assigned.pericia || 0) + effect.pericia;
    }
    if (effect.intuicion && STATE.assigned) {
      STATE.assigned.intuicion = (STATE.assigned.intuicion || 0) + effect.intuicion;
    }
    if (effect.inteligencia && STATE.assigned) {
      STATE.assigned.inteligencia = (STATE.assigned.inteligencia || 0) + effect.inteligencia;
    }
    if (effect.temple && STATE.assigned) {
      STATE.assigned.temple = (STATE.assigned.temple || 0) + effect.temple;
    }
    if (effect.speed && typeof player !== 'undefined') {
      player.speed = (player.speed || 1.2) + effect.speed;
    }
    if (effect.evasion) {
      STATE.evasionBonus = (STATE.evasionBonus || 0) + effect.evasion;
    }
    if (effect.block) {
      STATE.blockBonus = (STATE.blockBonus || 0) + effect.block;
    }
  },

  getCurrentNodes: function() {
    if (this.activeTree === 'life') {
      return LIFE_TREE.nodes;
    } else {
      if (this.activeKnowledgeTab === 'class') {
        const curClass = (STATE && STATE.classId) ? STATE.classId : 'guerrero';
        const clData = KNOWLEDGE_TREE.classes[curClass] || KNOWLEDGE_TREE.classes.guerrero;
        return clData.nodes;
      } else if (this.activeKnowledgeTab === 'professions') {
        return KNOWLEDGE_TREE.professions.nodes;
      } else {
        return KNOWLEDGE_TREE.skills.nodes;
      }
    }
  },

  render: function() {
    if (!this.isOpen) return;

    const curPoints = this.getAvailablePoints(this.activeTree);
    const ptsEl = document.getElementById('tree-available-pts');
    if (ptsEl) ptsEl.innerText = curPoints;

    // Marcar clase activa en botones
    const curClass = (STATE && STATE.classId) ? STATE.classId : 'guerrero';
    ['guerrero', 'arquero', 'picaro', 'chaman', 'mago'].forEach(c => {
      const btn = document.getElementById(`cl-btn-${c}`);
      if (btn) btn.classList.toggle('active', c === curClass);
    });

    const nodes = this.getCurrentNodes();
    const nodesLayer = document.getElementById('tree-nodes-layer');
    const svgEl = document.getElementById('tree-branches-svg');
    if (!nodesLayer || !svgEl) return;

    nodesLayer.innerHTML = '';
    svgEl.innerHTML = '';

    // Mapa de posiciones para conectar ramas SVG
    const posMap = {};
    nodes.forEach(n => {
      posMap[n.id] = { x: n.x, y: n.y };
    });

    // 1. Dibujar líneas / ramas SVG entre nodos conectados
    nodes.forEach(n => {
      if (n.req && n.req.length > 0) {
        n.req.forEach(rId => {
          const parentPos = posMap[rId];
          if (parentPos) {
            const isLineActive = this.isNodeUnlocked(n.id) && this.isNodeUnlocked(rId);
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', `${parentPos.x}%`);
            line.setAttribute('y1', `${parentPos.y}%`);
            line.setAttribute('x2', `${n.x}%`);
            line.setAttribute('y2', `${n.y}%`);
            line.setAttribute('class', `tree-branch-line ${isLineActive ? 'active' : ''}`);
            svgEl.appendChild(line);
          }
        });
      }
    });

    // 2. Renderizar los nodos HTML
    nodes.forEach(n => {
      const isUnlocked = this.isNodeUnlocked(n.id);
      const canUnlock = this.canUnlockNode(n, this.activeTree);

      let statusClass = 'locked';
      if (isUnlocked) statusClass = 'unlocked';
      else if (canUnlock) statusClass = 'available';

      const nodeEl = document.createElement('div');
      nodeEl.className = `tree-node ${statusClass}`;
      nodeEl.style.left = `${n.x}%`;
      nodeEl.style.top = `${n.y}%`;
      nodeEl.innerHTML = `
        <div class="node-icon">${n.icon}</div>
        <div class="node-label">${n.name}</div>
        <div class="node-cost-badge">${isUnlocked ? '✔' : `${n.cost}⚡`}</div>
      `;

      nodeEl.onclick = () => {
        if (!isUnlocked) {
          this.unlockNode(n, this.activeTree);
        } else {
          this.showNodeDetails(n, true);
        }
      };

      nodeEl.onmouseenter = () => this.showNodeDetails(n, isUnlocked);

      nodesLayer.appendChild(nodeEl);
    });
  },

  showNodeDetails: function(node, isUnlocked) {
    const footer = document.getElementById('tree-footer-info');
    if (!footer) return;

    let reqTxt = 'Ninguno (Nodo Raíz)';
    if (node.req && node.req.length > 0) {
      reqTxt = node.req.join(', ');
    }

    footer.innerHTML = `
      <div class="footer-node-card">
        <div class="f-header">
          <span class="f-name">${node.icon} ${node.name}</span>
          <span class="f-status ${isUnlocked ? 'st-unlocked' : 'st-locked'}">${isUnlocked ? 'ADQUIRIDO' : `Coste: ${node.cost} Puntos`}</span>
        </div>
        <div class="f-desc">${node.desc}</div>
        <div class="f-req">Requisitos previos: <strong>${reqTxt}</strong></div>
      </div>
    `;
  }
};
