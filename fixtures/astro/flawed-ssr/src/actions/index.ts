import { defineAction } from 'astro:actions';
import { deleteCart } from '../lib/carts';
export const server = {
  clearCart: defineAction({
    handler: async (input: { cartId: string }) => {
      await deleteCart(input.cartId);
      return { ok: true };
    },
  }),
};
