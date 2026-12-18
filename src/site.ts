// 全ページ共通のふるまい。ページの中身はHTMLだけで読める
import('./fonts')

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)]
const html = document.documentElement
const still = html.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches
const store = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* 保存できなくても動く */ } }
const isEn = () => html.lang === 'en'

/* ---------- 言語 ---------- */
// 文章はCSSで切り替わる。ここでは属性（代わりの文・タイトル）と、ほかの部品への知らせだけ
const ATTRS = ['alt', 'aria-label', 'data-cap']
function applyLang(lang: 'ja' | 'en') {
  html.lang = lang
  document.title = $('title')!.getAttribute(`data-${lang}`) ?? document.title
  for (const a of ATTRS) $$(`[data-${lang}-${a}]`).forEach((e) => e.setAttribute(a, e.getAttribute(`data-${lang}-${a}`)!))
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)))
  document.dispatchEvent(new CustomEvent('langchange'))
}
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  const l = b.dataset.lang as 'ja' | 'en'
  store('mk-lang', l)
  applyLang(l)
}))
applyLang(isEn() ? 'en' : 'ja')

/* ---------- 動きを止める ---------- */
// 光・帯・ロボットをまとめて切り替えるため、読み込み直す
$$('.still-btn').forEach((b) => {
  const on = html.classList.contains('still')
  if (on) b.innerHTML = '<span class="ja" lang="ja">動きを戻す</span><span class="en" lang="en">Resume motion</span>'
  else if (still) b.hidden = true // OSの設定で、すでに止まっている
  b.addEventListener('click', () => { store('mk-still', on ? '0' : '1'); location.reload() })
})

/* ---------- スマホのメニュー ---------- */
const menuBtn = $('.menu-btn')
const menu = $('#mobile-nav')
if (menuBtn && menu) {
  const set = (open: boolean) => { menuBtn.setAttribute('aria-expanded', String(open)); menu.hidden = !open }
  menuBtn.addEventListener('click', () => set(!!menu.hidden))
  menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false) })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); menuBtn.focus() } })
}

/* ---------- メニューの中のページ（▾） ---------- */
$$<HTMLElement>('.nav .has-sub').forEach((box) => {
  const btn = $<HTMLButtonElement>('.sub-btn', box)!
  const set = (open: boolean) => { box.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)) }
  btn.addEventListener('click', () => set(!box.classList.contains('open')))
  // マウスはかざすだけで開く。指とキーボードは ▾ で開く
  box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') set(true) })
  box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(false) })
  box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget as Node)) set(false) })
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) { set(false); btn.focus() } })
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target as Node)) set(false) })
})

/* ---------- スクロール：進み具合、作品の現在地 ---------- */
const bar = $('.scroll-progress > span')
const sideLinks = $$<HTMLAnchorElement>('.works-side li a')
const works = sideLinks.map((a) => $(a.hash))
// 今いる場所：メニューの見出し、なければページの見出しをたどる
const subLinks = $$<HTMLAnchorElement>('.site-header .sub a').filter((a) => a.hash && a.pathname === location.pathname)
const ids = [...new Set(subLinks.map((a) => a.hash))]
const stops: { el: Element; label: string; hash: string }[] = ids.length
  ? ids.map((h) => ({ el: $(h)!, label: subLinks.find((a) => a.hash === h)!.innerHTML, hash: h })).filter((x) => x.el)
  : $$('main h2').map((el) => ({ el: el.closest('article') ?? el, label: ($('a', el) ?? el).innerHTML, hash: '' }))
