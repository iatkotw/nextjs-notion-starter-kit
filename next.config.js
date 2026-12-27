/** @type {import('next').NextConfig} */
const config = {
  staticPageGenerationTimeout: 180,
  // Render locale pairs in the same worker to share the public Notion snapshot.
  experimental: {
    staticGenerationMinPagesPerWorker: 256,
    staticGenerationMaxConcurrency: 4
  },
  i18n: {
    locales: ['en', 'zh'],
    defaultLocale: 'en',
    localeDetection: false
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/preview/:rest*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Referrer-Policy', value: 'no-referrer' }
        ]
      }
    ]
  },
  async redirects() {
    return [
      { source: '/feed.xml', destination: '/feed', permanent: true },
      { source: '/yonghai-gong', destination: '/', permanent: true }
    ]
  }
}

if (process.env.ANALYZE === 'true') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  module.exports = require('@next/bundle-analyzer')({ enabled: true })(config)
} else {
  module.exports = config
}
