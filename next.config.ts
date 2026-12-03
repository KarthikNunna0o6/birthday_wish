import type { NextConfig } from 'next';
const config: NextConfig = {
  turbopack: {root: process.cwd()},
  devIndicators: false,
  agentRules: false,
  experimental: {agentUpgrade:false},
  outputFileTracingIncludes: { '/api/media/*': ['./private/media/**/*'],
    '/\\[\\[\\.\\.\\.chapter\\]\\]': ['./private/media/**/*'], },
  async headers() {
    return [{source: '/:path*', headers: [
      {key:'X-Robots-Tag', value:'noindex, nofollow, noarchive'},
      {key:'Referrer-Policy', value:'no-referrer'},
      {key:'X-Content-Type-Options', value:'nosniff'},
    ]}];
  },
};
export default config;