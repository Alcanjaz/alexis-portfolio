import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const ASTRO = join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs');

// Runs from inside `root`: `--root` trips over symlinked temp paths (macOS /tmp).
function astroBuild(root: string, outDir: string) {
	execFileSync(process.execPath, [ASTRO, 'build', '--outDir', outDir], { cwd: root, stdio: 'pipe' });
}

const tempDir = (prefix: string, parent = realpathSync(tmpdir())) => {
	mkdirSync(parent, { recursive: true });
	return mkdtempSync(join(parent, prefix));
};

// Copies live inside the project, not the system temp folder: Astro only resolves its compiled
// `.astro` files (e.g. ClientRouter) from node_modules when they share a folder with the copy's root.
const COPY_PARENT = join(ROOT, 'node_modules', '.cache', 'site-copies');

const pageIn = (outDir: string, path: string) => readFileSync(join(outDir, path, 'index.html'), 'utf8');

export function buildPage(path: string): string {
	const outDir = tempDir('site-build-');
	try {
		astroBuild(ROOT, outDir);
		return pageIn(outDir, path);
	} finally {
		rmSync(outDir, { recursive: true, force: true });
	}
}

export function buildPageWithoutPublishedPosts(path: string, draft: string): string {
	const root = tempDir('site-copy-', COPY_PARENT);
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
	// Skip Astro's and Vite's caches: a shared node_modules/.astro would clobber builds of the real site.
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
