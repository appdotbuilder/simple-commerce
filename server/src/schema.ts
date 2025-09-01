import { z } from 'zod';

// Enums for payment methods and statuses
export const paymentMethodEnum = z.enum([
  'bitcoin',
  'ethereum',
  'usdt',
  'qris',
  'ewallet',
  'bank_transfer'
]);

export const paymentStatusEnum = z.enum([
  'pending',
  'confirmed',
  'failed',
  'expired'
]);

export const userRoleEnum = z.enum(['admin', 'customer']);

export const orderStatusEnum = z.enum([
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
]);

// User schema
export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  password_hash: z.string(),
  role: userRoleEnum,
  full_name: z.string(),
  created_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

// Product schema
export const productSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number(),
  stock_quantity: z.number().int(),
  image_url: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Product = z.infer<typeof productSchema>;

// Order schema
export const orderSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  total_amount: z.number(),
  status: orderStatusEnum,
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Order = z.infer<typeof orderSchema>;

// Order item schema
export const orderItemSchema = z.object({
  id: z.number(),
  order_id: z.number(),
  product_id: z.number(),
  quantity: z.number().int(),
  price_at_time: z.number(),
  created_at: z.coerce.date()
});

export type OrderItem = z.infer<typeof orderItemSchema>;

// Payment schema
export const paymentSchema = z.object({
  id: z.number(),
  order_id: z.number(),
  payment_method: paymentMethodEnum,
  status: paymentStatusEnum,
  amount: z.number(),
  transaction_id: z.string().nullable(),
  payment_address: z.string().nullable(), // For crypto payments
  qr_code_data: z.string().nullable(), // For QRIS payments
  expires_at: z.coerce.date().nullable(),
  confirmed_at: z.coerce.date().nullable(),
  created_at: z.coerce.date()
});

export type Payment = z.infer<typeof paymentSchema>;

// Input schemas for creating/updating users
export const createUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: userRoleEnum,
  full_name: z.string().min(1)
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export type LoginInput = z.infer<typeof loginInputSchema>;

// Input schemas for products
export const createProductInputSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable(),
  price: z.number().positive(),
  stock_quantity: z.number().int().nonnegative(),
  image_url: z.string().nullable()
});

export type CreateProductInput = z.infer<typeof createProductInputSchema>;

export const updateProductInputSchema = z.object({
  id: z.number(),
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  price: z.number().positive().optional(),
  stock_quantity: z.number().int().nonnegative().optional(),
  image_url: z.string().nullable().optional(),
  is_active: z.boolean().optional()
});

export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;

// Input schemas for orders
export const createOrderInputSchema = z.object({
  items: z.array(z.object({
    product_id: z.number(),
    quantity: z.number().int().positive()
  })).min(1)
});

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;

export const updateOrderStatusInputSchema = z.object({
  order_id: z.number(),
  status: orderStatusEnum
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusInputSchema>;

// Input schemas for payments
export const initiatePaymentInputSchema = z.object({
  order_id: z.number(),
  payment_method: paymentMethodEnum
});

export type InitiatePaymentInput = z.infer<typeof initiatePaymentInputSchema>;

export const confirmPaymentInputSchema = z.object({
  payment_id: z.number(),
  transaction_id: z.string()
});

export type ConfirmPaymentInput = z.infer<typeof confirmPaymentInputSchema>;

// Response schemas
export const authResponseSchema = z.object({
  user: userSchema.omit({ password_hash: true }),
  token: z.string()
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

export const orderWithItemsSchema = orderSchema.extend({
  items: z.array(orderItemSchema.extend({
    product: productSchema
  })),
  payment: paymentSchema.nullable()
});

export type OrderWithItems = z.infer<typeof orderWithItemsSchema>;