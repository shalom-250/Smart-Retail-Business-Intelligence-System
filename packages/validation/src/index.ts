import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const createBranchSchema = z.object({
  name: z.string().min(2).max(120),
  code: z.string().min(2).max(20),
  location: z.string().min(2).max(200),
  phone: z.string().optional(),
});

export const createProductSchema = z.object({
  sku: z.string().min(2).max(64),
  barcode: z.string().min(3).max(64).optional(),
  name: z.string().min(2).max(200),
  costPriceRwf: z.number().nonnegative(),
  sellingPriceRwf: z.number().positive(),
  reorderLevel: z.number().int().nonnegative().default(10),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
