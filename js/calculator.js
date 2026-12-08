/* ============================================================
   Cálculos biométricos: TMB, TDEE, IMC, objetivo y macros
   ============================================================ */
window.Calculator = (function () {
  'use strict';

  const ACTIVITY = [
    { id: 'sedentario', label: 'Sedentario', factor: 1.2, desc: 'Poco o ningún ejercicio. Trabajo sentado.' },
    { id: 'ligero', label: 'Ligero', factor: 1.375, desc: 'Ejercicio ligero 1–3 días por semana.' },
    { id: 'moderado', label: 'Moderado', factor: 1.55, desc: 'Ejercicio moderado 3–5 días por semana.' },
    { id: 'activo', label: 'Activo', factor: 1.725, desc: 'Ejercicio intenso 6–7 días por semana.' },
    { id: 'muy_activo', label: 'Muy activo', factor: 1.9, desc: 'Ejercicio muy intenso o trabajo físico exigente.' }
  ];

  const GOALS = [
    { id: 'perder', label: 'Perder grasa', factor: 0.85, hint: 'Déficit del 15 % sobre tu mantenimiento.' },
    { id: 'mantener', label: 'Mantener el peso', factor: 1.0, hint: 'Igualdad entre ingesta y gasto.' },
    { id: 'ganar', label: 'Ganar músculo', factor: 1.10, hint: 'Superávit del 10 % sobre tu mantenimiento.' }
  ];

  function activityById(id) {
    return ACTIVITY.find((a) => a.id === id) || ACTIVITY[0];
  }
  function goalById(id) {
    return GOALS.find((g) => g.id === id) || GOALS[1];
  }

  /** Tasa Metabólica Basal (kcal/día) */
  function bmr(p) {
    const w = Number(p.weightKg) || 0;
    const h = Number(p.heightCm) || 0;
    const age = Number(p.age) || 0;
    if (p.formula === 'harris') {
      return p.sex === 'female'
        ? 447.593 + 9.247 * w + 3.098 * h - 4.330 * age
        : 88.362 + 13.397 * w + 4.799 * h - 5.677 * age;
    }
    return p.sex === 'female'
      ? 10 * w + 6.25 * h - 5 * age - 161
      : 10 * w + 6.25 * h - 5 * age + 5;
  }

  /** Gasto Calórico Total Diario (kcal/día) */
  function tdee(p) {
    return bmr(p) * activityById(p.activity).factor;
  }

  /** Calorías objetivo de ingesta diaria */
  function targetCalories(p) {
    return tdee(p) * goalById(p.goal).factor;
  }

  function bmi(p) {
    const h = (Number(p.heightCm) || 0) / 100;
    const w = Number(p.weightKg) || 0;
    if (!h || !w) return 0;
    return w / (h * h);
  }

  function bmiInfo(value) {
    if (!value) return { label: '—', color: 'text-slate-500 dark:text-slate-400' };
    if (value < 18.5) return { label: 'Bajo peso', color: 'text-sky-700 dark:text-sky-400' };
    if (value < 25) return { label: 'Peso normal', color: 'text-emerald-700 dark:text-emerald-400' };
    if (value < 30) return { label: 'Sobrepeso', color: 'text-amber-700 dark:text-amber-400' };
    return { label: 'Obesidad', color: 'text-rose-700 dark:text-rose-400' };
  }

  /** Reparto de macros sugerido: proteína 1.8 g/kg, grasas 25 % kcal, resto HC */
  function macroTargets(p) {
    const kcal = targetCalories(p);
    const w = Number(p.weightKg) || 0;
    const proteinG = Math.round(1.8 * w);
    const proteinKcal = proteinG * 4;
    const fatG = Math.round((kcal * 0.25) / 9);
    const fatKcal = fatG * 9;
    const carbG = Math.max(0, Math.round((kcal - proteinKcal - fatKcal) / 4));
    return {
      kcal: Math.round(kcal),
      protein: { g: proteinG, kcal: proteinKcal },
      carbs: { g: carbG, kcal: carbG * 4 },
      fat: { g: fatG, kcal: fatKcal }
    };
  }

  return {
    ACTIVITY, GOALS, activityById, goalById,
    bmr, tdee, targetCalories, bmi, bmiInfo, macroTargets
  };
})();
