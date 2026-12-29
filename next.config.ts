import type { NextConfig } from 'next';
import { noindexHeaders } from './src/lib/site';

const config: NextConfig = {
  reactStrictMode: true,
  // keeps the preview out of search results; switched off in src/lib/site.ts at launch
  headers: async () => noindexHeaders(),
};
export default config;
