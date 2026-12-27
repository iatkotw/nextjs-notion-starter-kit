/** @type {import('next').NextConfig} */
const config = {
  staticPageGenerationTimeout: 180,
  poweredByHeader: false,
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
