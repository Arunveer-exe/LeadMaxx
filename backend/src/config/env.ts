import path from 'path';
import dotenv from 'dotenv';
import { z } from 'zod';

// Load root .env first, then allow backend/.env to override if present
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().optional().default(''),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().default('dev-insecure-secret-change-me'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  DEFAULT_CURRENCY: z.literal('INR').default('INR'),
  USD_TO_INR_RATE: z.coerce.number().positive().default(85),
  LLM_PROVIDER: z.string().default('gemini'),
  LLM_API_KEY: z.string().optional().default(''),
  LLM_MODEL: z.string().default('gemini-2.5-flash'),
  CRM_PROVIDER: z.enum(['MOCK_CRM', 'HUBSPOT', 'SALESFORCE']).default('MOCK_CRM'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
