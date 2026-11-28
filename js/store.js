/* ============================================================
   Store: estado global + persistencia en localStorage
   ============================================================ */
window.Store = (function () {
  'use strict';

  // Los tests pueden usar una clave propia para no tocar los datos reales.
  const KEY = window.CALORITRACK_STORAGE_KEY || 'caloritrack.v1';
  const listeners = [];

  function defaultState() {
    return {
      version: 1,
      profile: {
        name: '',
        age: 30,
        sex: 'male',
        weightKg: 70,
        heightCm: 170,
        activity: 'moderado',
        goal: 'mantener',
        formula: 'mifflin'
      },
      customFoods: [],
      plan: {},          // { 'YYYY-MM-DD': [entrada, ...] }
      settings: { theme: 'light' }
    };
  }

  /* ---------- saneamiento de datos (localStorage e importaciones) ---------- */
  const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const SLOTS = ['desayuno', 'almuerzo', 'merienda', 'cena', 'extras'];

  function safeStr(value, maxLen) {
    return typeof value === 'string' ? value.slice(0, maxLen || 200) : '';
  }
  function safeNum(value, min, max, fallback) {
    const n = Number(value);
    if (!isFinite(n)) return fallback;
    return Utils.clamp(n, min, max);
  }
  function safeId(value, prefix) {
    return typeof value === 'string' && ID_RE.test(value) ? value : prefix + '-' + Utils.uid();
  }
  function validDate(iso) {
    return typeof iso === 'string' && DATE_RE.test(iso) && Utils.toISODate(Utils.parseISO(iso)) === iso;
  }
  function sanitizeFood(food) {
    if (!food || typeof food !== 'object') return null;
    const name = safeStr(food.name, 120).trim();
    if (!name) return null;
    return {
      id: safeId(food.id, 'custom'),
      name: name,
      portion: safeStr(food.portion, 120) || '1 porción',
      cat: safeStr(food.cat, 80) || 'Ultraprocesados y snacks',
      kcal: safeNum(food.kcal, 0, 100000, 0),
      p: safeNum(food.p, 0, 10000, 0),
      c: safeNum(food.c, 0, 10000, 0),
      f: safeNum(food.f, 0, 10000, 0),
      custom: true
    };
  }
  function sanitizeEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const qty = safeNum(entry.qty, 0, 1000, 1);
    if (qty <= 0) return null;
    return {
      uid: safeId(entry.uid, 'e'),
      foodId: safeId(entry.foodId, 'food'),
      name: safeStr(entry.name, 120) || 'Alimento',
      portion: safeStr(entry.portion, 120),
      cat: safeStr(entry.cat, 80),
      kcal: safeNum(entry.kcal, 0, 100000, 0),
      p: safeNum(entry.p, 0, 10000, 0),
      c: safeNum(entry.c, 0, 10000, 0),
      f: safeNum(entry.f, 0, 10000, 0),
      slot: SLOTS.indexOf(entry.slot) >= 0 ? entry.slot : 'desayuno',
      qty: qty
    };
  }
  function normalize(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    const profile = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
    base.profile = {
      name: safeStr(profile.name, 80),
      age: safeNum(profile.age, 14, 90, 30),
      sex: profile.sex === 'female' ? 'female' : 'male',
      weightKg: safeNum(profile.weightKg, 30, 250, 70),
      heightCm: safeNum(profile.heightCm, 120, 230, 170),
      activity: Calculator.ACTIVITY.some((a) => a.id === profile.activity) ? profile.activity : 'moderado',
      goal: Calculator.GOALS.some((g) => g.id === profile.goal) ? profile.goal : 'mantener',
      formula: profile.formula === 'harris' ? 'harris' : 'mifflin'
    };
    base.customFoods = Array.isArray(raw.customFoods)
      ? raw.customFoods.map(sanitizeFood).filter(Boolean) : [];
    base.plan = {};
    if (raw.plan && typeof raw.plan === 'object' && !Array.isArray(raw.plan)) {
      Object.keys(raw.plan).forEach((iso) => {
        if (!validDate(iso) || !Array.isArray(raw.plan[iso])) return;
        const items = raw.plan[iso].map(sanitizeEntry).filter(Boolean);
        if (items.length) base.plan[iso] = items;
      });
    }
    base.settings = { theme: raw.settings && raw.settings.theme === 'dark' ? 'dark' : 'light' };
    base.version = 1;
    return base;
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? normalize(JSON.parse(raw)) : defaultState();
    } catch (e) {
      console.warn('[CalorTrack] No se pudo leer localStorage, se usa estado por defecto.', e);
      return defaultState();
    }
  }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('[CalorTrack] No se pudo guardar en localStorage.', e);
    }
  }

  function emit() {
    persist();
    listeners.forEach((fn) => {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  /* ---------- perfil ---------- */
  function getProfile() { return state.profile; }
  function setProfile(patch) {
    Object.assign(state.profile, patch);
    emit();
  }

  /* ---------- tema ---------- */
  function getTheme() { return state.settings.theme; }
  function setTheme(theme) {
    state.settings.theme = theme;
    emit();
  }

  /* ---------- alimentos ---------- */
  function allFoods() {
    return window.SEED_FOODS.concat(state.customFoods);
  }
  function findFood(id) {
    return allFoods().find((f) => f.id === id) || null;
  }
  function addCustomFood(food) {
    food.id = food.id || 'custom-' + Utils.uid();
    food.custom = true;
    state.customFoods.push(food);
    emit();
    return food;
  }
  function removeCustomFood(id) {
    state.customFoods = state.customFoods.filter((f) => f.id !== id);
    // Elimina también las entradas del plan que usaban ese alimento.
    Object.keys(state.plan).forEach((iso) => {
      state.plan[iso] = state.plan[iso].filter((e) => e.foodId !== id);
      if (state.plan[iso].length === 0) delete state.plan[iso];
    });
    emit();
  }

  /* ---------- plan ---------- */
  function entriesFor(isoDate) {
    return state.plan[isoDate] || [];
  }
  function addEntry(isoDate, food, qty, slot) {
    qty = qty || 1;
    slot = slot || 'desayuno';
    if (!state.plan[isoDate]) state.plan[isoDate] = [];
    const existing = state.plan[isoDate].find((e) => e.foodId === food.id && (e.slot || 'desayuno') === slot);
    if (existing) {
      existing.qty += qty;
    } else {
      state.plan[isoDate].push({
        uid: Utils.uid(),
        foodId: food.id,
        name: food.name,
        portion: food.portion,
        cat: food.cat,
        kcal: food.kcal, p: food.p, c: food.c, f: food.f,
        slot: slot,
        qty: qty
      });
    }
    emit();
  }
  function setQty(isoDate, entryUid, qty) {
    const list = state.plan[isoDate];
    if (!list) return;
    const idx = list.findIndex((e) => e.uid === entryUid);
    if (idx < 0) return;
    if (qty <= 0) list.splice(idx, 1);
    else list[idx].qty = qty;
    if (list.length === 0) delete state.plan[isoDate];
    emit();
  }
  function removeEntry(isoDate, entryUid) {
    setQty(isoDate, entryUid, 0);
  }

  /** Totales nutricionales de un día */
  function dayTotals(isoDate) {
    return entriesFor(isoDate).reduce((acc, e) => {
      acc.kcal += e.kcal * e.qty;
      acc.p += e.p * e.qty;
      acc.c += e.c * e.qty;
      acc.f += e.f * e.qty;
      acc.items += 1;
      return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0, items: 0 });
  }

  /** Totales de una lista de fechas ISO */
  function totalsForDates(isoDates) {
    return isoDates.reduce((acc, iso) => {
      const d = dayTotals(iso);
      acc.kcal += d.kcal; acc.p += d.p; acc.c += d.c; acc.f += d.f; acc.items += d.items;
      if (d.items > 0) acc.daysLogged += 1;
      return acc;
    }, { kcal: 0, p: 0, c: 0, f: 0, items: 0, daysLogged: 0 });
  }

  /* ---------- utilidades de datos ---------- */
  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }
  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || typeof parsed.profile !== 'object') {
      throw new Error('El archivo no tiene el formato de CalorTrack.');
    }
    state = normalize(parsed);
    emit();
  }
  function resetAll() {
    const theme = getTheme();
    state = defaultState();
    state.settings.theme = theme;
    emit();
  }

  return {
    subscribe, emit,
    getProfile, setProfile,
    getTheme, setTheme,
    allFoods, findFood, addCustomFood, removeCustomFood,
    entriesFor, addEntry, setQty, removeEntry, dayTotals, totalsForDates,
    exportJSON, importJSON, resetAll
  };
})();
