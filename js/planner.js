/* ============================================================
   Vista: planificador semanal (Lunes → Domingo, por momentos)
   ============================================================ */
window.PlannerView = (function () {
  'use strict';
  const $ = Utils.$;

  let weekAnchor = new Date();     // cualquier fecha dentro de la semana visible
  let els = {};

  function init() {
    els = {
      grid: $('#week-grid'),
      summary: $('#week-summary'),
      prev: $('#week-prev'),
      next: $('#week-next'),
      today: $('#week-today')
    };
    els.prev.addEventListener('click', () => { weekAnchor = Utils.addDays(weekAnchor, -7); render(); });
    els.next.addEventListener('click', () => { weekAnchor = Utils.addDays(weekAnchor, 7); render(); });
    els.today.addEventListener('click', () => { weekAnchor = new Date(); render(); });
    render();
  }

  function mealSlotList(entries, slotId) {
    return entries.filter((e) => (e.slot || 'desayuno') === slotId);
  }

  function entryRow(iso, entry) {
    return `
      <li class="flex items-center gap-2 py-1.5 food-row rounded-lg px-1.5 -mx-1.5">
        <div class="min-w-0 flex-1">
          <p class="text-[13px] font-semibold leading-tight truncate" title="${Utils.esc(entry.name)}">${Utils.esc(entry.name)}</p>
          <p class="text-[10px] text-slate-500 dark:text-slate-400 truncate">${Utils.esc(entry.portion || '')}</p>
        </div>
        <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">${Utils.fmt(entry.kcal * entry.qty)}</span>
        <div class="flex items-center gap-0.5 shrink-0">
          <button class="icon-btn" data-act="dec" data-date="${iso}" data-uid="${entry.uid}" title="Quitar una">−</button>
          <span class="qty-badge">${entry.qty}</span>
          <button class="icon-btn" data-act="inc" data-date="${iso}" data-uid="${entry.uid}" title="Añadir una">+</button>
          <button class="icon-btn danger" data-act="del" data-date="${iso}" data-uid="${entry.uid}" title="Eliminar">✕</button>
        </div>
      </li>`;
  }

  function mealBlock(iso, slot, entries) {
    const items = mealSlotList(entries, slot.id);
    const kcal = items.reduce((s, e) => s + e.kcal * e.qty, 0);
    const list = items.length
      ? `<ul class="mt-1 divide-y divide-slate-100 dark:divide-slate-800/70">${items.map((e) => entryRow(iso, e)).join('')}</ul>`
      : `<p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 italic">Sin registros</p>`;
    return `
      <div class="mt-2">
        <div class="flex items-center justify-between gap-1">
          <button class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-brand-600 transition"
                  data-act="add" data-date="${iso}" data-slot="${slot.id}">${Utils.esc(slot.label)}</button>
          <span class="text-[11px] font-bold ${kcal ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'}">${kcal ? Utils.fmt(kcal) : '0'}</span>
        </div>
        ${list}
      </div>`;
  }

  function dayCard(iso, date) {
    const entries = Store.entriesFor(iso);
    const totals = Store.dayTotals(iso);
    const p = Store.getProfile();
    const target = Calculator.targetCalories(p);
    const tdee = Calculator.tdee(p);
    const balance = totals.kcal - tdee;               // + excedente, - déficit
    const isToday = Utils.isSameDay(date, new Date());
    const hasData = totals.items > 0;
    const pct = target ? totals.kcal / target : 0;

    const headerColor = !hasData ? 'text-slate-500 dark:text-slate-400'
      : balance <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400';
    const balanceText = !hasData ? '—'
      : (balance <= 0 ? '−' : '+') + Utils.fmt(Math.abs(balance)) + ' kcal';

    return `
      <article class="card day-card p-3.5 flex flex-col ${isToday ? 'today' : ''}">
        <div class="flex items-baseline justify-between gap-2">
          <div>
            <p class="font-extrabold text-sm">${Utils.WEEKDAYS_LONG[(date.getDay() + 6) % 7]}</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">${date.getDate()} ${Utils.MONTHS[date.getMonth()]}${isToday ? ' · hoy' : ''}</p>
          </div>
          <div class="text-right">
            <p class="font-extrabold text-sm ${headerColor}">${Utils.fmt(totals.kcal)} <span class="text-[10px] font-semibold text-slate-500 dark:text-slate-400">kcal</span></p>
            <p class="text-[10px] font-bold ${headerColor}">${balanceText}</p>
          </div>
        </div>

        <div class="mt-2.5">
          ${Charts.progressBar(pct, balance > 0 ? 'bg-rose-400' : 'bg-brand-600', Utils.fmt(pct * 100) + ' % del objetivo', Utils.fmt(target) + ' kcal')}
        </div>

        ${window.MEAL_SLOTS.map((slot) => mealBlock(iso, slot, entries)).join('')}

        <button class="btn-ghost w-full mt-3 text-xs" data-act="add" data-date="${iso}" data-slot="desayuno">+ Añadir alimento</button>
      </article>`;
  }

  function renderSummary(isoDates) {
    const p = Store.getProfile();
    const tdee = Calculator.tdee(p);
    const target = Calculator.targetCalories(p);
    const totals = Store.totalsForDates(isoDates);
    const daysElapsed = isoDates.filter((iso) => Utils.parseISO(iso) <= new Date()).length;
    const spent = tdee * daysElapsed;
    const balance = totals.kcal - spent;
    const avg = totals.daysLogged ? totals.kcal / totals.daysLogged : 0;

    const card = (label, value, sub, color) => `
      <div class="card p-3.5">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">${label}</p>
        <p class="text-2xl font-extrabold tracking-tight mt-0.5 ${color || ''}">${value}</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${sub}</p>
      </div>`;

    els.summary.innerHTML =
      card('Consumido', Utils.fmt(totals.kcal) + ' kcal', Utils.fmt(totals.daysLogged) + ' día(s) con registro', 'text-brand-600 dark:text-brand-400') +
      card('Gastado (TDEE)', Utils.fmt(spent) + ' kcal', 'TDEE ' + Utils.fmt(tdee) + ' × ' + daysElapsed + ' día(s) transcurrido(s)', 'text-emerald-700 dark:text-emerald-400') +
      card('Balance', (balance === 0 ? '0' : (balance < 0 ? '−' : '+') + Utils.fmt(Math.abs(balance))) + ' kcal',
        daysElapsed === 0 ? 'sin días transcurridos' : balance < 0 ? 'déficit' : balance > 0 ? 'excedente' : 'equilibrio', balance <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400') +
      card('Media diaria', Utils.fmt(avg) + ' kcal', 'objetivo ' + Utils.fmt(target) + ' kcal', '');
  }

  function render() {
    const days = Utils.weekDays(weekAnchor);
    const isoDates = days.map(Utils.toISODate);
    els.grid.innerHTML = days.map((d, i) => dayCard(isoDates[i], d)).join('');
    renderSummary(isoDates);
  }

  return { init, render };
})();
