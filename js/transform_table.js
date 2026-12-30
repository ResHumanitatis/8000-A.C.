// =============================================================================
// 8000 A.C. - MESA DE TRANSFORMACIONES EN LA CUEVA
// =============================================================================

const TransformTable = {
  worldX: 3.5,
  worldY: 7.5,
  isOpen: false,
  selectedRecipeId: 'receta_macana',

  init: function() {
    this.createModalDOM();
    this.bindEvents();
  },

  createModalDOM: function() {
    const existing = document.getElementById('transform-table-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'transform-table-modal';
    modal.className = 'crafting-modal';
    modal.innerHTML = `
      <div class="crafting-dialog">
        <div class="crafting-header">
          <div class="crafting-title">
            <span style="font-size: 1.4rem;">⚒️</span> MESA DE TRANSFORMACIONES
            <span class="crafting-subtitle">Taller de Talla Lítica y Carpintería del Pleistoceno</span>
          </div>
          <button class="crafting-close-btn" onclick="TransformTable.closeUI()">✕</button>
        </div>

        <div class="crafting-body">
          <!-- Columna 1: Materiales Disponibles en Mochila -->
          <div class="crafting-col materials-col">
            <div class="col-title">Tus Materiales</div>
            <div class="materials-list" id="craft-materials-list">
              <!-- Rellenado dinámicamente -->
            </div>
            <div class="materials-tip">
              * Recursos obtenidos de la cueva, canteras exteriores y presas faenadas.
            </div>
          </div>

          <!-- Columna 2: Catálogo de Recetas -->
          <div class="crafting-col recipes-col">
            <div class="col-title">Recetas Disponibles</div>
            <div class="recipes-list" id="craft-recipes-list">
              <!-- Rellenado dinámicamente -->
            </div>
          </div>

          <!-- Columna 3: Detalles y Fabricación -->
          <div class="crafting-col preview-col">
            <div class="col-title">Detalles del Objeto</div>
            <div id="craft-selected-preview">
              <!-- Rellenado dinámicamente -->
            </div>
            <div class="craft-action-area">
              <button id="btn-craft-action" class="craft-btn" onclick="TransformTable.onCraftClick()">
                FABRICAR OBJETO
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  },

  bindEvents: function() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.closeUI();
      }
    });
  },

  openUI: function() {
    this.isOpen = true;
    const modal = document.getElementById('transform-table-modal');
    if (modal) modal.classList.add('active');
    this.render();
  },

  closeUI: function() {
    this.isOpen = false;
    const modal = document.getElementById('transform-table-modal');
    if (modal) modal.classList.remove('active');
  },

  toggleUI: function() {
    if (this.isOpen) this.closeUI();
    else this.openUI();
  },

  selectRecipe: function(recipeId) {
    this.selectedRecipeId = recipeId;
    this.render();
  },

  render: function() {
    if (!this.isOpen) return;

    const materialsListEl = document.getElementById('craft-materials-list');
    const recipesListEl = document.getElementById('craft-recipes-list');
    const previewEl = document.getElementById('craft-selected-preview');
    const craftBtn = document.getElementById('btn-craft-action');

    const backpack = (typeof STATE !== 'undefined' && STATE.backpack) ? STATE.backpack : [];
    const invMaterials = (typeof CraftingSystem !== 'undefined') ? CraftingSystem.getInventoryMaterials(backpack) : {};

    // 1. Renderizar lista de materiales en posesión
    if (materialsListEl) {
      const knownMats = ['Madera', 'Sílex', 'Piel Curtible', 'Carne Cruda', 'Hueso Largo de Mamut'];
      let matsHtml = '';

      for (let mName of knownMats) {
        const count = invMaterials[mName] || 0;
        const icon = (mName === 'Madera') ? '🪵' : (mName === 'Sílex' ? '🪨' : (mName.includes('Piel') ? '📜' : '🦴'));
        matsHtml += `
          <div class="material-item ${count > 0 ? 'has-item' : 'empty-item'}">
            <span class="mat-icon">${icon}</span>
            <span class="mat-name">${mName}</span>
            <span class="mat-count">${count}</span>
          </div>
        `;
      }

      // Añadir cualquier otro material no listado que el jugador posea
      for (let mName in invMaterials) {
        if (!knownMats.includes(mName)) {
          matsHtml += `
            <div class="material-item has-item">
              <span class="mat-icon">📦</span>
              <span class="mat-name">${mName}</span>
              <span class="mat-count">${invMaterials[mName]}</span>
            </div>
          `;
        }
      }

      materialsListEl.innerHTML = matsHtml;
    }

    // 2. Renderizar lista de recetas
    if (recipesListEl && typeof CRAFTING_RECIPES !== 'undefined') {
      let recipesHtml = '';

      CRAFTING_RECIPES.forEach(recipe => {
        const isSelected = recipe.id === this.selectedRecipeId;
        const check = CraftingSystem.checkRecipeMaterials(recipe, backpack);
        const icon = recipe.category === 'dos_manos' ? '🔱' : (recipe.category === 'segunda_mano' ? '🛡️' : '🗡️');

        recipesHtml += `
          <div class="recipe-card ${isSelected ? 'selected' : ''} ${check.canCraft ? 'craftable' : 'locked'}" onclick="TransformTable.selectRecipe('${recipe.id}')">
            <span class="recipe-icon">${icon}</span>
            <div class="recipe-info">
              <div class="recipe-name">${recipe.name}</div>
              <div class="recipe-cat">${recipe.categoryLabel}</div>
            </div>
            <span class="recipe-status">${check.canCraft ? '✔ Listo' : 'Faltan'}</span>
          </div>
        `;
      });

      recipesListEl.innerHTML = recipesHtml;
    }

    // 3. Renderizar detalles de la receta seleccionada
    const currentRecipe = (typeof CRAFTING_RECIPES !== 'undefined') ? CRAFTING_RECIPES.find(r => r.id === this.selectedRecipeId) : null;
    if (previewEl && currentRecipe) {
      const weaponProto = (typeof WEAPONS_CATALOG !== 'undefined') ? WEAPONS_CATALOG[currentRecipe.resultId] : null;
      const check = CraftingSystem.checkRecipeMaterials(currentRecipe, backpack);

      let reqsHtml = '';
      check.details.forEach(req => {
        reqsHtml += `
          <div class="req-row ${req.hasEnough ? 'ok' : 'missing'}">
            <span>${req.name}</span>
            <span class="req-val">${req.available} / ${req.required} ${req.hasEnough ? '✔' : '✖'}</span>
          </div>
        `;
      });

      let statsHtml = '';
      if (weaponProto) {
        statsHtml = `
          <div class="preview-stats-grid">
            <div class="stat-pill"><span>Daño:</span> <strong>+${weaponProto.damage}</strong></div>
            <div class="stat-pill"><span>Alcance:</span> <strong>${weaponProto.range}m</strong></div>
            <div class="stat-pill"><span>Velocidad:</span> <strong>${weaponProto.speed}ms</strong></div>
            <div class="stat-pill"><span>Resuello:</span> <strong>${weaponProto.staminaCost}⚡</strong></div>
            <div class="stat-pill"><span>Manos:</span> <strong>${weaponProto.hands === 2 ? '2 Manos' : '1 Mano'}</strong></div>
          </div>
        `;
      }

      previewEl.innerHTML = `
        <div class="preview-card">
          <div class="preview-header">
            <div class="preview-title">${currentRecipe.name}</div>
            <div class="preview-tag">${currentRecipe.categoryLabel}</div>
          </div>
          <p class="preview-desc">${currentRecipe.desc}</p>
          ${statsHtml}
          <div class="preview-reqs-box">
            <div class="reqs-title">Materiales Necesarios:</div>
            ${reqsHtml}
          </div>
        </div>
      `;

      if (craftBtn) {
        craftBtn.disabled = !check.canCraft;
        craftBtn.innerText = check.canCraft ? 'FABRICAR OBJETO' : 'MATERIALES INSUFICIENTES';
      }
    }
  },

  onCraftClick: function() {
    if (!this.selectedRecipeId) return;
    const backpack = STATE.backpack;
    const result = CraftingSystem.craft(this.selectedRecipeId, backpack);

    if (result.success) {
      if (typeof calculatePlayerStats === 'function') calculatePlayerStats();
      if (typeof updateInventoryUI === 'function') updateInventoryUI();
      if (typeof ActionBar !== 'undefined' && ActionBar.update) ActionBar.update();

      const cx = (typeof width !== 'undefined') ? width / 2 : 300;
      const cy = (typeof height !== 'undefined') ? height / 2 - 50 : 250;
      if (typeof addFloatingText === 'function') {
        addFloatingText(`+${result.item.name.toUpperCase()} (FABRICADO)`, cx, cy - 60, 240, 200, 90);
      }
      if (typeof showNotification === 'function') {
        showNotification(`¡Has forjado: ${result.item.name}! Añadido a tu mochila.`);
      }

      this.render();
    } else {
      if (typeof showNotification === 'function') {
        showNotification(`No se pudo fabricar: ${result.reason}`);
      }
    }
  },

  renderInCave: function(cCtx, camX, camY, cx, cy, time) {
    if (!inCave) return;

    const sx = (this.worldX - this.worldY) * (TILE_W / 2) - camX + cx;
    const sy = (this.worldX + this.worldY) * (TILE_H / 2) - camY + cy;

    // 1. Sombra de contacto
    cCtx.save();
    cCtx.fillStyle = 'rgba(0,0,0,0.52)';
    cCtx.beginPath();
    cCtx.ellipse(sx, sy + 6, 38, 20, 0, 0, Math.PI * 2);
    cCtx.fill();

    // 2. Estructura de mesa de piedra y troncos
    // Base de troncos cruzados
    cCtx.fillStyle = '#2c2016';
    cCtx.fillRect(sx - 26, sy - 12, 10, 22);
    cCtx.fillRect(sx + 16, sy - 12, 10, 22);

    // Tablón / losa de caliza pulida
    cCtx.fillStyle = '#655747';
    cCtx.strokeStyle = '#2b231c';
    cCtx.lineWidth = 1.8;
    cCtx.beginPath();
    cCtx.moveTo(sx - 34, sy - 14);
    cCtx.lineTo(sx, sy - 28);
    cCtx.lineTo(sx + 34, sy - 14);
    cCtx.lineTo(sx, sy);
    cCtx.closePath();
    cCtx.fill();
    cCtx.stroke();

    // Superficie de trabajo (cuero extendido y lascas)
    cCtx.fillStyle = '#4a3b2b';
    cCtx.beginPath();
    cCtx.moveTo(sx - 20, sy - 14);
    cCtx.lineTo(sx, sy - 22);
    cCtx.lineTo(sx + 20, sy - 14);
    cCtx.lineTo(sx, sy - 6);
    cCtx.closePath();
    cCtx.fill();

    // Núcleo de sílex (bloque de piedra vidriosa tallada)
    cCtx.fillStyle = '#26292b';
    cCtx.strokeStyle = '#5a7885';
    cCtx.lineWidth = 1;
    cCtx.beginPath();
    cCtx.moveTo(sx - 8, sy - 18);
    cCtx.lineTo(sx - 2, sy - 24);
    cCtx.lineTo(sx + 8, sy - 20);
    cCtx.lineTo(sx + 4, sy - 13);
    cCtx.closePath();
    cCtx.fill();
    cCtx.stroke();

    // Maza de madera y percutor de cuerno sobre la mesa
    cCtx.strokeStyle = '#c49a5b';
    cCtx.lineWidth = 2.4;
    cCtx.beginPath();
    cCtx.moveTo(sx + 10, sy - 10);
    cCtx.lineTo(sx + 22, sy - 16);
    cCtx.stroke();

    // 3. Indicador de interacción
    const distToPlayer = Math.hypot(player.worldX - this.worldX, player.worldY - this.worldY);
    const pulse = Math.sin(time * 0.005) * 4;

    cCtx.font = 'bold 11px sans-serif';
    cCtx.textAlign = 'center';
    cCtx.fillStyle = '#e8d2b7';
    cCtx.strokeStyle = '#000';
    cCtx.lineWidth = 2.5;

    const labelY = sy - 42 + pulse;
    const labelText = distToPlayer <= 3.8 ? '⚒️ MESA DE TRANSFORMACIONES [CLICK]' : '⚒️ Mesa de Transformaciones';

    cCtx.strokeText(labelText, sx, labelY);
    cCtx.fillText(labelText, sx, labelY);

    cCtx.restore();
  },

  checkScreenClick: function(mouseX, mouseY, camX, camY, cx, cy) {
    if (!inCave) return false;
    const sx = (this.worldX - this.worldY) * (TILE_W / 2) - camX + cx;
    const sy = (this.worldX + this.worldY) * (TILE_H / 2) - camY + cy;
    if (Math.hypot(mouseX - sx, mouseY - (sy - 10)) <= 48) {
      const distToPlayer = Math.hypot(player.worldX - this.worldX, player.worldY - this.worldY);
      if (distToPlayer <= 4.0) {
        this.openUI();
      } else {
        if (typeof showNotification === 'function') {
          showNotification('Acércate a la mesa de transformaciones para utilizarla.');
        }
      }
      return true;
    }
    return false;
  },

  checkClick: function(worldMouseX, worldMouseY) {
    if (!inCave) return false;
    const dist = Math.hypot(worldMouseX - this.worldX, worldMouseY - this.worldY);
    if (dist <= 1.6) {
      const distToPlayer = Math.hypot(player.worldX - this.worldX, player.worldY - this.worldY);
      if (distToPlayer <= 3.8) {
        this.openUI();
      } else {
        if (typeof showNotification === 'function') {
          showNotification('Acércate a la mesa de transformaciones para utilizarla.');
        }
      }
      return true;
    }
    return false;
  }
};
