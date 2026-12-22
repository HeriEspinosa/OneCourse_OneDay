import { describe, expect, it } from 'vitest';
import { parseStoredToggle } from './use-persistent-toggle';

describe('parseStoredToggle', () => {
  it('respeta los valores guardados «1» y «0»', () => {
    expect(parseStoredToggle('1', false)).toBe(true);
    expect(parseStoredToggle('0', true)).toBe(false);
  });

  it('usa el valor predeterminado si no hay nada guardado o el valor es desconocido', () => {
    expect(parseStoredToggle(null, true)).toBe(true);
    expect(parseStoredToggle(null, false)).toBe(false);
    expect(parseStoredToggle('yes', false)).toBe(false);
  });
});
