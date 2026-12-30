// =============================================================================
// 8000 A.C. - SISTEMA Y ESTRUCTURA DE HABILIDADES DE CLASE (F1 - F4)
// CLASES OFICIALES: Guerrero, Arquero, Pícaro, Chamán, Mago
// =============================================================================

const CLASS_DEFINITIONS = {
  // 1. GUERRERO
  guerrero: {
    id: 'guerrero',
    name: 'Guerrero del Clan',
    desc: 'Combatiente de primera línea, colosal resistencia y golpes demoledores.',
    skills: [
      {
        id: 'guer_embate',
        key: 'F1',
        name: 'Golpe de Escudo',
        staminaCost: 15,
        cooldown: 5.0,
        icon: '🛡️',
        desc: 'Golpea con el escudo o empuñadura aturdiendo a la bestia y causando +8 de daño.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 8, 1.8, 1.4, 'Golpe de Escudo');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡GOLPE DE ESCUDO!', cx, cy - 45, 240, 180, 60);
          }
          if (typeof showNotification === 'function') {
            showNotification('¡Golpe de Escudo! Aturdes a la presa con el peso de tu defensa.');
          }
        }
      },
      {
        id: 'guer_grito',
        key: 'F2',
        name: 'Grito de Guerra',
        staminaCost: 20,
        cooldown: 12.0,
        icon: '🗣️',
        desc: 'Potente berrido que amedrenta a las bestias cercanas e infunde +4 de Armadura temporal.',
        execute: function(player) {
          player.warCryTimer = 8.0;
          if (typeof FAUNA !== 'undefined') {
            let count = 0;
            for (let an of FAUNA) {
              if (an.state === 'dead') continue;
              let d = Math.hypot(an.worldX - player.worldX, an.worldY - player.worldY);
              if (d <= 8.0) {
                count++;
                if (an.state === 'charging') {
                  an.state = 'idle';
                  an.stateTimer = 2.5;
                } else if (an.state !== 'fleeing') {
                  an.state = 'fleeing';
                  an.fleeTimer = 3.5;
                }
              }
            }
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡GRITO DE GUERRA (ARMADURA +4)!', cx, cy - 50, 240, 140, 40);
          }
          if (typeof showNotification === 'function') {
            showNotification('¡Grito de Guerra! Las fieras vacilan y tu piel se tensa.');
          }
        }
      },
      {
        id: 'guer_pisada',
        key: 'F3',
        name: 'Embate Terrestre',
        staminaCost: 25,
        cooldown: 10.0,
        icon: '🦶',
        desc: 'Golpea el suelo con fuerza sísmica empujando a los animales a tu alrededor.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 12, 2.5, Math.PI, 'Embate Terrestre');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡EMBATE TERRESTRE!', cx, cy - 50, 220, 90, 40);
          }
        }
      },
      {
        id: 'guer_frenesi',
        key: 'F4',
        name: 'Furia del Berserker',
        staminaCost: 30,
        cooldown: 20.0,
        icon: '🔥',
        desc: 'Entra en frenesí colérico: +50% de daño físico y velocidad de ataque durante 6s.',
        execute: function(player) {
          player.berserkTimer = 6.0;
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡FURIA BERSERKER (+50% DAÑO)!', cx, cy - 50, 255, 60, 40);
          }
          if (typeof showNotification === 'function') {
            showNotification('¡Furia del Berserker! Tu sangre hierve de agresividad prehistórica.');
          }
        }
      }
    ]
  },

  // 2. ARQUERO
  arquero: {
    id: 'arquero',
    name: 'Arquero de la Estepa',
    desc: 'Tirador certero, rastreador incansable y maestro de emboscadas a distancia.',
    skills: [
      {
        id: 'arq_aliento',
        key: 'F1',
        name: 'Aliento del Cazador',
        staminaCost: 15,
        cooldown: 8.0,
        icon: '👟',
        desc: 'Insufla vigor en las piernas: aumenta la velocidad de movimiento un 35% durante 5s.',
        execute: function(player) {
          player.speedBoostTimer = 5.0;
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡VELOCIDAD +35%!', cx, cy - 45, 80, 220, 120);
          }
          if (typeof showNotification === 'function') {
            showNotification('¡Aliento del Cazador! Tus pasos se vuelven veloces como los del corzo.');
          }
        }
      },
      {
        id: 'arq_tiro',
        key: 'F2',
        name: 'Disparo Perforante',
        staminaCost: 20,
        cooldown: 6.0,
        icon: '🏹',
        desc: 'Ataque certero a distancia con astil afilado: +15 daño y 3.5m de alcance.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 15, 3.5, 0.8, 'Disparo Perforante');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡DISPARO PERFORANTE!', cx, cy - 45, 230, 200, 80);
          }
        }
      },
      {
        id: 'arq_ojo',
        key: 'F3',
        name: 'Sentido de Rastreo',
        staminaCost: 10,
        cooldown: 10.0,
        icon: '👁️',
        desc: 'Agudiza la mirada revelando fauna y depósitos lejanos en la niebla.',
        execute: function(player) {
          player.hunterSenseTimer = 8.0;
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡RASTREO AGUDIZADO!', cx, cy - 45, 140, 200, 255);
          }
          if (typeof showNotification === 'function') {
            showNotification('¡Sentido de Rastreo! Percibes las siluetas en la distancia.');
          }
        }
      },
      {
        id: 'arq_trampa',
        key: 'F4',
        name: 'Trampa de Maleza',
        staminaCost: 20,
        cooldown: 14.0,
        icon: '🕸️',
        desc: 'Siembra espinos y lazos de tendón que frenan a las bestias hostiles en 6 casillas.',
        execute: function(player) {
          if (typeof FAUNA !== 'undefined') {
            for (let an of FAUNA) {
              if (an.state === 'dead') continue;
              let d = Math.hypot(an.worldX - player.worldX, an.worldY - player.worldY);
              if (d <= 6.0) {
                an.speedMod = 0.4;
                setTimeout(() => { an.speedMod = 1.0; }, 4000);
              }
            }
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡TRAMPA DE MALEZA (RALENTIZADO)!', cx, cy - 50, 160, 230, 100);
          }
        }
      }
    ]
  },

  // 3. PÍCARO
  picaro: {
    id: 'picaro',
    name: 'Pícaro de la Niebla',
    desc: 'Especialista en sigilo, dagas de sílex, ataques por el flanco y venenos.',
    skills: [
      {
        id: 'pic_sombra',
        key: 'F1',
        name: 'Paso de Sombra',
        staminaCost: 15,
        cooldown: 7.0,
        icon: '👣',
        desc: 'Movimiento indetectable: +45% de velocidad y las bestias no te persiguen.',
        execute: function(player) {
          player.speedBoostTimer = 4.5;
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡PASO DE SOMBRA!', cx, cy - 45, 180, 140, 240);
          }
        }
      },
      {
        id: 'pic_veneno',
        key: 'F2',
        name: 'Hoja Ponzoñosa',
        staminaCost: 15,
        cooldown: 9.0,
        icon: '🧪',
        desc: 'Unta toxina vegetal en el filo: el siguiente ataque causa +18 de daño ponzoñoso.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 18, 1.6, 1.2, 'Hoja Ponzoñosa');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡HOJA PONZOÑOSA (+18)!', cx, cy - 45, 90, 230, 100);
          }
        }
      },
      {
        id: 'pic_ceguera',
        key: 'F3',
        name: 'Bolsa de Ceniza',
        staminaCost: 10,
        cooldown: 8.0,
        icon: '💨',
        desc: 'Lanza puñado de ceniza a los ojos de la presa, confundiéndola durante 3s.',
        execute: function(player) {
          if (typeof FAUNA !== 'undefined') {
            for (let an of FAUNA) {
              if (an.state === 'dead') continue;
              if (Math.hypot(an.worldX - player.worldX, an.worldY - player.worldY) <= 3.5) {
                an.state = 'idle';
                an.stateTimer = 3.0;
              }
            }
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡CEGUERA POR CENIZA!', cx, cy - 45, 200, 200, 200);
          }
        }
      },
      {
        id: 'pic_yugular',
        key: 'F4',
        name: 'Golpe a la Yugular',
        staminaCost: 25,
        cooldown: 15.0,
        icon: '🗡️',
        desc: 'Estocada crítica implacable: inflige el doble del daño base.',
        execute: function(player) {
          let critDmg = (player.attack.damage || 10) * 2.2;
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, critDmg, 1.7, 1.0, 'Golpe a la Yugular');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText(`¡GOLPE CRÍTICO (${Math.round(critDmg)})!`, cx, cy - 50, 255, 40, 70);
          }
        }
      }
    ]
  },

  // 4. CHAMÁN
  chaman: {
    id: 'chaman',
    name: 'Chamán de los Espíritus',
    desc: 'Canalizador de fuerzas de la naturaleza, tótems y visiones de trance.',
    skills: [
      {
        id: 'cham_totem',
        key: 'F1',
        name: 'Tótem de Tierra',
        staminaCost: 15,
        cooldown: 10.0,
        icon: '🪵',
        desc: 'Planta un tótem que emana una bendición revitalizante de +15 PS.',
        execute: function(player) {
          let maxHp = STATE.maxHp || 100;
          STATE.currentHp = Math.min(maxHp, (STATE.currentHp || maxHp) + 15);
          STATE.hp = Math.round(STATE.currentHp);
          if (typeof updateHealthHUD === 'function') updateHealthHUD();
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('+15 PS (TÓTEM)', cx, cy - 45, 100, 240, 140);
          }
        }
      },
      {
        id: 'cham_rayo',
        key: 'F2',
        name: 'Descarga Ancestral',
        staminaCost: 20,
        cooldown: 8.0,
        icon: '⚡',
        desc: 'Invoca un relámpago de la tormenta que golpea a las fieras con +16 de daño.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 16, 3.2, 1.2, 'Descarga Ancestral');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡DESCARGA ANCESTRAL (+16)!', cx, cy - 50, 100, 210, 255);
          }
        }
      },
      {
        id: 'cham_vision',
        key: 'F3',
        name: 'Visión del Espíritu',
        staminaCost: 10,
        cooldown: 12.0,
        icon: '👁️',
        desc: 'El chamán expande su consciencia desvelando todas las amenazas del entorno.',
        execute: function(player) {
          player.hunterSenseTimer = 10.0;
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡VISIÓN ESPIRITUAL!', cx, cy - 45, 180, 130, 255);
          }
        }
      },
      {
        id: 'cham_trance',
        key: 'F4',
        name: 'Trance del Superviviente',
        staminaCost: 25,
        cooldown: 18.0,
        icon: '🌿',
        desc: 'Concentración absoluta y emplastos sagrados: recupera +30 PS de salud.',
        execute: function(player) {
          let maxHp = STATE.maxHp || 100;
          let heal = 30;
          STATE.currentHp = Math.min(maxHp, (STATE.currentHp || maxHp) + heal);
          STATE.hp = Math.round(STATE.currentHp);
          if (typeof updateHealthHUD === 'function') updateHealthHUD();
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText(`+${heal} PS (TRANCE)`, cx, cy - 50, 60, 240, 120);
          }
          if (typeof showNotification === 'function') {
            showNotification(`¡Trance del Superviviente! Recuperas ${heal} puntos de salud.`);
          }
        }
      }
    ]
  },

  // 5. MAGO
  mago: {
    id: 'mago',
    name: 'Mago Primordial',
    desc: 'Dominador del fuego primigenio, la ceniza volcánica y los misterios arcanos del sílex.',
    skills: [
      {
        id: 'mag_chispa',
        key: 'F1',
        name: 'Chispa Primordial',
        staminaCost: 15,
        cooldown: 4.0,
        icon: '🔥',
        desc: 'Lanza proyectil ígneo a 3.0m que inflige +14 de daño de fuego a la presa.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 14, 3.0, 1.0, 'Chispa Primordial');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡CHISPA ÍGNEA (+14)!', cx, cy - 45, 255, 120, 40);
          }
        }
      },
      {
        id: 'mag_muro',
        key: 'F2',
        name: 'Muro de Cenizas',
        staminaCost: 20,
        cooldown: 10.0,
        icon: '💨',
        desc: 'Levanta una barrera sofocante que hace retroceder a cualquier atacante frontal.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 8, 2.2, 1.8, 'Muro de Cenizas');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡MURO DE CENIZAS!', cx, cy - 45, 220, 150, 100);
          }
        }
      },
      {
        id: 'mag_escudo',
        key: 'F3',
        name: 'Escudo de Sílex',
        staminaCost: 25,
        cooldown: 16.0,
        icon: '💎',
        desc: 'Crea una costra de cristal protectora que incrementa la armadura en +6 durante 8s.',
        execute: function(player) {
          player.flintShieldTimer = 8.0;
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡ESCUDO DE SÍLEX (+6 ARMADURA)!', cx, cy - 45, 140, 220, 240);
          }
        }
      },
      {
        id: 'mag_estallido',
        key: 'F4',
        name: 'Estallido Volcánico',
        staminaCost: 35,
        cooldown: 18.0,
        icon: '🌋',
        desc: 'Detona una columna de fuego y roca que inflige +24 de daño en un círculo completo.',
        execute: function(player) {
          if (typeof checkMeleeImpactCustom === 'function') {
            checkMeleeImpactCustom(player.angle, (player.attack.damage || 10) + 24, 2.8, Math.PI, 'Estallido Volcánico');
          }
          if (typeof addFloatingText === 'function') {
            const cx = (typeof width !== 'undefined') ? width / 2 : 300;
            const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
            addFloatingText('¡ESTALLIDO VOLCÁNICO (+24)!', cx, cy - 55, 255, 60, 20);
          }
        }
      }
    ]
  }
};

