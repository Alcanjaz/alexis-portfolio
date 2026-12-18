/**
 * Extra builds of the site, for checks the one preview build can't answer (is the output the same
 * on a second build? what does home look like with no posts?). A build takes a couple of seconds.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const ASTRO = join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs');

/** Builds the project in `root`. Runs from inside it: `--root` trips over symlinked temp paths (macOS /tmp). */
function astroBuild(root: string, outDir: string) {
	execFileSync(process.execPath, [ASTRO, 'build', '--outDir', outDir], { cwd: root, stdio: 'pipe' });
}

const tempDir = (prefix: string) => mkdtempSync(join(realpathSync(tmpdir()), prefix));

/** The HTML of one page (`/` → index.html) from a folder of built output. */
const pageIn = (outDir: string, path: string) => readFileSync(join(outDir, path, 'index.html'), 'utf8');

/** A fresh build of the site as it is, in a temp folder that is removed afterwards. Returns one page's HTML. */
export function buildPage(path: string): string {
	const outDir = tempDir('site-build-');
	try {
		astroBuild(ROOT, outDir);
		return pageIn(outDir, path);
	} finally {
		rmSync(outDir, { recursive: true, force: true });
	}
}

/**
 * A build of a temp copy of the site whose blog keeps only the given draft — no published posts.
 * The copy is removed afterwards. Returns one page's HTML.
 */
export function buildPageWithoutPublishedPosts(path: string, draft: string): string {
	const root = tempDir('site-copy-');
	try {
		return buildCopy(root, path, draft);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
}

function buildCopy(root: string, path: string, draft: string): string {
	for (const entry of ['src', 'public', 'astro.config.mjs', 'tsconfig.json', 'package.json']) {
		cpSync(join(ROOT, entry), join(root, entry), { recursive: true });
	}
	// Link the dependencies one by one, but not Astro's and Vite's caches: the content cache in
	// node_modules/.astro would otherwise be shared with (and clobber) builds of the real site.
	mkdirSync(join(root, 'node_modules'));
	for (const dep of readdirSync(join(ROOT, 'node_modules'))) {
		if (dep === '.astro' || dep === '.vite') continue;
		symlinkSync(join(ROOT, 'node_modules', dep), join(root, 'node_modules', dep));
	}

	const blog = join(root, 'src', 'content', 'blog');
	rmSync(blog, { recursive: true });
	cpSync(join(ROOT, 'src', 'content', 'blog', `${draft}.mdx`), join(blog, `${draft}.mdx`));

	const outDir = join(root, 'dist');
	astroBuild(root, outDir);
	return pageIn(outDir, path);
}
