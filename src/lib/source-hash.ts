import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type TranslationStatus = 'in-sync' | 'outdated';

/** Hash of an English source file, independent of line endings. */
export function computeSourceHash(content: string): string {
  const normalized = content.replace(/\r\n?/g, '\n');
  return createHash('sha256').update(normalized, 'utf8').digest('hex').slice(0, 16);
}

/** Reads a content file (absolute, or relative to the working directory) and hashes it. */
export async function computeFileSourceHash(filePath: string): Promise<string> {
  return computeSourceHash(await readFile(path.resolve(filePath), 'utf-8'));
}

/** A translation without a recorded hash counts as outdated: its revision is unknown. */
export function getTranslationStatus(
  recordedHash: string | undefined,
  currentHash: string
): TranslationStatus {
  return recordedHash === currentHash ? 'in-sync' : 'outdated';
}
