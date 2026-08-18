/**
 * Fecha "YYYY-MM-DD" en hora LOCAL de un objeto Date.
 *
 * IMPORTANTE: nunca uses `date.toISOString().slice(0, 10)` para esto — toISOString()
 * convierte a UTC primero, así que en zonas horarias detrás de UTC (como México,
 * UTC-6) el resultado se adelanta un día durante la tarde/noche. Esta función usa los
 * getters locales de Date (getFullYear/getMonth/getDate) para evitar ese corrimiento.
 */
export function fechaLocalDesdeDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Fecha "YYYY-MM-DD" de HOY en hora local (ver nota de fechaLocalDesdeDate). */
export function hoyLocalISO(): string {
  return fechaLocalDesdeDate(new Date());
}
