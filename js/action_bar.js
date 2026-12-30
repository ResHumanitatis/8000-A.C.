// =============================================================================
// 8000 A.C. - BARRA DE ACCIONES DE 12 ESPACIOS
// =============================================================================

const ActionBar = {
  slots: new Array(12).fill(null),
  cooldowns: new Array(12).fill(0), // timestamps en ms cuando termina el cd

  init: function() {
    this.createDOM();
    this.bindEvents();
    this.update();
  },

  createDOM: function() {
    const container = document.getElementById('action-bar-container');
    if (!container) return;

    let html = '';
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', 'F1', 'F2', 'F3', 'F4'];

    for (let i = 0; i < 12; i++) {
      let groupClass = 'action-slot-main';
      let groupBadge = 'MANO PPAL';
      if (i >= 5 && i < 8) {
        groupClass = 'action-slot-off';
        groupBadge = 'MANO SEC';
      } else if (i >= 8) {
        groupClass = 'action-slot-class';
        groupBadge = 'CLASE';
      }

      html += `
        <div class="action-slot ${groupClass}" id="action-slot-${i}" onclick="ActionBar.triggerSlot(${i})" onmouseenter="ActionBar.showTooltip(event, ${i})" onmousemove="moveTooltip(event)" onmouseleave="hideTooltip()">
          <span class="action-key-badge">${labels[i]}</span>
          <div class="action-icon" id="action-icon-${i}">—</div>
          <div class="action-stam" id="action-stam-${i}"></div>
          <div class="action-cooldown-overlay" id="action-cd-${i}"></div>
          <span class="action-cd-text" id="action-cd-text-${i}"></span>
        </div>
      `;
    }

    container.innerHTML = html;
  },

  bindEvents: function() {
    window.addEventListener('keydown', (e) => {
      // Ignorar si el jugador está escribiendo en un input o en pantallas de inicio/creación
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const gameScreen = document.getElementById('screen-game');
      if (gameScreen && !gameScreen.classList.contains('active')) return;
      if (typeof STATE !== 'undefined' && (STATE.invOpen || STATE.mapOpen)) return;
      if (typeof TransformTable !== 'undefined' && TransformTable.isOpen) return;

      const key = e.key;

      // Teclas 1 a 8
      if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(key)) {
        e.preventDefault();
        const slotIdx = parseInt(key, 10) - 1;
        ActionBar.triggerSlot(slotIdx);
      }
      // Teclas F1 a F4
      else if (['F1', 'F2', 'F3', 'F4'].includes(key)) {
        e.preventDefault();
        const fMap = { 'F1': 8, 'F2': 9, 'F3': 10, 'F4': 11 };
        ActionBar.triggerSlot(fMap[key]);
      }
    });
  },

  update: function() {
    const mainHand = (STATE.gear && STATE.gear['mano_ppal']) ? STATE.gear['mano_ppal'] : null;
    const offHand = (STATE.gear && STATE.gear['mano_sec']) ? STATE.gear['mano_sec'] : null;
    const isTwoHanded = mainHand && (mainHand.hands === 2 || mainHand.category === WEAPON_CATEGORIES.DOS_MANOS);

    // 1. ESPACIOS 1 A 5: MANO PRINCIPAL
    let mainActions = [];
    if (mainHand && mainHand.actions && mainHand.actions.length > 0) {
      mainActions = mainHand.actions;
    } else if (mainHand && typeof WEAPONS_CATALOG !== 'undefined' && WEAPONS_CATALOG[mainHand.id]) {
      mainActions = WEAPONS_CATALOG[mainHand.id].actions || [];
    } else {
      mainActions = (typeof UNARMED_ACTIONS !== 'undefined') ? UNARMED_ACTIONS : [];
    }

    for (let i = 0; i < 5; i++) {
      this.slots[i] = mainActions[i] ? { ...mainActions[i], source: 'main_hand' } : null;
    }

    // 2. ESPACIOS 6 A 8: MANO SECUNDARIA
    for (let i = 5; i < 8; i++) {
      const offIdx = i - 5;
      if (isTwoHanded) {
        this.slots[i] = {
          id: 'blocked_two_handed',
          name: 'Bloqueado (Arma 2 Manos)',
          icon: '🔒',
          staminaCost: 0,
          isBlocked: true,
          desc: 'Esta ranura queda inhabilitada porque empuñas un arma a dos manos.'
        };
      } else if (offHand) {
        let offActions = offHand.offhandActions || offHand.actions;
        if (!offActions && typeof WEAPONS_CATALOG !== 'undefined' && WEAPONS_CATALOG[offHand.id]) {
          offActions = WEAPONS_CATALOG[offHand.id].offhandActions || WEAPONS_CATALOG[offHand.id].actions;
        }
        this.slots[i] = (offActions && offActions[offIdx]) ? { ...offActions[offIdx], source: 'off_hand' } : null;
      } else {
        this.slots[i] = null;
      }
    }

    // 3. ESPACIOS F1 A F4: FUNCIONES DE CLASE
    const classSkills = (typeof ClassSkillsManager !== 'undefined') ? ClassSkillsManager.getClassSkills() : [];
    for (let i = 8; i < 12; i++) {
      const skillIdx = i - 8;
      this.slots[i] = classSkills[skillIdx] ? { ...classSkills[skillIdx], source: 'class' } : null;
    }

    this.renderDOM();
  },

  renderDOM: function() {
    for (let i = 0; i < 12; i++) {
      const slotEl = document.getElementById(`action-slot-${i}`);
      const iconEl = document.getElementById(`action-icon-${i}`);
      const stamEl = document.getElementById(`action-stam-${i}`);
      if (!slotEl || !iconEl) continue;

      const action = this.slots[i];
      if (action) {
        slotEl.classList.remove('empty-slot', 'blocked-slot');
        if (action.isBlocked) {
          slotEl.classList.add('blocked-slot');
          iconEl.innerText = action.icon || '🔒';
          if (stamEl) stamEl.innerText = '';
        } else {
          iconEl.innerText = action.icon || '⚔️';
          if (stamEl) stamEl.innerText = action.staminaCost ? `${action.staminaCost}⚡` : '';
        }
      } else {
        slotEl.classList.add('empty-slot');
        slotEl.classList.remove('blocked-slot');
        iconEl.innerText = '—';
        if (stamEl) stamEl.innerText = '';
      }
    }
  },

  triggerSlot: function(i) {
    if (i < 0 || i >= 12) return;
    const action = this.slots[i];
    if (!action) return;

    if (action.isBlocked) {
      if (typeof showNotification === 'function') {
        showNotification('Acción bloqueada: tu arma requiere el uso de ambas manos.');
      }
      return;
    }

    const now = performance.now();
    if (this.cooldowns[i] > now) {
      const remaining = ((this.cooldowns[i] - now) / 1000).toFixed(1);
      if (typeof showNotification === 'function') {
        showNotification(`${action.name}: en recuperación (${remaining}s)`);
      }
      return;
    }

    // Comprobación de estamina
    if (action.staminaCost && action.staminaCost > 0) {
      if (typeof currentStamReal !== 'undefined' && currentStamReal < action.staminaCost) {
        if (typeof showNotification === 'function') {
          showNotification(`¡Sin resuello suficiente para ${action.name}! (Requiere ${action.staminaCost}⚡)`);
        }
        return;
      }
      if (typeof currentStamReal !== 'undefined') {
        currentStamReal = Math.max(0, currentStamReal - action.staminaCost);
      }
    }

    // Aplicar tiempo de reutilización
    const cdMs = (action.cooldown || 1.0) * 1000;
    this.cooldowns[i] = now + cdMs;
    action.cooldownDuration = cdMs;

    // Ejecución según tipo de acción
    if (action.source === 'class') {
      const skillIdx = i - 8;
      if (typeof ClassSkillsManager !== 'undefined') {
        ClassSkillsManager.triggerSkill(skillIdx);
      }
    } else {
      this.executeWeaponAction(action);
    }
  },

  executeWeaponAction: function(action) {
    if (typeof player === 'undefined' || !player) return;

    // Activar animación de ataque del jugador
    player.attack.isAttacking = true;
    player.attack.lastTime = performance.now();
    player.attack.progress = 0;
    player.attack.duration = action.speed || 200;

    // Calcular daño total sumando atributos y daño base
    let s = (typeof STATE !== 'undefined' && STATE.finalStats) ? STATE.finalStats : {};
    let statDmg = 8 + (s.vigor || 0) * 2 + (s.pericia || 0);

    let weaponDmg = 0;
    if (action.source === 'off_hand') {
      let off = STATE.gear['mano_sec'];
      if (off && off.damage) weaponDmg = off.damage;
    } else {
      let main = STATE.gear['mano_ppal'];
      if (main && main.damage) weaponDmg = main.damage;
    }

    let actionBonus = action.damageBonus || 0;
    let totalDmg = Math.max(1, statDmg + weaponDmg + actionBonus);

    const range = action.range || player.attack.range || 1.6;
    const arc = action.arc || player.attack.arc || 1.2;

    // Resolver impacto en la fauna
    if (typeof checkMeleeImpactCustom === 'function') {
      checkMeleeImpactCustom(player.angle, totalDmg, range, arc, action.name);
    } else if (typeof checkMeleeImpact === 'function') {
      checkMeleeImpact(player.angle, totalDmg);
    }

    // Mostrar rótulo de acción sobre el jugador
    if (typeof addFloatingText === 'function') {
      const cx = (typeof width !== 'undefined') ? width / 2 : 300;
      const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
      addFloatingText(`*${action.name.toUpperCase()}*`, cx, cy - 40, 245, 190, 80);
    }
  },

  showTooltip: function(e, i) {
    const action = this.slots[i];
    if (!action) return;

    const tt = document.getElementById('global-tooltip');
    if (!tt) return;

    document.getElementById('tt-name').innerText = action.name || 'Acción';
    let stats = '';
    if (action.damageBonus !== undefined) stats += `Daño extra: +${action.damageBonus} | `;
    if (action.range) stats += `Alcance: ${action.range}m | `;
    if (action.staminaCost) stats += `Resuello: ${action.staminaCost}⚡ | `;
    if (action.cooldown) stats += `Reutilización: ${action.cooldown}s`;

    document.getElementById('tt-stats').innerText = stats || (action.isBlocked ? 'Inhabilitada' : 'Habilidad especial');
    document.getElementById('tt-desc').innerText = action.desc || '';
    tt.style.display = 'block';
    if (typeof moveTooltip === 'function') moveTooltip(e);
  },

  renderLoop: function() {
    const now = performance.now();
    for (let i = 0; i < 12; i++) {
      const cdOverlay = document.getElementById(`action-cd-${i}`);
      const cdText = document.getElementById(`action-cd-text-${i}`);
      if (!cdOverlay || !cdText) continue;

      const remaining = this.cooldowns[i] - now;
      if (remaining > 0) {
        const action = this.slots[i];
        const total = (action && action.cooldownDuration) ? action.cooldownDuration : 1000;
        const pct = Math.max(0, Math.min(100, (remaining / total) * 100));
        cdOverlay.style.height = `${pct}%`;
        cdText.innerText = (remaining / 1000).toFixed(1);
      } else {
        cdOverlay.style.height = '0%';
        cdText.innerText = '';
      }
    }
  }
};
