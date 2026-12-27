import { Head, Html, Main, NextScript } from 'next/document'

const themeScript = `(function(){
  var saved;
  try {saved=localStorage.getItem('darkMode')} catch(e){}
  if(saved==='true'||(saved==null&&matchMedia('(prefers-color-scheme: dark)').matches)){
    document.body.classList.add('dark-mode')
  }
})()`

export default function Document() {
  return (
    <Html lang='en'>
      <Head>
        <link rel='icon' type='image/svg+xml' href='/mark.svg' />
        <link rel='apple-touch-icon' href='/favicon-192x192.png' />
        <link rel='manifest' href='/manifest.json' />
      </Head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
