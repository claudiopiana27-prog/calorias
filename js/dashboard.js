/* ============================================================
   Vista: panel de métricas (día / semana / mes)
   ============================================================ */
window.DashboardView = (function () {
  'use strict';
  const $ = Utils.$;
  let els = {};

  let dayCursor = new Date();
  let weekCursor = new Date();
  let monthCursor = new Date();
  let activeTab = 'day';

  function init() {
    els = {
      tabs: $('#dash-tabs'),
      dashDay: $('#dash-day'),
      dashWeek: $('#dash-week'),
      dashMonth: $('#dash-month'),
      dayPanel: $('#day-panel'),
      weekPanel: $('#week-panel'),
      monthPanel: $('#month-panel'),
      dayPicker: $('#day-picker'),
      dayPrev: $('#day-prev'),
      dayNext: $('#day-next'),
      dayToday: $('#day-today'),
      weekLabel: $('#dweek-label'),
      weekPrev: $('#dweek-prev'),
      weekNext: $('#dweek-next'),
      weekToday: $('#dweek-today'),
      monthLabel: $('#month-label'),
      monthPrev: $('#month-prev'),
      monthNext: $('#month-next')
    };

    els.tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view]');
      if (btn) setTab(btn.dataset.view);
    });

    els.dayPrev.addEventListener('click', () => { dayCursor = Utils.addDays(dayCursor, -1); els.dayPicker.value = Utils.toISODate(dayCursor); renderDay(); });
    els.dayNext.addEventListener('click', () => { dayCursor = Utils.addDays(dayCursor, 1); els.dayPicker.value = Utils.toISODate(dayCursor); renderDay(); });
    els.dayToday.addEventListener('click', () => { dayCursor = new Date(); els.dayPicker.value = Utils.toISODate(dayCursor); renderDay(); });
    els.dayPicker.addEventListener('change', () => {
      if (els.dayPicker.value) { dayCursor = Utils.parseISO(els.dayPicker.value); renderDay(); }
    });

    els.weekPrev.addEventListener('click', () => { weekCursor = Utils.addDays(weekCursor, -7); renderWeek(); });
    els.weekNext.addEventListener('click', () => { weekCursor = Utils.addDays(weekCursor, 7); renderWeek(); });
    els.weekToday.addEventListener('click', () => { weekCursor = new Date(); renderWeek(); });

    els.monthPrev.addEventListener('click', () => { monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1); renderMonth(); });
    els.monthNext.addEventListener('click', () => { monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1); renderMonth(); });

    els.dayPicker.value = Utils.toISODate(dayCursor);
    setTab('day');
  }

  function setTab(tab) {
    activeTab = tab;
    Utils.$$('.dash-tab', els.tabs).forEach((b) => b.classList.toggle('active', b.dataset.view === tab));
    els.dashDay.classList.toggle('hidden', tab !== 'day');
    els.dashWeek.classList.toggle('hidden', tab !== 'week');
    els.dashMonth.classList.toggle('hidden', tab !== 'month');
    render();
  }

  function render() {
    if (activeTab === 'day') renderDay();
    else if (activeTab === 'week') renderWeek();
    else renderMonth();
  }

  /* ---------------------- tarjetas ---------------------- */
  function statCard(label, value, sub, color) {
    return `
      <div class="card p-4">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">${label}</p>
        <p class="text-2xl font-extrabold tracking-tight mt-1 ${color || ''}">${value}</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">${sub || ''}</p>
      </div>`;
  }

  function balanceBadge(balance) {
    if (balance > 0) {
      return `<span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                <i class="w-2 h-2 rounded-full bg-current"></i>Excedente de ${Utils.fmt(balance)} kcal</span>`;
    }
    return `<span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <i class="w-2 h-2 rounded-full bg-current"></i>Déficit de ${Utils.fmt(Math.abs(balance))} kcal</span>`;
  }

  /* ---------------------- DÍA ---------------------- */
  function renderDay() {
    const iso = Utils.toISODate(dayCursor);
    const date = Utils.parseISO(iso);
    const p = Store.getProfile();
    const totals = Store.dayTotals(iso);
    const target = Calculator.targetCalories(p);
    const tdee = Calculator.tdee(p);
    const diffTarget = totals.kcal - target;
    const diffTdee = totals.kcal - tdee;
    const pct = target ? totals.kcal / target : 0;

    const kcalP = totals.p * 4;
    const kcalC = totals.c * 4;
    const kcalF = totals.f * 9;
    const sumMacro = kcalP + kcalC + kcalF || 1;
    const mt = Calculator.macroTargets(p);

    // % de cada objetivo de macro ya consumido (para las barras del día).
    const targetPct = (consumed, targetG) => (targetG > 0 ? Utils.clamp((consumed / targetG) * 100, 0, 100) : 0);

    const entries = Store.entriesFor(iso);
    const mealRows = window.MEAL_SLOTS.map((slot) => {
      const items = entries.filter((e) => (e.slot || 'desayuno') === slot.id);
      const kcal = items.reduce((s, e) => s + e.kcal * e.qty, 0);
      const names = items.length ? items.map((e) => Utils.esc(e.name) + ' ×' + e.qty).join(', ') : 'Sin registros';
      return `
        <div class="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
          <div class="min-w-0">
            <p class="text-sm font-bold">${Utils.esc(slot.label)}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400 truncate">${names}</p>
          </div>
          <p class="text-sm font-bold whitespace-nowrap ${kcal ? '' : 'text-slate-500 dark:text-slate-400'}">${Utils.fmt(kcal)} kcal</p>
        </div>`;
    }).join('');

    els.dayPanel.innerHTML = `
      <div class="card p-5 mb-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="font-extrabold text-lg">${Utils.WEEKDAYS_LONG[(date.getDay() + 6) % 7]}, ${date.getDate()} de ${Utils.MONTHS[date.getMonth()].toLowerCase()}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">${totals.items} alimento(s) registrado(s)</p>
          </div>
          ${totals.items ? balanceBadge(diffTdee) : '<span class="text-xs text-slate-500 dark:text-slate-400">Sin registros este día</span>'}
        </div>
        <div class="mt-4">
          ${Charts.progressBar(pct, diffTarget > 0 ? 'bg-rose-500' : 'bg-brand-600',
      'Consumido', Utils.fmt(totals.kcal) + ' / ' + Utils.fmt(target) + ' kcal (objetivo)')}
        </div>
        <div class="flex flex-wrap gap-x-6 gap-y-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Gasto total (TDEE): <b class="text-slate-700 dark:text-slate-200">${Utils.fmt(tdee)} kcal</b></span>
          <span>Objetivo: <b class="text-slate-700 dark:text-slate-200">${Utils.fmt(target)} kcal</b></span>
          <span>Diferencia con objetivo: <b class="${diffTarget > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}">${diffTarget > 0 ? '+' : ''}${Utils.fmt(diffTarget)} kcal</b></span>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <div class="card p-5 lg:col-span-2">
          <p class="font-bold mb-2">Reparto de macronutrientes</p>
          <div class="space-y-3.5">
            ${Charts.macroBar('Proteínas', totals.p, kcalP, (kcalP / sumMacro) * 100, 'bg-violet-500')}
            ${Charts.macroBar('Carbohidratos', totals.c, kcalC, (kcalC / sumMacro) * 100, 'bg-sky-500')}
            ${Charts.macroBar('Grasas', totals.f, kcalF, (kcalF / sumMacro) * 100, 'bg-amber-500')}
          </div>
          <div class="divider"></div>
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">Objetivo de macros</p>
          <div class="space-y-3.5">
            ${Charts.macroBar('Proteínas', mt.protein.g, mt.protein.kcal, targetPct(totals.p, mt.protein.g), 'bg-violet-300')}
            ${Charts.macroBar('Carbohidratos', mt.carbs.g, mt.carbs.kcal, targetPct(totals.c, mt.carbs.g), 'bg-sky-300')}
            ${Charts.macroBar('Grasas', mt.fat.g, mt.fat.kcal, targetPct(totals.f, mt.fat.g), 'bg-amber-300')}
          </div>
        </div>

        <div class="card p-5">
          <p class="font-bold mb-1">Detalle por momento del día</p>
          <div>${mealRows}</div>
        </div>
      </div>`;
  }

  /* ---------------------- SEMANA ---------------------- */
  function renderWeek() {
    const days = Utils.weekDays(weekCursor);
    const isoDates = days.map(Utils.toISODate);
    const p = Store.getProfile();
    const target = Calculator.targetCalories(p);
    const tdee = Calculator.tdee(p);
    const totals = Store.totalsForDates(isoDates);
    // Solo cuentan los días transcurridos: no se "gasta" lo que todavía no ha pasado.
    const elapsed = isoDates.filter((iso) => Utils.parseISO(iso) <= new Date()).length;
    const spent = tdee * elapsed;
    const balance = totals.kcal - spent;
    const avg = totals.daysLogged ? totals.kcal / totals.daysLogged : 0;
    const project = avg * 7;

    const start = days[0], end = days[6];
    els.weekLabel.textContent = `${start.getDate()} ${Utils.MONTHS[start.getMonth()].slice(0, 3)} – ${end.getDate()} ${Utils.MONTHS[end.getMonth()].slice(0, 3)} ${end.getFullYear()}`;

    const chartData = days.map((d, i) => {
      const t = Store.dayTotals(isoDates[i]);
      return {
        label: Utils.WEEKDAYS[i],
        sublabel: String(d.getDate()),
        value: t.kcal,
        goal: tdee,
        over: t.kcal > Calculator.tdee(p)
      };
    });

    const rows = days.map((d, i) => {
      const t = Store.dayTotals(isoDates[i]);
      const bal = t.kcal - tdee;
      return `
        <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0">
          <td class="py-2 font-semibold">${Utils.WEEKDAYS_LONG[i]}</td>
          <td class="py-2 text-right">${Utils.fmt(t.kcal)}</td>
          <td class="py-2 text-right text-slate-500 dark:text-slate-400">${Utils.fmt(tdee)}</td>
          <td class="py-2 text-right font-bold ${bal <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}">${bal <= 0 ? '−' : '+'}${Utils.fmt(Math.abs(bal))}</td>
        </tr>`;
    }).join('');

    els.weekPanel.innerHTML = `
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        ${statCard('Consumido', Utils.fmt(totals.kcal) + ' kcal', Utils.fmt(totals.daysLogged) + ' día(s) con registro', 'text-brand-600 dark:text-brand-400')}
        ${statCard('Gastado (TDEE)', Utils.fmt(spent) + ' kcal', elapsed ? 'TDEE ' + Utils.fmt(tdee) + ' × ' + elapsed + ' día(s) transcurrido(s)' : 'sin días transcurridos', 'text-emerald-700 dark:text-emerald-400')}
        ${statCard('Balance semanal', (balance === 0 ? '0' : (balance < 0 ? '−' : '+') + Utils.fmt(Math.abs(balance))) + ' kcal', balance < 0 ? 'déficit acumulado' : balance > 0 ? 'excedente acumulado' : 'equilibrio', balance <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400')}
        ${statCard('Media diaria', Utils.fmt(avg) + ' kcal', 'proyección semanal ' + Utils.fmt(project) + ' kcal', '')}
      </div>

      <div class="card p-5 mb-4">
        <p class="font-bold mb-1">Consumido vs. gasto por día</p>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">La línea discontinua marca tu gasto calórico diario (TDEE).</p>
        ${Charts.barChart(chartData, { goalLabel: 'Gasto (TDEE)' })}
      </div>

      <div class="card p-5">
        <p class="font-bold mb-3">Detalle diario</p>
        <table class="w-full text-sm">
          <thead>
            <tr class="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <th class="text-left py-2 font-bold">Día</th>
              <th class="text-right py-2 font-bold">Consumido</th>
              <th class="text-right py-2 font-bold">Gastado</th>
              <th class="text-right py-2 font-bold">Balance</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">${rows}</tbody>
        </table>
      </div>`;
  }

  /* ---------------------- MES ---------------------- */
  function renderMonth() {
    const year = monthCursor.getFullYear();
    const monthIdx = monthCursor.getMonth();
    const nDays = Utils.daysInMonth(year, monthIdx);
    const p = Store.getProfile();
    const tdee = Calculator.tdee(p);

    const allDates = [];
    for (let d = 1; d <= nDays; d++) allDates.push(Utils.toISODate(new Date(year, monthIdx, d)));

    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === monthIdx;
    // Solo cuentan los días que ya pasaron: en meses futuros no hay gasto ni balance.
    const elapsedDates = allDates.filter((iso) => Utils.parseISO(iso) <= today);

    const totals = Store.totalsForDates(allDates);
    const elapsedTotals = Store.totalsForDates(elapsedDates);
    const spentElapsed = tdee * elapsedDates.length;
    const balance = elapsedTotals.kcal - spentElapsed;
    const avg = elapsedTotals.daysLogged ? elapsedTotals.kcal / elapsedTotals.daysLogged : 0;
    const projection = isCurrentMonth ? avg * nDays : totals.kcal;

    els.monthLabel.textContent = `${Utils.MONTHS[monthIdx]} ${year}`;

    // Chart: agrupado por semanas dentro del mes
    const weeks = [];
    let week = [];
    for (let d = 1; d <= nDays; d++) {
      const date = new Date(year, monthIdx, d);
      const isMonday = ((date.getDay() + 6) % 7) === 0;
      if (isMonday && week.length) { weeks.push(week); week = []; }
      week.push({ d: d, iso: Utils.toISODate(date) });
    }
    if (week.length) weeks.push(week);

    const chartData = weeks.map((w, i) => {
      const kcal = w.reduce((s, x) => s + Store.dayTotals(x.iso).kcal, 0);
      return {
        label: 'Sem ' + (i + 1),
        sublabel: w[0].d + '–' + w[w.length - 1].d,
        value: kcal,
        goal: tdee * w.length,
        over: false
      };
    });

    // Barras horizontales por semana
    const weekRows = weeks.map((w, i) => {
      const recalcs = w.map((x) => Store.dayTotals(x.iso).kcal);
      const kcal = recalcs.reduce((a, b) => a + b, 0);
      const goal = tdee * w.length;
      const pct = goal ? kcal / goal : 0;
      const diff = kcal - goal;
      return `
        <div class="mb-4 last:mb-0">
          ${Charts.progressBar(pct, diff > 0 ? 'bg-rose-500' : 'bg-brand-600',
        'Semana ' + (i + 1) + ' (' + w[0].d + '–' + w[w.length - 1].d + ')',
        Utils.fmt(kcal) + ' / ' + Utils.fmt(goal) + ' kcal')}
        </div>`;
    }).join('');

    els.monthPanel.innerHTML = `
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        ${statCard('Consumido (mes)', Utils.fmt(totals.kcal) + ' kcal', Utils.fmt(totals.daysLogged) + ' día(s) con registro', 'text-brand-600 dark:text-brand-400')}
        ${statCard('Gastado (transcurrido)', Utils.fmt(spentElapsed) + ' kcal', elapsedDates.length ? 'TDEE × ' + elapsedDates.length + ' día(s)' : 'sin días transcurridos', 'text-emerald-700 dark:text-emerald-400')}
        ${statCard('Balance ' + (isCurrentMonth ? 'parcial' : 'final'), (balance === 0 ? '0' : (balance < 0 ? '−' : '+') + Utils.fmt(Math.abs(balance))) + ' kcal', elapsedDates.length ? 'sobre ' + elapsedDates.length + ' días transcurridos' : 'sin días transcurridos', balance <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400')}
        ${statCard('Proyección', Utils.fmt(projection) + ' kcal', isCurrentMonth ? 'estimada a fin de mes' : 'total registrado', '')}
      </div>

      <div class="card p-5 mb-4">
        <p class="font-bold mb-1">Ingesta agregada por semana</p>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">La línea discontinua marca el gasto del periodo.</p>
        ${Charts.barChart(chartData, { goalLabel: 'Gasto del periodo' })}
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="card p-5">
          <p class="font-bold mb-4">Cumplimiento por semana</p>
          ${weekRows}
        </div>
        <div class="card p-5">
          <p class="font-bold mb-3">Resumen del mes</p>
          <div class="space-y-3 text-sm">
            <div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Días con registro</span><b>${totals.daysLogged} / ${nDays}</b></div>
            <div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Media diaria (días registrados)</span><b>${Utils.fmt(avg)} kcal</b></div>
            <div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Media diaria (mes completo)</span><b>${Utils.fmt(totals.kcal / nDays)} kcal</b></div>
            <div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Proteínas totales</span><b>${Utils.fmt(totals.p)} g</b></div>
            <div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Carbohidratos totales</span><b>${Utils.fmt(totals.c)} g</b></div>
            <div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Grasas totales</span><b>${Utils.fmt(totals.f)} g</b></div>
            <div class="divider"></div>
            <p class="text-xs text-slate-500 dark:text-slate-400">La proyección usa tu media diaria de los días con registro y la multiplica por los ${nDays} días del mes.</p>
          </div>
        </div>
      </div>`;
  }

  return { init, render, setTab };
})();
