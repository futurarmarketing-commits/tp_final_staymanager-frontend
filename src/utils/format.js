// Las fechas llegan de la API como medianoche UTC (por ejemplo 2026-12-05T00:00:00.000Z).
// Se muestran en UTC para que en Argentina no aparezcan como el día anterior.
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('es-AR', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function toInputDate(isoDate) {
  return isoDate.slice(0, 10);
}

export function todayInputDate() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

export function countNights(checkIn, checkOut) {
  const milliseconds = new Date(checkOut) - new Date(checkIn);
  return Math.round(milliseconds / (1000 * 60 * 60 * 24));
}

const priceFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  return priceFormatter.format(value);
}
