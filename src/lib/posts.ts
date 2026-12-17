import { getCollection, render, type CollectionEntry } from 'astro:content';

export interface PostSummary {
	post: CollectionEntry<'blog'>;
	readingTimeMinutes: number;
}

export async function getPublishedPosts(): Promise<PostSummary[]> {
	const posts = await getCollection('blog', ({ data }) => !data.draft);
	posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

	return Promise.all(
		posts.map(async (post) => {
			const { remarkPluginFrontmatter } = await render(post);
			return {
				post,
				readingTimeMinutes: remarkPluginFrontmatter.readingTimeMinutes as number
			};
		})
	);
}