// Aliases para compatibilidad hacia atrás
CLASS_DEFINITIONS.cazador = CLASS_DEFINITIONS.arquero;
CLASS_DEFINITIONS.recolector = CLASS_DEFINITIONS.picaro;
CLASS_DEFINITIONS.artesano = CLASS_DEFINITIONS.guerrero;

const ClassSkillsManager = {
  getCurrentClassId: function() {
    if (typeof STATE !== 'undefined' && STATE.classId) {
      if (CLASS_DEFINITIONS[STATE.classId]) return STATE.classId;
    }
    return 'guerrero';
  },

  getClassSkills: function() {
    const classId = this.getCurrentClassId();
    const classDef = CLASS_DEFINITIONS[classId] || CLASS_DEFINITIONS.guerrero;
    return (classDef.skills && classDef.skills.length >= 4) ? classDef.skills : CLASS_DEFINITIONS.guerrero.skills;
  },

  triggerSkill: function(slotIndex) {
    const skills = this.getClassSkills();
    const skill = skills[slotIndex];
    if (!skill) return false;

    // Comprobar resuello
    if (typeof currentStamReal !== 'undefined' && currentStamReal < skill.staminaCost) {
      if (typeof showNotification === 'function') showNotification('¡Sin resuello suficiente para usar la habilidad!');
      return false;
    }

    if (typeof currentStamReal !== 'undefined') {
      currentStamReal = Math.max(0, currentStamReal - skill.staminaCost);
    }

    if (typeof skill.execute === 'function' && typeof player !== 'undefined') {
      skill.execute(player);
    }

    return true;
  }
};
