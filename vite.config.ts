import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve, relative, dirname } from 'node:path'

const SITE = 'https://kambara-michiru.github.io/mypage/'
const PAGES = [
  'index.html', 'about/index.html', 'about/more/index.html',
  'work/index.html', 'work/kaira/index.html', 'work/island/index.html', 'work/ai-apps/index.html', 'work/ml/index.html',
  'research/index.html', 'media/index.html', 'writing/index.html', '404.html',
]
const MENU = [
  ['about', '自己紹介', 'About'],
  ['work', '作ったもの', 'Work'],
  ['research', '研究', 'Research'],
  ['media', 'メディア', 'Media'],
  ['writing', '執筆', 'Writing'],
] as const
// 下の段。「#」はそのページの中の見出し、ほかは別のページ
const SUB: Record<string, string[][]> = {
  about: [['#elements', '私を構成する要素', 'What makes me'], ['#strengths', '強み', 'Strengths'], ['#past', 'これまで', 'So far'], ['more/', 'もっと知る', 'More about me']],
  work: [['kaira/', 'KaiRAプロジェクト', 'KaiRA projects'], ['island/', '島アプリ', 'Island app'], ['ai-apps/', 'AI組み込みアプリ', 'AI-powered apps'], ['ml/', '機械学習で遊ぶ', 'Playing with ML']],
  research: [['#thesis', '卒業研究', 'Bachelor’s thesis'], ['#path', '学修・研究の歩み', 'Academic path'], ['#vision', 'これから', 'What’s next']],
  media: [['#lfda', 'LFDA', 'LFDA'], ['#web', 'Webサイト', 'Website'], ['#zine', 'ZINE', 'ZINE'], ['#skill', 'Agent Skill', 'Agent Skill'], ['#how', '運営のしかた', 'How we work']],
  writing: [['#zine', '3D ZINE', '3D ZINE'], ['#essays', 'エッセイ一覧', 'Essays']],
}

// 最初の描画の前に、言語と「動きを止める」を反映する。中身を変えるとCSPの許可（ハッシュ）も自動で変わる
const BOOT = `(function(d){var l='ja';try{var s=localStorage.getItem('mk-lang');l=s==='ja'||s==='en'?s:/^en/i.test(navigator.language||'')?'en':'ja';if(localStorage.getItem('mk-still')==='1')d.classList.add('still')}catch(e){}d.lang=l;d.classList.add('js')})(document.documentElement)`

const ext = 'target="_blank" rel="noopener"'

