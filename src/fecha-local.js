// Fecha del calendario LOCAL en formato AAAA-MM-DD, para <input type="date"> (valor y máximo).
// toISOString() da la fecha en UTC: en México (UTC−6), después de las 18:00 ya sería «mañana».
export function hoyLocal(d = new Date()) {
  const dos = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
