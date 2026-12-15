import { z } from 'zod';
export const winSchema = z.object({
  id: z.uuid(),
  pseudo: z.string().trim().min(1).max(20),
  game: z.string().trim().min(1).max(60),
  stake: z.number().int().min(1).max(100000000),
  profit: z.number().int().min(1).max(100000000),
});
