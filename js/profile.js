/* ============================================================
   Vista: perfil y gasto calórico
   ============================================================ */
window.ProfileView = (function () {
  'use strict';
  const $ = Utils.$;
  const $$ = Utils.$$;

  let els = {};

  function init() {
    els = {
      name: $('#pf-name'),
      age: $('#pf-age'),
      sex: $('#pf-sex'),
      weight: $('#pf-weight'),
      height: $('#pf-height'),
      activity: $('#pf-activity'),
      goal: $('#pf-goal'),
      activityDesc: $('#activity-desc'),
      tdee: $('#res-tdee'),
      bmr: $('#res-bmr'),
      factor: $('#res-factor'),
      bmi: $('#res-bmi'),
      bmiBadge: $('#bmi-badge'),
      target: $('#res-target'),
      goalDesc: $('#goal-desc'),
      macroTargets: $('#macro-targets'),
      profileError: $('#profile-error'),
      todayMini: $('#today-mini'),
      exportBtn: $('#btn-export'),
      importFile: $('#import-file'),
      resetBtn: $('#btn-reset')
    };

    // Poblar selects
    els.activity.innerHTML = Calculator.ACTIVITY
      .map((a) => `<option value="${a.id}">${a.label} · ×${a.factor}</option>`).join('');
    els.goal.innerHTML = Calculator.GOALS
      .map((g) => `<option value="${g.id}">${g.label}</option>`).join('');

    // Listeners de formulario (guardado automático)
    const onSave = () => readFormAndSave();
    els.name.addEventListener('input', onSave);
    els.age.addEventListener('input', onSave);
    els.sex.addEventListener('change', onSave);
    els.weight.addEventListener('input', onSave);
    els.height.addEventListener('input', onSave);
    els.activity.addEventListener('change', onSave);
    els.goal.addEventListener('change', onSave);
    $$('input[name="formula"]').forEach((r) => r.addEventListener('change', onSave));

    els.exportBtn.addEventListener('click', onExport);
    els.importFile.addEventListener('change', onImport);
    els.resetBtn.addEventListener('click', onReset);

    fillForm(Store.getProfile());
    render();
  }

  function readNumber(input, min, max) {
    const raw = String(input.value || '').trim();
    if (raw === '') return null;
    const n = Number(raw);
    if (!isFinite(n) || n < min || n > max) return null;
    return n;
  }

  function readFormAndSave() {
    const numerics = [
      { input: els.age, min: 14, max: 90, value: readNumber(els.age, 14, 90) },
      { input: els.weight, min: 30, max: 250, value: readNumber(els.weight, 30, 250) },
      { input: els.height, min: 120, max: 230, value: readNumber(els.height, 120, 230) }
    ];
    const anyInvalid = numerics.some((n) => n.value === null);

    numerics.forEach((n) => {
      const empty = String(n.input.value || '').trim() === '';
      const invalid = !empty && n.value === null;
      n.input.classList.toggle('input-error', invalid);
      n.input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    });
    els.profileError.classList.toggle('hidden', !anyInvalid);
    if (anyInvalid) return;

    Store.setProfile({
      name: els.name.value.trim(),
      age: numerics[0].value,
      sex: els.sex.value,
      weightKg: numerics[1].value,
      heightCm: numerics[2].value,
      activity: els.activity.value,
      goal: els.goal.value,
      formula: ($$('input[name="formula"]').find((r) => r.checked) || {}).value || 'mifflin'
    });
  }

  function fillForm(p) {
    els.name.value = p.name || '';
    els.age.value = p.age;
    els.sex.value = p.sex;
    els.weight.value = p.weightKg;
    els.height.value = p.heightCm;
    els.activity.value = p.activity;
    els.goal.value = p.goal;
    $$('input[name="formula"]').forEach((r) => { r.checked = r.value === p.formula; });
  }

  function render() {
    const p = Store.getProfile();
    const tdee = Calculator.tdee(p);
    const bmr = Calculator.bmr(p);
    const target = Calculator.targetCalories(p);
    const bmi = Calculator.bmi(p);
    const info = Calculator.bmiInfo(bmi);
    const act = Calculator.activityById(p.activity);
    const goal = Calculator.goalById(p.goal);

    els.activityDesc.textContent = act.desc;
    els.tdee.textContent = Utils.fmt(tdee);
    els.bmr.textContent = Utils.fmt(bmr);
    els.factor.textContent = '×' + act.factor;
    els.bmi.textContent = bmi ? Utils.fmt(bmi, 1) : '—';
    els.bmiBadge.innerHTML = bmi
      ? `<span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 ${info.color}">
           <i class="w-2 h-2 rounded-full bg-current"></i>${info.label}
         </span>`
      : '';
    els.target.textContent = Utils.fmt(target);
    els.goalDesc.textContent = goal.label + ' · ' + goal.hint;

    const m = Calculator.macroTargets(p);
    const sum = m.protein.kcal + m.carbs.kcal + m.fat.kcal || 1;
    els.macroTargets.innerHTML =
      Charts.macroBar('Proteínas', m.protein.g, m.protein.kcal, (m.protein.kcal / sum) * 100, 'bg-violet-500') +
      Charts.macroBar('Carbohidratos', m.carbs.g, m.carbs.kcal, (m.carbs.kcal / sum) * 100, 'bg-sky-500') +
      Charts.macroBar('Grasas', m.fat.g, m.fat.kcal, (m.fat.kcal / sum) * 100, 'bg-amber-500');

    // Mini resumen de hoy
    const iso = Utils.toISODate(new Date());
    const totals = Store.dayTotals(iso);
    const diff = totals.kcal - target;
    const over = diff > 0;
    els.todayMini.innerHTML = `
      <p class="text-2xl font-extrabold tracking-tight">${Utils.fmt(totals.kcal)} <span class="text-sm font-semibold text-slate-500 dark:text-slate-400">/ ${Utils.fmt(target)} kcal</span></p>
      <div class="mt-3">${Charts.progressBar(target ? totals.kcal / target : 0, over ? 'bg-rose-500' : 'bg-emerald-500',
        'Consumido hoy', (totals.kcal > 0 ? (over ? '+' : '') + Utils.fmt(diff) + ' kcal' : 'sin registros'))}</div>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-2.5">${totals.items} alimento(s) registrado(s) hoy.</p>`;
  }

  function onExport() {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mibalance-datos-' + Utils.toISODate(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    App.toast('Datos exportados');
  }

  function onImport(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        Store.importJSON(reader.result);
        fillForm(Store.getProfile());
        App.toast('Datos importados correctamente');
      } catch (e) {
        alert('No se pudo importar el archivo: ' + e.message);
      }
      ev.target.value = '';
    };
    reader.readAsText(file);
  }

  function onReset() {
    if (!confirm('¿Seguro que quieres borrar TODO (perfil, plan semanal y alimentos personalizados)?')) return;
    Store.resetAll();
    fillForm(Store.getProfile());
    App.toast('Datos borrados');
  }

  return { init, render };
})();
