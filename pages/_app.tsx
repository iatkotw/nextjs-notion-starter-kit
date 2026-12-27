// global styles shared across the entire site
import * as React from 'react'
import type { AppProps } from 'next/app'
import { useRouter } from 'next/router'

import * as Fathom from 'fathom-client'
import '@fontsource-variable/inter'
import '@fontsource-variable/newsreader/standard.css'
import 'katex/dist/katex.min.css'
import 'react-notion-x/src/styles.css'
import 'styles/global.css'
import 'styles/notion.css'
import 'styles/prism-theme.css'
import 'styles/reader.css'
import 'styles/site.css'

import { fathomConfig, fathomId, posthogConfig, posthogId } from '@/lib/config'

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter()

  React.useEffect(() => {
    let posthog: typeof import('posthog-js').default
    let active = true
    function onRouteChangeComplete() {
      if (fathomId) {
        Fathom.trackPageview()
      }

      posthog?.capture('$pageview')
    }

    if (fathomId) {
      Fathom.load(fathomId, fathomConfig)
    }

    if (posthogId) {
      void import('posthog-js').then(({ default: analytics }) => {
        if (!active) return
        posthog = analytics
        posthog.init(posthogId, posthogConfig)
      })
    }

    router.events.on('routeChangeComplete', onRouteChangeComplete)

    return () => {
      active = false
      router.events.off('routeChangeComplete', onRouteChangeComplete)
    }
  }, [router.events])

  return <Component {...pageProps} />
}
