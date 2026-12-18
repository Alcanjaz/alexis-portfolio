// `pubDate` is midnight UTC: format in UTC so time zones west of it don't show the previous day.

export const longDate = (date: Date) =>
	date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// The slice keeps three letters, so every month reads the same width.
export const shortDate = (date: Date) =>
	`${date.getUTCDate()} ${date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).slice(0, 3)} ${date.getUTCFullYear()}`;

export const isoDay = (date: Date) => date.toISOString().slice(0, 10);
