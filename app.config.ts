/// <reference types="node" />
import fs from 'fs';
import path from 'path';
import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const hasGoogleServices = fs.existsSync(
    path.resolve(__dirname, 'google-services.json')
  );

  return {
    ...config,
    name: config.name ?? 'AGÔN',
    slug: config.slug ?? 'agon-gym-app',
    android: {
      ...config.android,
      ...(hasGoogleServices ? { googleServicesFile: './google-services.json' } : {}),
    },
    extra: {
      ...config.extra,
      githubRepo: 'SeuTupan/agon-gym-app',
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
    },
  };
};