const spot = $('.crumbs .spot')
let spotKey = ''
function showSpot() {
  if (!spot) return
  // 横に並ぶ見出しは、どちらも「今いる場所」にする
  const tops = stops.map((s) => Math.round(s.el.getBoundingClientRect().top))
  const passed = tops.filter((t) => t < innerHeight * 0.4)
  const top = passed.length ? Math.max(...passed) : null
  const on = top === null ? [] : stops.filter((_, i) => Math.abs(tops[i] - top) < 4)
  const key = on.map((s) => s.label).join('・')
  if (key === spotKey) return
  spotKey = key
  spot.hidden = !key
  spot.innerHTML = key
  subLinks.forEach((a) => {
    const now = on.some((s) => s.hash === a.hash)
    a.classList.toggle('is-current', now)
    if (now) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current')
  })
}
let ticking = false
function onScroll() {
  ticking = false
  const max = html.scrollHeight - innerHeight
  if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`
  showSpot()
  if (works.length) {
    let cur = 0
    works.forEach((w, i) => { if (w && w.getBoundingClientRect().top < innerHeight * 0.45) cur = i })
    sideLinks.forEach((a, i) => { a.classList.toggle('is-current', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current') })
  }
}
const tick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll) } }
addEventListener('scroll', tick, { passive: true })
addEventListener('resize', tick)
onScroll()

/* ---------- ふわっと現れる ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target) }
}), { rootMargin: '0px 0px -6% 0px' })
$$('.reveal').forEach((e) => io.observe(e))

/* ---------- 写真の拡大（同じ data-group は前後に送れる） ---------- */
const photos = $$<HTMLButtonElement>('button.photo')
if (photos.length) {
  const lb = document.createElement('dialog')
  lb.className = 'lightbox'
  lb.innerHTML = '<button class="x" type="button">×</button><button class="p" type="button">‹</button><button class="n" type="button">›</button><figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>'
  document.body.append(lb)
  const [x, p, n] = $$<HTMLButtonElement>('button', lb)
  let group: HTMLButtonElement[] = []
  let i = 0
  const show = () => {
    const src = $<HTMLImageElement>('img', group[i])!
    const img = $<HTMLImageElement>('img', lb)!
    img.src = src.currentSrc || src.src
    img.alt = src.alt
    $('figcaption', lb)!.textContent = (group[i].getAttribute('data-cap') ?? '') + (group.length > 1 ? `  ${i + 1} / ${group.length}` : '')
    p.hidden = n.hidden = group.length < 2
  }
  const step = (d: number) => { if (group.length > 1) { i = (i + d + group.length) % group.length; show() } }
  photos.forEach((b) => b.addEventListener('click', () => {
    const g = b.dataset.group
    group = g ? photos.filter((q) => q.dataset.group === g) : [b]
    i = group.indexOf(b)
    const en = isEn()
    lb.setAttribute('aria-label', en ? 'Enlarged photo' : '写真の拡大')
    x.setAttribute('aria-label', en ? 'Close' : '閉じる')
    p.setAttribute('aria-label', en ? 'Previous' : '前へ')
    n.setAttribute('aria-label', en ? 'Next' : '次へ')
    show()
    lb.showModal() // Escで閉じる、閉じたら元の写真に戻る、はブラウザがしてくれる
  }))
  x.addEventListener('click', () => lb.close())
  p.addEventListener('click', () => step(-1))
  n.addEventListener('click', () => step(1))
  lb.addEventListener('click', (e) => { if (e.target === lb || (e.target as Element).tagName === 'FIGURE') lb.close() })
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1) })
}

/* ---------- カーソルに応える：写真の傾き、「見る」ナビの拡大 ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !still) {
  $$('button.photo:not(.zine-pages *)').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `perspective(820px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`
    })
    el.addEventListener('pointerleave', () => { el.style.transform = '' })
  })
  const dock = $('.hero-explore')
  if (dock) {
    const items = $$('a', dock)
    dock.addEventListener('pointermove', (e) => items.forEach((a) => {
      const r = a.getBoundingClientRect()
      const near = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 170) // カーソルに近いほど大きく
      a.style.transform = `scale(${1 + 0.3 * near})`
    }))
    dock.addEventListener('pointerleave', () => items.forEach((a) => { a.style.transform = '' }))
  }
}

/* ---------- ZINE：PCは見開き、スマホは1ページ ---------- */
const zine = $('.zine')
if (zine) {
  const pages = $$('.photo', zine)
  const wide = matchMedia('(min-width: 761px)')
  let at = 0
  const draw = () => {
    const n = wide.matches ? 2 : 1
    at = Math.max(0, Math.min(pages.length - n, at - (at % n)))
    pages.forEach((p, i) => { p.hidden = i < at || i >= at + n })
    $('output', zine)!.textContent = `${n === 2 ? `${at + 1}–${at + 2}` : at + 1} / ${pages.length}`
    $<HTMLButtonElement>('.prev', zine)!.disabled = at === 0
    $<HTMLButtonElement>('.next', zine)!.disabled = at + n >= pages.length
  }
  $('.prev', zine)!.addEventListener('click', () => { at -= wide.matches ? 2 : 1; draw() })
  $('.next', zine)!.addEventListener('click', () => { at += wide.matches ? 2 : 1; draw() })
  wide.addEventListener('change', draw)
  draw()
}

/* ---------- 私を構成する要素 ---------- */
const graph = $('#graph')
if (graph) import('./elements').then(({ mountElements }) => mountElements(graph))
