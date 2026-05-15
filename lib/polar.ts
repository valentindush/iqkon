import { Polar } from '@polar-sh/sdk';

export const polar = new Polar({
  accessToken: process.env.POLAR_ACCESS_TOKEN!,
  server: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox',
});

export const CREDIT_PACKS = {
  starter: {
    id: 'starter',
    polarProductId: process.env.POLAR_PRODUCT_STARTER!,
    credits: 10,
    priceUsd: 9,
    label: 'Starter',
    description: '10 generations',
    popular: false,
  },
  builder: {
    id: 'builder',
    polarProductId: process.env.POLAR_PRODUCT_BUILDER!,
    credits: 30,
    priceUsd: 19,
    label: 'Builder',
    description: '30 generations',
    popular: true,
  },
  pro: {
    id: 'pro',
    polarProductId: process.env.POLAR_PRODUCT_PRO!,
    credits: 100,
    priceUsd: 49,
    label: 'Pro',
    description: '100 generations',
    popular: false,
  },
  studio: {
    id: 'studio',
    polarProductId: process.env.POLAR_PRODUCT_STUDIO!,
    credits: 250,
    priceUsd: 99,
    label: 'Studio',
    description: '250 generations',
    popular: false,
  },
} as const;

export type CreditPackId = keyof typeof CREDIT_PACKS;
