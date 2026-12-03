// Prints the sourceHash to record in a translation's frontmatter.
// Usage: node scripts/source-hash.ts src/content/lessons/en/<slug>.mdx
import { computeFileSourceHash } from '../src/lib/source-hash.ts';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/source-hash.ts <path-to-english-lesson.mdx>');
  process.exit(1);
}

console.log(await computeFileSourceHash(file));
