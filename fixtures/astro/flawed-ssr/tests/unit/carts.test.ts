import { it, expect } from 'vitest';
import { deleteCart } from '../../src/lib/carts';
it.only('returns the id', async () => { expect(await deleteCart('a')).toBe('a'); });
