import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import {
  createUserInputSchema,
  loginInputSchema,
  createProductInputSchema,
  updateProductInputSchema,
  createOrderInputSchema,
  updateOrderStatusInputSchema,
  initiatePaymentInputSchema,
  confirmPaymentInputSchema
} from './schema';

// Import handlers
import { registerUser, loginUser, getCurrentUser } from './handlers/auth';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getAdminProducts
} from './handlers/products';
import {
  createOrder,
  getOrderById,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder
} from './handlers/orders';
import {
  initiatePayment,
  confirmPayment,
  getPaymentStatus,
  processWebhook
} from './handlers/payments';
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  deactivateUser,
  getSystemStats
} from './handlers/admin';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Authentication routes
  auth: router({
    register: publicProcedure
      .input(createUserInputSchema)
      .mutation(({ input }) => registerUser(input)),
    
    login: publicProcedure
      .input(loginInputSchema)
      .mutation(({ input }) => loginUser(input)),
    
    me: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => getCurrentUser(input.userId)),
  }),

  // Product management routes
  products: router({
    // Public routes
    list: publicProcedure
      .query(() => getProducts()),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getProductById(input.id)),
    
    // Admin routes
    create: publicProcedure
      .input(createProductInputSchema)
      .mutation(({ input }) => createProduct(input)),
    
    update: publicProcedure
      .input(updateProductInputSchema)
      .mutation(({ input }) => updateProduct(input)),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => deleteProduct(input.id)),
    
    adminList: publicProcedure
      .query(() => getAdminProducts()),
  }),

  // Order management routes
  orders: router({
    // Customer routes
    create: publicProcedure
      .input(createOrderInputSchema.extend({ userId: z.number() }))
      .mutation(({ input }) => createOrder(input, input.userId)),
    
    getById: publicProcedure
      .input(z.object({ orderId: z.number(), userId: z.number().optional() }))
      .query(({ input }) => getOrderById(input.orderId, input.userId)),
    
    getUserOrders: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => getUserOrders(input.userId)),
    
    cancel: publicProcedure
      .input(z.object({ orderId: z.number(), userId: z.number() }))
      .mutation(({ input }) => cancelOrder(input.orderId, input.userId)),
    
    // Admin routes
    adminList: publicProcedure
      .query(() => getAllOrders()),
    
    updateStatus: publicProcedure
      .input(updateOrderStatusInputSchema)
      .mutation(({ input }) => updateOrderStatus(input)),
  }),

  // Payment routes
  payments: router({
    initiate: publicProcedure
      .input(initiatePaymentInputSchema)
      .mutation(({ input }) => initiatePayment(input)),
    
    confirm: publicProcedure
      .input(confirmPaymentInputSchema)
      .mutation(({ input }) => confirmPayment(input)),
    
    getStatus: publicProcedure
      .input(z.object({ paymentId: z.number() }))
      .query(({ input }) => getPaymentStatus(input.paymentId)),
    
    webhook: publicProcedure
      .input(z.object({
        paymentMethod: z.string(),
        payload: z.any()
      }))
      .mutation(({ input }) => processWebhook(input.paymentMethod, input.payload)),
  }),

  // Admin routes
  admin: router({
    users: router({
      list: publicProcedure
        .query(() => getAllUsers()),
      
      getById: publicProcedure
        .input(z.object({ userId: z.number() }))
        .query(({ input }) => getUserById(input.userId)),
      
      updateRole: publicProcedure
        .input(z.object({ 
          userId: z.number(), 
          role: z.enum(['admin', 'customer']) 
        }))
        .mutation(({ input }) => updateUserRole(input.userId, input.role)),
      
      deactivate: publicProcedure
        .input(z.object({ userId: z.number() }))
        .mutation(({ input }) => deactivateUser(input.userId)),
    }),
    
    stats: publicProcedure
      .query(() => getSystemStats()),
  }),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`🚀 E-commerce TRPC server listening at port: ${port}`);
  console.log('📦 Features: Products, Orders, Crypto & Indonesian Payments');
  console.log('👥 Roles: Admin & Customer');
}

start();