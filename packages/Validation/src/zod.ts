import { z } from "zod";

export const CreateUserSchema = z.object({
  email: z.string().email("Invalid email format"),
  username: z.string().min(3, "Username must be at least 3 characters").max(20, "Username must be less than 20 characters"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100, "Password must be less than 100 characters"),
  name: z.string().min(1, "Name is required").max(50, "Name must be less than 50 characters").optional(),
});


export const LoginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});



export const CreateWalletSchema = z.object({
  chain: z.string().min(1, "Chain is required").max(20, "Chain name too long"),
  address: z.string().min(1, "Address is required").max(100, "Address too long"),
});



export const CreatePaymentSchema = z.object({
  walletId: z.number().optional(),
  chain: z.string().min(1, "Chain is required").max(20, "Chain name too long"),
  amount: z.number().positive("Amount must be positive"),
  currency: z.string().min(1, "Currency is required").max(10, "Currency code too long"),
  toAddress: z.string().min(1, "Recipient address is required").max(255, "Address too long"),
  externalId: z.string().max(100, "External ID too long").optional(),
});

export const TransactionSchema = z.object({
  paymentId: z.number().int().positive().optional(),  // optional in model
  txHash: z.string().min(1),                         // required & unique
  chain: z.string().min(1),
  direction: z.string().min(1),
  amount: z.number().positive(),
  status: z.string().min(1).optional(),              // defaults to "pending"
  confirmedAt: z.string().optional()                 // DateTime
});




