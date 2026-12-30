// =============================================================================
// 8000 A.C. - GESTIÓN DE EQUIPAMIENTO DE ARMAS Y MANOS
// =============================================================================

const EquipmentManager = {
  isOffhandBlocked: function() {
    const mainHand = (STATE.gear && STATE.gear['mano_ppal']) ? STATE.gear['mano_ppal'] : null;
    if (!mainHand) return false;
    return (mainHand.hands === 2 || mainHand.category === WEAPON_CATEGORIES.DOS_MANOS);
  },

  canEquipInSlot: function(item, targetSlot) {
    if (!item) return false;

    // Normalizar datos de arma si procede
    const weaponCat = item.category || (item.damage ? (item.slotType === 'mano_sec' ? WEAPON_CATEGORIES.SEGUNDA_MANO : WEAPON_CATEGORIES.CORTA) : null);

    if (targetSlot === 'mano_ppal') {
      if (weaponCat === WEAPON_CATEGORIES.SEGUNDA_MANO) {
        if (typeof showNotification === 'function') {
          showNotification('Ese objeto está diseñado para la mano secundaria.');
        }
        return false;
      }
      return (weaponCat === WEAPON_CATEGORIES.CORTA || weaponCat === WEAPON_CATEGORIES.DOS_MANOS || item.slotType === 'mano_ppal');
    }

    if (targetSlot === 'mano_sec') {
      if (this.isOffhandBlocked()) {
        if (typeof showNotification === 'function') {
          showNotification('Mano secundaria bloqueada: empuñas un arma a dos manos.');
        }
        return false;
      }
      if (weaponCat === WEAPON_CATEGORIES.DOS_MANOS) {
        if (typeof showNotification === 'function') {
          showNotification('Las armas de dos manos deben equiparse en la mano principal.');
        }
        return false;
      }
      return (weaponCat === WEAPON_CATEGORIES.CORTA || weaponCat === WEAPON_CATEGORIES.SEGUNDA_MANO || item.slotType === 'mano_sec');
    }

    // Resto de ranuras de armadura y abalorios
    let allowed = (item.slotType === targetSlot) ||
      (item.slotType === 'anillo' && targetSlot.startsWith('anillo')) ||
      (item.slotType === 'pendiente' && targetSlot.startsWith('pendiente'));
    return allowed;
  },

  equipWeapon: function(item, targetSlot, sourceBackpackIndex) {
    if (!item) return { success: false, message: 'Ningún objeto seleccionado.' };

    if (!targetSlot) {
      if (item.hands === 2 || item.category === WEAPON_CATEGORIES.DOS_MANOS) {
        targetSlot = 'mano_ppal';
      } else if (item.category === WEAPON_CATEGORIES.SEGUNDA_MANO) {
        targetSlot = 'mano_sec';
      } else {
        if (!STATE.gear['mano_ppal']) targetSlot = 'mano_ppal';
        else if (!STATE.gear['mano_sec'] && !this.isOffhandBlocked()) targetSlot = 'mano_sec';
        else targetSlot = 'mano_ppal';
      }
    }

    if (!this.canEquipInSlot(item, targetSlot)) {
      return { success: false, message: 'No puedes equipar este objeto en dicha ranura.' };
    }

    const previousItem = STATE.gear[targetSlot] || null;

    // Si se equipa un arma de dos manos en la mano principal:
    if (targetSlot === 'mano_ppal' && (item.hands === 2 || item.category === WEAPON_CATEGORIES.DOS_MANOS)) {
      const offhandItem = STATE.gear['mano_sec'];
      if (offhandItem) {
        // Devolver el objeto secundario a la mochila
        let emptyIdx = STATE.backpack.findIndex(s => s === null);
        if (emptyIdx !== -1) {
          STATE.backpack[emptyIdx] = offhandItem;
          STATE.gear['mano_sec'] = null;
          if (typeof showNotification === 'function') {
            showNotification(`Arma a dos manos empuñada. ${offhandItem.name} devuelto a la mochila.`);
          }
        } else {
          if (typeof showNotification === 'function') {
            showNotification('No hay espacio en la mochila para retirar el arma secundaria.');
          }
          return { success: false, message: 'No hay espacio en la mochila para retirar el arma secundaria.' };
        }
      }
    }

    STATE.gear[targetSlot] = item;
    if (typeof sourceBackpackIndex === 'number' && sourceBackpackIndex >= 0) {
      STATE.backpack[sourceBackpackIndex] = previousItem;
    }

    if (typeof calculatePlayerStats === 'function') calculatePlayerStats();
    if (typeof updateInventoryUI === 'function') updateInventoryUI();
    if (typeof ActionBar !== 'undefined' && ActionBar.update) ActionBar.update();

    const slotName = targetSlot === 'mano_ppal' ? 'Mano Principal' : 'Mano Secundaria';
    const msg = `Equipado en ${slotName}: ${item.name}`;
    if (typeof showNotification === 'function') {
      showNotification(msg);
    }

    return { success: true, message: msg, unequipped: previousItem };
  },

  unequipWeapon: function(slot, targetBackpackIndex) {
    const item = STATE.gear[slot];
    if (!item) return false;

    let destIdx = (typeof targetBackpackIndex === 'number' && targetBackpackIndex >= 0)
      ? targetBackpackIndex
      : STATE.backpack.findIndex(s => s === null);

    if (destIdx === -1) {
      if (typeof showNotification === 'function') showNotification('Mochila llena. No puedes desequipar.');
      return false;
    }

    STATE.backpack[destIdx] = item;
    STATE.gear[slot] = null;

    if (typeof calculatePlayerStats === 'function') calculatePlayerStats();
    if (typeof updateInventoryUI === 'function') updateInventoryUI();
    if (typeof ActionBar !== 'undefined' && ActionBar.update) ActionBar.update();

    if (typeof showNotification === 'function') showNotification(`Desequipado: ${item.name}`);
    return true;
  },

  getMainhandWeapon: function() {
    return (typeof STATE !== 'undefined' && STATE.gear && STATE.gear['mano_ppal']) ? STATE.gear['mano_ppal'] : null;
  },

  getOffhandWeapon: function() {
    return (typeof STATE !== 'undefined' && STATE.gear && STATE.gear['mano_sec']) ? STATE.gear['mano_sec'] : null;
  }
};
