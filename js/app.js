/* ============================================================
   App: navegación, tema, eventos globales y arranque
   ============================================================ */
window.App = (function () {
  'use strict';
  const $ = Utils.$;

  let toastTimer = null;

  /* ---------------- tema ---------------- */
  function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    $('#icon-sun').classList.toggle('hidden', !dark);
    $('#icon-moon').classList.toggle('hidden', dark);
  }

  function toggleTheme() {
    const next = Store.getTheme() === 'dark' ? 'light' : 'dark';
    Store.setTheme(next);
    applyTheme(next);
  }

  /* ---------------- navegación ---------------- */
  function showSection(id) {
    Utils.$$('.view').forEach((v) => v.classList.toggle('hidden', v.id !== 'section-' + id));
    Utils.$$('#main-nav .nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.section === id));
    if (id === 'dashboard') DashboardView.render();
    if (id === 'planner') PlannerView.render();
    if (id === 'foods') FoodsView.renderList();
    if (id === 'profile') ProfileView.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- toast ---------------- */
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  /* ---------------- chip de cabecera ---------------- */
  function renderHeaderChip() {
    const p = Store.getProfile();
    const iso = Utils.toISODate(new Date());
    const totals = Store.dayTotals(iso);
    const target = Calculator.targetCalories(p);
    const diff = totals.kcal - target;
    const cls = diff > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400';
    $('#header-chip').innerHTML =
      `<span class="text-slate-600 dark:text-slate-400">Hoy</span>
       <span>${Utils.fmt(totals.kcal)} / ${Utils.fmt(target)} kcal</span>
       <span class="${cls}">${diff > 0 ? '+' : ''}${Utils.fmt(diff)}</span>`;
  }

  /* ---------------- eventos globales (delegación) ---------------- */
  function bindGlobalEvents() {
    $('#main-nav').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-tab');
      if (!btn) return;
      const id = btn.dataset.section;
      if (location.hash !== '#' + id) location.hash = id; // el hashchange llama a showSection
      else showSection(id);
    });
    $('#theme-toggle').addEventListener('click', toggleTheme);

    // Catálogo
    $('#food-list').addEventListener('click', (e) => {
      const add = e.target.closest('[data-food-add]');
      const del = e.target.closest('[data-food-del]');
      if (add) {
        // El modal permite elegir día y comida antes de añadir.
        const food = Store.findFood(add.dataset.foodAdd);
        FoodsView.openModal(null, null, false, food ? food.name : '');
      } else if (del) {
        if (confirm('¿Eliminar este alimento personalizado del catálogo?')) {
          Store.removeCustomFood(del.dataset.foodDel);
          FoodsView.renderList();
          toast('Alimento eliminado');
        }
      }
    });

    // Modal: resultados y alta
    $('#modal-results').addEventListener('click', (e) => {
      const pick = e.target.closest('[data-food-pick]');
      if (pick) FoodsView.addFoodToPlan(pick.dataset.foodPick);
    });

    // Planificador
    $('#week-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const iso = btn.dataset.date;
      const act = btn.dataset.act;
      if (act === 'add') { FoodsView.openModal(iso, btn.dataset.slot || 'desayuno', false); return; }
      const uid = btn.dataset.uid;
      const entries = Store.entriesFor(iso);
      const entry = entries.find((x) => x.uid === uid);
      if (!entry) return;
      if (act === 'inc') Store.setQty(iso, uid, entry.qty + 1);
      else if (act === 'dec') Store.setQty(iso, uid, entry.qty - 1);
      else if (act === 'del') Store.removeEntry(iso, uid);
    });
  }

  /* ---------------- arranque ---------------- */
  function init() {
    applyTheme(Store.getTheme());

    ProfileView.init();
    PlannerView.init();
    DashboardView.init();
    FoodsView.init();
    bindGlobalEvents();

    // Re-render de todas las vistas al cambiar el estado
    Store.subscribe(() => {
      PlannerView.render();
      DashboardView.render();
      ProfileView.render();
      FoodsView.renderList();
      renderHeaderChip();
    });

    renderHeaderChip();

    const hash = (location.hash || '').replace('#', '');
    const valid = ['planner', 'dashboard', 'foods', 'profile'];
    showSection(valid.indexOf(hash) >= 0 ? hash : 'planner');

    window.addEventListener('hashchange', () => {
      const h = (location.hash || '').replace('#', '');
      if (valid.indexOf(h) >= 0) showSection(h);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { toast, showSection, applyTheme };
})();
