/* ============================================================
   Gráficas y barras de progreso (DOM puro, sin dependencias)
   ============================================================ */
window.Charts = (function () {
  'use strict';

  const esc = Utils.esc;

  /**
   * Gráfica de barras verticales.
   * data: [{ label, sublabel, value, goal, over }]
   * opts: { goalLabel, unit }
   */
  function barChart(data, opts) {
    opts = opts || {};
    const unit = opts.unit || 'kcal';
    const max = Math.max.apply(null, data.map((d) => Math.max(d.value || 0, d.goal || 0)).concat([1]));
    const top = max * 1.12;

    const cols = data.map((d) => {
      const h = Math.max(0, ((d.value || 0) / top) * 100);
      const goalH = d.goal ? ((d.goal / top) * 100) : null;
      const over = d.over ? ' over' : '';
      const goalLine = goalH == null ? '' :
        `<div class="bar-goal" style="bottom:${goalH.toFixed(2)}%"></div>`;
      const valLabel = (d.value || 0) > 0
        ? `<span class="bar-value">${Utils.fmt(d.value)}</span>` : '';
      return `
        <div class="bar-col h-full" title="${esc(d.label)}: ${Utils.fmt(d.value)} ${unit}${d.goal ? ' · objetivo ' + Utils.fmt(d.goal) : ''}">
          ${goalLine}
          <div class="bar-fill${over}" style="height:${h.toFixed(2)}%">${valLabel}</div>
        </div>`;
    }).join('');

    const legend = opts.goalLabel
      ? `<div class="flex items-center gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400">
           <span class="flex items-center gap-1.5"><i class="inline-block w-3 h-3 rounded-sm bg-brand-600"></i> Consumido</span>
           <span class="flex items-center gap-1.5"><i class="inline-block w-4 border-t-2 border-dashed border-amber-500"></i> ${esc(opts.goalLabel)}</span>
         </div>`
      : '';

    return `
      <div class="flex items-end gap-1.5 sm:gap-2" style="height:190px">
        ${cols}
      </div>
      <div class="flex gap-1.5 sm:gap-2 mt-2">
        ${data.map((d) => `
          <div class="flex-1 min-w-0 text-center">
            <p class="text-[11px] font-bold text-slate-600 dark:text-slate-300 truncate">${esc(d.label)}</p>
            ${d.sublabel ? `<p class="text-[10px] text-slate-500 dark:text-slate-400 truncate">${esc(d.sublabel)}</p>` : ''}
          </div>`).join('')}
      </div>
      ${legend}`;
  }

  /**
   * Barra de progreso con etiqueta.
   * pct: 0..1+  color: clase tailwind para el relleno
   */
  function progressBar(pct, colorClass, labelLeft, labelRight) {
    const w = Utils.clamp(pct * 100, 0, 100);
    return `
      <div class="flex justify-between text-xs font-semibold mb-1.5">
        <span class="text-slate-600 dark:text-slate-300">${esc(labelLeft || '')}</span>
        <span class="text-slate-500 dark:text-slate-400">${esc(labelRight || '')}</span>
      </div>
      <div class="mini-bar"><i class="${colorClass || 'bg-brand-600'}" style="width:${w.toFixed(1)}%"></i></div>`;
  }

  /** Barra horizontal de una macro */
  function macroBar(name, grams, kcal, pct, colorClass) {
    return `
      <div>
        <div class="flex justify-between text-xs mb-1">
          <span class="font-semibold">${esc(name)}</span>
          <span class="text-slate-500 dark:text-slate-400">${Utils.fmt(grams)} g · ${Utils.fmt(kcal)} kcal · ${Utils.fmt(pct)} %</span>
        </div>
        <div class="mini-bar"><i class="${colorClass}" style="width:${Utils.clamp(pct, 0, 100).toFixed(1)}%"></i></div>
      </div>`;
  }

  return { barChart, progressBar, macroBar };
})();
