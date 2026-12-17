import { toString } from 'mdast-util-to-string';
import getReadingTime from 'reading-time';

export function remarkReadingTime() {
	return (tree, file) => {
		const textOnPage = toString(tree);
		const readingTime = getReadingTime(textOnPage);
		file.data.astro.frontmatter.readingTimeMinutes = Math.max(1, Math.round(readingTime.minutes));
	};
}
