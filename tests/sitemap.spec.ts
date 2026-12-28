import { expect, test, type APIRequestContext } from '@playwright/test';
import { BLOG_ENABLED } from '../src/site.config';
import { postPath, PUBLISHED_POSTS } from './site';

const locations = (xml: string) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url));

// The URLs point at the live site; ask this server for the same paths.
async function read(request: APIRequestContext, path: string) {
	const response = await request.get(path);
	expect(response.status(), path).toBe(200);
	return response.text();
}

test('robots.txt allows everything and leads to a sitemap of the public pages', async ({ request }) => {
	const robots = await read(request, '/robots.txt');
	expect(robots).toMatch(/^User-agent: \*\nAllow: \/$/m);
	expect(robots).not.toContain('Disallow');
	const index = new URL(robots.match(/^Sitemap: (.+)$/m)![1]);
	expect(index.href).toBe('https://alexisch.dev/sitemap-index.xml');

	const paths: string[] = [];
	for (const sitemap of locations(await read(request, index.pathname))) {
		for (const url of locations(await read(request, sitemap.pathname))) {
			expect(url.origin).toBe(index.origin);
			paths.push(url.pathname.replace(/(.)\/$/, '$1'));
		}
	}

	const blog = BLOG_ENABLED ? ['/blog', ...PUBLISHED_POSTS.map(({ slug }) => postPath(slug))] : [];
	expect(paths.sort()).toEqual(['/', ...blog].sort());
});
