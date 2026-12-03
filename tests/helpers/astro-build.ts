import { execFile } from 'node:child_process';
import { cp, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface IsolatedBuildResult {
  outDir: string;
  stdout: string;
  stderr: string;
}

// Mirrors astro.config.mjs (plus cache dirs); keep the two in step.
const ISOLATED_ASTRO_CONFIG = `import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import rehypeBaseLinks from './src/lib/rehype-base-links.mjs';

const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  output: 'static',
  // GitHub Pages project sites live under /<repo>/; local builds and tests use /.
  site: process.env.SITE_URL,
  base,
  outDir: process.env.ASTRO_OUT_DIR ?? './dist',
  cacheDir: './.astro-cache',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    rehypePlugins: [[rehypeBaseLinks, { base }]],
  },
  integrations: [mdx(), react()],
  vite: {
    cacheDir: './.vite',
    plugins: [tailwindcss()],
  },
});
`;

/**
 * Vitest exports Vite's reserved variables (BASE_URL, MODE, DEV, PROD, SSR) into
 * process.env; a child Astro build would inherit them and ignore its own base.
 */
function childEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  for (const name of ['BASE_URL', 'MODE', 'DEV', 'PROD', 'SSR']) {
    delete env[name];
  }
  return env;
}

async function createIsolatedProjectRoot(repoRoot: string): Promise<string> {
  const tempRoot = await mkdtemp(path.join(tmpdir(), 'course-astro-build-'));

  await Promise.all([
    cp(path.join(repoRoot, 'src'), path.join(tempRoot, 'src'), {
      recursive: true,
      filter: (sourcePath) => path.relative(path.join(repoRoot, 'src'), sourcePath) !== 'content',
    }),
    writeFile(path.join(tempRoot, 'astro.config.mjs'), ISOLATED_ASTRO_CONFIG, 'utf-8'),
    cp(path.join(repoRoot, 'tsconfig.json'), path.join(tempRoot, 'tsconfig.json')),
    cp(path.join(repoRoot, 'package.json'), path.join(tempRoot, 'package.json')),
    symlink(path.join(repoRoot, 'node_modules'), path.join(tempRoot, 'node_modules'), 'dir'),
  ]);

  return tempRoot;
}

export async function withIsolatedAstroBuild<T>(
  contentDir: string,
  fn: (result: IsolatedBuildResult) => Promise<T>
): Promise<T> {
  const repoRoot = process.cwd();
  const tempRoot = await createIsolatedProjectRoot(repoRoot);
  const astroBin = path.join(repoRoot, 'node_modules', '.bin', 'astro');

  try {
    const { stdout, stderr } = await execFileAsync(astroBin, ['build', '--root', tempRoot], {
      cwd: tempRoot,
      env: {
        ...childEnv(),
        COURSE_CONTENT_DIR: path.resolve(repoRoot, contentDir),
      },
    });

    return await fn({
      outDir: path.join(tempRoot, 'dist'),
      stdout,
      stderr,
    });
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}

export async function runIsolatedAstroBuildExpectingFailure(contentDir: string): Promise<{
  code?: number;
  stdout: string;
  stderr: string;
}> {
  const repoRoot = process.cwd();
  const tempRoot = await createIsolatedProjectRoot(repoRoot);
  const astroBin = path.join(repoRoot, 'node_modules', '.bin', 'astro');

  try {
    await execFileAsync(astroBin, ['build', '--root', tempRoot], {
      cwd: tempRoot,
      env: {
        ...childEnv(),
        COURSE_CONTENT_DIR: path.resolve(repoRoot, contentDir),
      },
    });
    throw new Error('Expected astro build to fail, yet it succeeded with exit code 0.');
  } catch (err) {
    const execErr = err as Error & { code?: number; stdout?: string; stderr?: string };
    if (execErr.message.startsWith('Expected astro build to fail')) {
      throw execErr;
    }
    return {
      code: execErr.code,
      stdout: execErr.stdout ?? '',
      stderr: execErr.stderr ?? '',
    };
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}
