import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');

describe('documentation', () => {
  it('the Python package ships the same maths specification as the main docs', () => {
    expect(read('python/behavior-engine/docs/MATH_SPEC.md')).toBe(read('docs/MATH_SPEC.md'));
  });

  it('the Python package carries the same licence and notice as the repository', () => {
    expect(read('python/behavior-engine/LICENSE')).toBe(read('LICENSE'));
    expect(read('python/behavior-engine/NOTICE')).toBe(read('NOTICE'));
  });
});
