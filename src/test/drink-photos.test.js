import { describe, it, expect } from 'vitest';
import { getDrinkPhoto } from '../data/drink-photos';
describe('accurate drink packaging', () => {
  it('uses the licensed 355 mL Pepsi can only for the matching size', () => {
    expect(getDrinkPhoto('pepsi', '355 mL Can')?.size).toBe('355 mL Can');
    expect(getDrinkPhoto('pepsi', '500 mL Bottle')).toBeNull();
    expect(getDrinkPhoto('pepsi', '2 L Bottle')).toBeNull();
  });
  it('does not substitute an unverified brand photo', () => {
    expect(getDrinkPhoto('bottled-water', '500 mL Bottle')).toBeNull();
    expect(getDrinkPhoto('coca-cola-original', '355 mL Can')).toBeNull();
  });
});