/* ============================================================
   Utilidades: DOM, fechas, formato
   ============================================================ */
window.Utils = (function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  const uid = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const WEEKDAYS_LONG = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  /** Date -> 'YYYY-MM-DD' en zona horaria local */
  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  /** 'YYYY-MM-DD' -> Date (medianoche local) */
  function parseISO(iso) {
    const parts = String(iso).split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0, 0);
  }

  /** Lunes de la semana a la que pertenece la fecha */
  function startOfWeek(d) {
    const day = (d.getDay() + 6) % 7; // 0 = lunes
    return addDays(d, -day);
  }

  function isSameDay(a, b) {
    return toISODate(a) === toISODate(b);
  }

  function daysInMonth(year, monthIdx) {
    return new Date(year, monthIdx + 1, 0).getDate();
  }

  function fmt(n, dec) {
    dec = dec == null ? 0 : dec;
    const v = Number(n);
    if (!isFinite(v)) return '0';
    return v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function debounce(fn, ms) {
    let t;
    return function () {
      const args = arguments;
      const ctx = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(ctx, args), ms);
    };
  }

  /** Días (Date) de lunes a domingo de la semana que contiene `d` */
  function weekDays(d) {
    const start = startOfWeek(d);
    const out = [];
    for (let i = 0; i < 7; i++) out.push(addDays(start, i));
    return out;
  }

  return {
    $, $$, uid, esc, fmt, clamp, debounce,
    WEEKDAYS, WEEKDAYS_LONG, MONTHS,
    toISODate, parseISO, addDays, startOfWeek, isSameDay, daysInMonth, weekDays
  };
})();