// 共通の head・ヘッダー・フッターを入れ、[[日本語||English]] を展開する
function layout(): Plugin {
  let build = false
  return {
    name: 'layout',
    configResolved(c) { build = c.command === 'build' },
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        const file = relative(__dirname, filename)
        const is404 = file === '404.html'
        // 404はどの深さのURLでも開くので、リンクの起点を決め打ちにする
        const root = is404 ? '' : './' + '../'.repeat(file.split('/').length - 1)
        const path = file.replace(/index\.html$/, '')

        const head = (_: string, title: string, desc: string, flags = '') => {
          const [ja, en] = title.split('||').map((s) => s.trim())
          const full = (s: string, l: string) => (path === '' ? s : `${s}｜${l === 'ja' ? '神原みちる' : 'Michiru Kambara'}`)
          const csp = [
            "default-src 'self'",
            `script-src 'self' 'wasm-unsafe-eval' 'sha256-${createHash('sha256').update(BOOT).digest('base64')}'`,
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "connect-src 'self' blob: data:",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'none'",
          ].join('; ')
          return `<meta charset="UTF-8" />
  ${build ? `<meta http-equiv="Content-Security-Policy" content="${csp}" />` : ''}
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  ${is404 ? `<base href="${build ? '/mypage/' : '/'}" />` : ''}
  <title data-ja="${full(ja, 'ja')}" data-en="${full(en, 'en')}">${full(ja, 'ja')}</title>
  <meta name="description" content="${desc.trim()}" />
  <meta name="author" content="Michiru Kambara" />
  ${flags.includes('noindex') ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${SITE}${path}" />`}
  <meta property="og:url" content="${SITE}${path}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${full(ja, 'ja')}" />
  <meta property="og:description" content="${desc.trim()}" />
  <meta property="og:image" content="${SITE}assets/ogp.png" />
  <meta property="og:locale" content="ja_JP" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" />
  <script>${BOOT}</script>
  <link rel="stylesheet" href="/styles.css" />
  <script type="module" src="/src/site.ts"></script>
  <script type="module" src="/src/effects/main.tsx"></script>`
        }

        const header = (_: string, cur = '') => {
          // メニューはサイトマップと同じ親子にする
          const now = (to: string, on: boolean) => (on ? ` class="is-current" aria-current="${path === to ? 'page' : 'true'}"` : '')
          const link = (to: string, ja: string, en: string, on: boolean) => `<a href="${root}${to}"${now(to, on)}>[[${ja}||${en}]]</a>`
          const items = (id: string) => `<a href="${root || './'}"${now('', path === '' && !is404)}>[[ホーム||Home]]</a>` + MENU.map(([k, ja, en]) => {
            const top = link(k + '/', ja, en, cur.trim() === k)
            const subs = SUB[k]
            if (!subs) return top
            return `<div class="has-sub">${top}<button type="button" class="sub-btn" aria-expanded="false" aria-controls="${id}-${k}" aria-label="[[${ja}の中を見る||Show ${en} pages]]"></button><div class="sub" id="${id}-${k}">` +
              subs.map(([c, cja, cen]) => link(`${k}/${c}`, cja, cen, path === `${k}/${c}`)).join('') + '</div></div>'
          }).join('') + '<a href="#contact">Contact</a>'
          // 今いる場所：ホーム › メディア › ZINE（最後の見出しは、読み進めると変わる）
          const here = MENU.find(([k]) => k === cur.trim())
          const child = here && SUB[here[0]].find(([c]) => path === `${here[0]}/${c}`)
          const step = (to: string, ja: string, en: string) => `<li><a href="${root}${to}"${path === to ? ' aria-current="page"' : ''}>[[${ja}||${en}]]</a></li>`
          const crumbs = here ? `<nav class="crumbs" aria-label="[[今いる場所||You are here]]"><ol class="container">${step('', 'ホーム', 'Home')}${step(`${here[0]}/`, here[1], here[2])}${child ? step(`${here[0]}/${child[0]}`, child[1], child[2]) : ''}<li class="spot" hidden></li></ol></nav>` : ''
          return `${is404 ? '' : '<a class="skip-link" href="#main">[[本文へスキップ||Skip to content]]</a>'}
  <div class="scroll-progress" aria-hidden="true"><span></span></div>
  <header class="site-header">
    <div class="container header-inner">
      <a class="logo" href="${root || './'}">[[神原みちる||Michiru Kambara]]</a>
      <nav class="nav" aria-label="[[メインメニュー||Main menu]]">${items('nav')}</nav>
      <div class="lang-toggle" role="group" aria-label="Language">
        <button type="button" data-lang="ja" lang="ja" aria-label="日本語">JA</button><span aria-hidden="true">/</span><button type="button" data-lang="en" lang="en" aria-label="English">EN</button>
      </div>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-nav">[[メニュー||Menu]]</button>
    </div>
    <nav class="mobile-nav" id="mobile-nav" aria-label="[[メニュー||Menu]]" hidden>${items('m')}</nav>
    ${crumbs}
  </header>`
        }

        const footer = () => `<footer class="site-footer" id="contact">
    <div class="container">
      <h2>Contact</h2>
      <p class="footer-links">
        <a href="https://www.linkedin.com/in/michiru-kambara-05b1a4380/" ${ext}>LinkedIn ↗</a>
        <a href="https://github.com/Kambara-Michiru" ${ext}>GitHub ↗</a>
      </p>
      <p class="footer-note">[[アクセス解析・広告・Cookieは使っていません。||No analytics, ads, or cookies.]]<span>© 2026 Michiru Kambara</span><button type="button" class="still-btn">[[動きを止める||Stop motion]]</button></p>
    </div>
  </footer>`

        return html
          .replace(/<!--#head ([\s\S]*?) ## ([\s\S]*?)(?: ## ([\s\S]*?))?-->/, head)
          .replace(/<!--#header ?(\S*?)-->/, header)
          .replace(/<!--#footer-->/, footer)
          .replace(/\{\{root\}\}/g, root)
          .replace(/ext="1"/g, ext)
          .replace(/([\w-]+)="\[\[([^\]]*?)\|\|([^\]]*?)\]\]"/g, '$1="$2" data-ja-$1="$2" data-en-$1="$3"')
          .replace(/\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]/g, '<span class="ja" lang="ja">$1</span><span class="en" lang="en">$2</span>')
      },
    },
  }
}

// 書体は woff2 だけで足りる（古い形式の控えを省いて、CSSを軽くする）
function woff2Only(): Plugin {
  return {
    name: 'woff2-only',
    enforce: 'pre',
    transform(code, id) {
      return id.includes('@fontsource') ? code.replace(/,\s*url\([^)]+\.woff\)\s*format\('woff'\)/g, '') : null
    },
  }
}

// PDFと共有用の画像は、URLが変わらないようにそのまま置く
function copyStatic(): Plugin {
  return {
    name: 'copy-static',
    apply: 'build',
    closeBundle() {
      for (const f of ['pdf', 'assets/ogp.png']) cpSync(resolve(__dirname, f), resolve(__dirname, 'dist', f), { recursive: true })
    },
  }
}

export default defineConfig({
  base: './', // GitHub Pages のサブパス（/mypage/）でもそのまま動くように
  publicDir: false,
  plugins: [layout(), woff2Only(), react(), copyStatic()],
  build: {
    chunkSizeWarningLimit: 1500,
    assetsDir: '_',
    assetsInlineLimit: 0,
    rollupOptions: { input: Object.fromEntries(PAGES.map((p) => [dirname(p) === '.' ? p.replace('.html', '') : dirname(p).replace(/\//g, '-'), resolve(__dirname, p)])) },
  },
})
