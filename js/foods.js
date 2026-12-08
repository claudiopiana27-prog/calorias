/* ============================================================
   Vista: catálogo de alimentos + modal de alta/selección
   ============================================================ */
window.FoodsView = (function () {
  'use strict';
  const $ = Utils.$;

  let els = {};
  let filters = { search: '', cat: '' };

  // contexto del modal
  let modalContext = { date: null, slot: null };

  function init() {
    els = {
      list: $('#food-list'),
      search: $('#food-search'),
      catFilter: $('#food-cat-filter'),
      newBtn: $('#btn-new-food'),
      modal: $('#food-modal'),
      modalTitle: $('#modal-title'),
      modalSub: $('#modal-sub'),
      modalClose: $('#modal-close'),
      panelSearch: $('#panel-search'),
      panelNew: $('#panel-new'),
      modalSearch: $('#modal-search'),
      modalCat: $('#modal-cat'),
      modalResults: $('#modal-results'),
      modalTarget: $('#modal-target'),
      modalDate: $('#modal-date'),
      modalSlot: $('#modal-slot'),
      switchNew: $('#btn-switch-new'),
      nf: {
        name: $('#nf-name'), portion: $('#nf-portion'), kcal: $('#nf-kcal'), cat: $('#nf-cat'),
        p: $('#nf-p'), c: $('#nf-c'), f: $('#nf-f'),
        save: $('#nf-save'), saveAdd: $('#nf-save-add'), back: $('#nf-back')
      }
    };

    // Filtros
    els.catFilter.innerHTML = '<option value="">Todas las categorías</option>' +
      window.FOOD_CATEGORIES.map((c) => `<option value="${Utils.esc(c)}">${Utils.esc(c)}</option>`).join('');
    els.modalCat.innerHTML = window.FOOD_CATEGORIES.map((c) => `<option value="${Utils.esc(c)}">${Utils.esc(c)}</option>`).join('');
    els.nf.cat.innerHTML = window.FOOD_CATEGORIES.map((c) => `<option value="${Utils.esc(c)}">${Utils.esc(c)}</option>`).join('');
    els.modalSlot.innerHTML = window.MEAL_SLOTS.map((s) => `<option value="${s.id}">${Utils.esc(s.label)}</option>`).join('');
    els.modalDate.value = Utils.toISODate(new Date());
    els.modalDate.addEventListener('change', () => { modalContext.date = els.modalDate.value || Utils.toISODate(new Date()); });
    els.modalSlot.addEventListener('change', () => { modalContext.slot = els.modalSlot.value || 'desayuno'; });

    els.search.addEventListener('input', Utils.debounce((e) => { filters.search = e.target.value; renderList(); }, 120));
    els.catFilter.addEventListener('change', (e) => { filters.cat = e.target.value; renderList(); });
    els.modalSearch.addEventListener('input', Utils.debounce(() => renderModalResults(), 120));
    els.modalCat.addEventListener('change', () => renderModalResults());

    els.newBtn.addEventListener('click', () => openModal(null, null, true));
    els.modalClose.addEventListener('click', closeModal);
    els.modal.addEventListener('click', (e) => { if (e.target === els.modal) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.modal.classList.contains('hidden')) closeModal();
    });

    els.switchNew.addEventListener('click', () => showNewPanel(true));
    els.nf.back.addEventListener('click', () => showNewPanel(false));
    els.nf.save.addEventListener('click', () => saveNewFood(false));
    els.nf.saveAdd.addEventListener('click', () => saveNewFood(true));

    renderList();
  }

  /* ------------------ listado ------------------ */
  function matches(food, search, cat) {
    const okCat = !cat || food.cat === cat;
    const q = search.trim().toLowerCase();
    const okSearch = !q || food.name.toLowerCase().includes(q) || (food.cat || '').toLowerCase().includes(q);
    return okCat && okSearch;
  }

  function foodCard(food) {
    const custom = food.custom;
    return `
      <div class="card p-4 flex flex-col">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="font-bold leading-tight">${Utils.esc(food.name)} ${custom ? '<span class="ml-1 text-[9px] align-middle font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300">mío</span>' : ''}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${Utils.esc(food.portion)} · ${Utils.esc(food.cat)}</p>
          </div>
          <p class="text-lg font-extrabold whitespace-nowrap">${Utils.fmt(food.kcal)}<span class="text-[10px] font-bold text-slate-500 dark:text-slate-400"> kcal</span></p>
        </div>
        <div class="flex gap-3 mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span>P <b class="text-violet-700 dark:text-violet-400">${Utils.fmt(food.p, 1)}</b>g</span>
          <span>HC <b class="text-sky-700 dark:text-sky-400">${Utils.fmt(food.c, 1)}</b>g</span>
          <span>G <b class="text-amber-700 dark:text-amber-400">${Utils.fmt(food.f, 1)}</b>g</span>
        </div>
        <div class="flex gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button class="btn-ghost flex-1 text-xs" data-food-add="${food.id}">+ Añadir al plan</button>
          ${custom ? `<button class="btn-danger text-xs" data-food-del="${food.id}" title="Eliminar">✕</button>` : ''}
        </div>
      </div>`;
  }

  function renderList() {
    let list = Store.allFoods().filter((f) => matches(f, filters.search, filters.cat));
    list.sort((a, b) => (a.custom === b.custom ? a.name.localeCompare(b.name) : (a.custom ? -1 : 1)));
    if (!list.length) {
      els.list.innerHTML = `<div class="col-span-full card p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        No hay alimentos que coincidan con la búsqueda.</div>`;
      return;
    }
    els.list.innerHTML = list.map(foodCard).join('');
  }

  /* ------------------ modal ------------------ */
  function openModal(dateIso, slot, startInNew, initialSearch) {
    // Sin día/comida previos (catálogo), el usuario elige dónde añadir el alimento.
    const chooseTarget = !dateIso;
    els.modalTarget.classList.toggle('hidden', !chooseTarget);
    if (chooseTarget) {
      els.modalDate.value = els.modalDate.value || Utils.toISODate(new Date());
      els.modalSlot.value = els.modalSlot.value || 'desayuno';
      modalContext = { date: els.modalDate.value, slot: els.modalSlot.value };
    } else {
      modalContext = { date: dateIso, slot: slot || 'desayuno' };
    }
    els.modalSearch.value = initialSearch || '';
    els.modalCat.value = '';
    showNewPanel(!!startInNew);
    if (dateIso) {
      const d = Utils.parseISO(dateIso);
      const slotLabel = (window.MEAL_SLOTS.find((s) => s.id === slot) || {}).label || '';
      els.modalTitle.textContent = 'Añadir alimento';
      els.modalSub.textContent = `${Utils.WEEKDAYS_LONG[(d.getDay() + 6) % 7]} ${d.getDate()} ${Utils.MONTHS[d.getMonth()]} · ${slotLabel}`;
    } else {
      els.modalTitle.textContent = 'Catálogo de alimentos';
      els.modalSub.textContent = 'Crea o añade alimentos a tu planificador';
    }
    if (!startInNew) renderModalResults();
    els.modal.classList.remove('hidden');
  }

  function closeModal() {
    els.modal.classList.add('hidden');
    clearNewForm();
  }

  function showNewPanel(show) {
    els.panelSearch.classList.toggle('hidden', show);
    els.panelNew.classList.toggle('hidden', !show);
    els.switchNew.classList.toggle('hidden', show);
    if (show) clearNewForm();
  }

  function clearNewForm() {
    Object.keys(els.nf).forEach((k) => { if (els.nf[k] && els.nf[k].value !== undefined && k !== 'cat') els.nf[k].value = ''; });
    els.nf.name.value = '';
    els.nf.portion.value = '';
    els.nf.kcal.value = '';
    els.nf.p.value = '';
    els.nf.c.value = '';
    els.nf.f.value = '';
  }

  function renderModalResults() {
    const search = els.modalSearch.value;
    const cat = els.modalCat.value;
    let list = Store.allFoods().filter((f) => matches(f, search, cat));
    list.sort((a, b) => (a.custom === b.custom ? a.name.localeCompare(b.name) : (a.custom ? -1 : 1)));
    if (!list.length) {
      els.modalResults.innerHTML = `<p class="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">Sin resultados. Crea un alimento personalizado.</p>`;
      return;
    }
    els.modalResults.innerHTML = list.map((f) => `
      <button class="w-full text-left py-2.5 food-row rounded-lg px-2 flex items-center gap-3" data-food-pick="${f.id}">
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold leading-tight truncate">${Utils.esc(f.name)}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${Utils.esc(f.portion)} · ${Utils.esc(f.cat)}</p>
        </div>
        <span class="text-sm font-bold whitespace-nowrap">${Utils.fmt(f.kcal)}</span>
        <span class="text-[10px] text-slate-500 dark:text-slate-400">kcal</span>
      </button>`).join('');
  }

  function saveNewFood(alsoAdd) {
    const name = els.nf.name.value.trim();
    const kcalRaw = els.nf.kcal.value.trim();
    const kcal = Number(kcalRaw);
    const macros = ['p', 'c', 'f'].map((k) => Number(els.nf[k].value.trim() || 0));
    if (!name) { alert('Indica un nombre para el alimento.'); return; }
    if (!kcalRaw || !isFinite(kcal) || kcal < 0) { alert('Indica las calorías (kcal) por porción.'); return; }
    if (macros.some((v) => !isFinite(v) || v < 0)) { alert('Los macronutrientes no pueden ser negativos.'); return; }

    const food = Store.addCustomFood({
      name: name,
      portion: els.nf.portion.value.trim() || '1 porción',
      cat: els.nf.cat.value || 'Ultraprocesados y snacks',
      kcal: kcal,
      p: macros[0],
      c: macros[1],
      f: macros[2]
    });

    App.toast('Alimento guardado en tu catálogo');

    if (alsoAdd) {
      const date = modalContext.date || Utils.toISODate(new Date());
      const slot = modalContext.slot || 'desayuno';
      Store.addEntry(date, food, 1, slot);
      App.toast('Añadido al plan');
      closeModal();
    } else {
      showNewPanel(false);
      renderModalResults();
    }
    renderList();
  }

  function addFoodToPlan(foodId) {
    const food = Store.findFood(foodId);
    if (!food) return;
    const date = modalContext.date || Utils.toISODate(new Date());
    const slot = modalContext.slot || 'desayuno';
    Store.addEntry(date, food, 1, slot);
    const d = Utils.parseISO(date);
    App.toast(food.name + ' añadido · ' + Utils.WEEKDAYS_LONG[(d.getDay() + 6) % 7] + ' ' + d.getDate());
    renderModalResults();
  }

  return { init, renderList, openModal, closeModal, addFoodToPlan };
})();
