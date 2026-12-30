// =============================================================================
// 8000 A.C. - CATÁLOGO DE RECETAS DE FABRICACIÓN Y TRANSFORMACIÓN
// =============================================================================

const CRAFTING_RECIPES = [
  {
    id: 'receta_macana',
    resultId: 'macana_corta',
    name: 'Macana de Sílex',
    category: 'corta',
    categoryLabel: 'Arma Corta (1 Mano)',
    desc: 'Espada corta de madera noble armada con lascas afiladas de sílex incrustadas.',
    materials: {
      'Madera': 4,
      'Sílex': 10
    }
  },
  {
    id: 'receta_cuchillo',
    resultId: 'cuchillo_silex',
    name: 'Cuchillo de Caza',
    category: 'corta',
    categoryLabel: 'Arma Corta (1 Mano)',
    desc: 'Hoja laminar tallada de sílex para estocadas ágiles y desuello rápido.',
    materials: {
      'Madera': 2,
      'Sílex': 5
    }
  },
  {
    id: 'receta_escudo',
    resultId: 'escudo_cuero',
    name: 'Rodela de Cuero y Mimbre',
    category: 'segunda_mano',
    categoryLabel: 'Arma de Segunda Mano',
    desc: 'Escudo circular trenzado forrado de cuero resistente para desviar acometidas.',
    materials: {
      'Madera': 6,
      'Sílex': 4
    }
  },
  {
    id: 'receta_lanza',
    resultId: 'lanza_pesada',
    name: 'Lanza Larga con Punta de Sílex',
    category: 'dos_manos',
    categoryLabel: 'Arma Larga (2 Manos)',
    desc: 'Arma larga a dos manos con astil de roble y punta foliácea; mantiene a las bestias a gran distancia.',
    materials: {
      'Madera': 8,
      'Sílex': 12
    }
  }
];

const CraftingSystem = {
  getInventoryMaterials: function(backpack) {
    const counts = {};
    if (!backpack || !Array.isArray(backpack)) return counts;

    for (let slot of backpack) {
      if (!slot) continue;
      const name = slot.name;
      const count = slot.count || 1;
      counts[name] = (counts[name] || 0) + count;
    }
    return counts;
  },

  checkRecipeMaterials: function(recipe, backpack) {
    const invMats = this.getInventoryMaterials(backpack);
    let canCraft = true;
    const details = [];

    for (let matName in recipe.materials) {
      const required = recipe.materials[matName];
      const available = invMats[matName] || 0;
      const hasEnough = available >= required;
      if (!hasEnough) canCraft = false;

      details.push({
        name: matName,
        required: required,
        available: available,
        hasEnough: hasEnough
      });
    }

    return { canCraft, details };
  },

  craft: function(recipeId, backpack) {
    const recipe = CRAFTING_RECIPES.find(r => r.id === recipeId);
    if (!recipe) {
      return { success: false, reason: 'Receta no encontrada.' };
    }

    const check = this.checkRecipeMaterials(recipe, backpack);
    if (!check.canCraft) {
      return { success: false, reason: 'Materiales insuficientes.' };
    }

    // Verificar si hay hueco en la mochila
    let emptyIdx = backpack.findIndex(s => s === null);

    // Deducir materiales del inventario real
    for (let matName in recipe.materials) {
      let needed = recipe.materials[matName];

      for (let i = 0; i < backpack.length; i++) {
        let item = backpack[i];
        if (!item || item.name !== matName) continue;

        let availableInSlot = item.count || 1;
        if (availableInSlot <= needed) {
          needed -= availableInSlot;
          backpack[i] = null; // Se consumió todo el montón
          if (emptyIdx === -1) emptyIdx = i; // Este hueco ahora queda libre
        } else {
          item.count = availableInSlot - needed;
          needed = 0;
          break;
        }

        if (needed <= 0) break;
      }
    }

    if (emptyIdx === -1) {
      emptyIdx = backpack.findIndex(s => s === null);
    }

    if (emptyIdx === -1) {
      return { success: false, reason: 'Mochila llena. No hay espacio para el arma fabricada.' };
    }

    // Instanciar arma fabricada desde el catálogo
    const weaponProto = (typeof WEAPONS_CATALOG !== 'undefined') ? WEAPONS_CATALOG[recipe.resultId] : null;
    if (!weaponProto) {
      return { success: false, reason: 'Prototipo de arma no encontrado en catálogo.' };
    }

    const craftedItem = {
      id: weaponProto.id,
      name: weaponProto.name,
      category: weaponProto.category,
      slotType: weaponProto.slotType || 'mano_ppal',
      hands: weaponProto.hands || 1,
      damage: weaponProto.damage || 10,
      range: weaponProto.range || 1.8,
      speed: weaponProto.speed || 200,
      staminaCost: weaponProto.staminaCost || 12,
      armor: weaponProto.armor || 0,
      actions: weaponProto.actions || [],
      offhandActions: weaponProto.offhandActions || [],
      desc: weaponProto.desc || '',
      isCrafted: true
    };

    backpack[emptyIdx] = craftedItem;

    return {
      success: true,
      item: craftedItem
    };
  }
};
