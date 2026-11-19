import { describe, it, expect } from 'vitest';
import { OPENING_DURATION_MS } from '../lib/opening-rules';

describe('opening duration', () => {
  it('keeps the launch animation within the requested 2–3 seconds', () => {
    expect(OPENING_DURATION_MS).toBeGreaterThanOrEqual(2000);
    expect(OPENING_DURATION_MS).toBeLessThanOrEqual(3000);
  });
});