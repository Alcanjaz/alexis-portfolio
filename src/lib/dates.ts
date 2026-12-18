// `pubDate` is midnight UTC: format in UTC so time zones west of it don't show the previous day.

export const longDate = (date: Date) =>
	date.toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// es-AR abbreviates September as "sept."; the slice keeps three letters and drops the dot.
export const shortDate = (date: Date) =>
	`${date.getUTCDate()} ${date.toLocaleDateString('es-AR', { month: 'short', timeZone: 'UTC' }).slice(0, 3)} ${date.getUTCFullYear()}`;

export const isoDay = (date: Date) => date.toISOString().slice(0, 10);
