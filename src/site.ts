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

/* ---------- Work: Selected Corridor ---------- */
const corridor = $('#work-corridor')
const corridorSummary = $('#work-corridor-summary')
if (corridor && corridorSummary) {
  const cards = $$<HTMLAnchorElement>('.corridor-card', corridor)
  const activate = (card: HTMLAnchorElement) => {
    cards.forEach((c) => c.classList.toggle('is-active', c === card))
    corridorSummary.innerHTML = card.getAttribute('data-summary') || ''
  }
  cards.forEach((c) => {
    c.addEventListener('mouseenter', () => activate(c))
    c.addEventListener('focus', () => activate(c))
  })
}

/* ---------- 3D ZINE 共通エンジン（Writing & LFDA） ---------- */
interface ZineFace {
  cover?: {
    masthead: string; titleJp: string; topL: string; topR: string
    features: [string, string][]
    botL: string; botR: string
  }
  img?: { src: string; alt: string }
  essay?: {
    headL: string; headR: string; kicker?: string; title: string
    pull?: string; excerpt: string; noteTag?: string
    url: string; footL: string; linkLabel: string; orb?: string
  }
}

function mount3DZine(opts: {
  bookId: string
  statusId: string
  outId: string
  prevId: string
  nextId: string
  closeId: string
  sheets: { front: ZineFace; back: ZineFace }[]
  endFace: ZineFace
  titleLabel: string
}) {
  const bookEl = $(`#${opts.bookId}`)
  const statusEl = $(`#${opts.statusId}`)
  const outEl = $(`#${opts.outId}`)
  const prevBtn = $<HTMLButtonElement>(`#${opts.prevId}`)
  const nextBtn = $<HTMLButtonElement>(`#${opts.nextId}`)
  const closeBtn = $<HTMLButtonElement>(`#${opts.closeId}`)
  if (!bookEl || !statusEl || !outEl || !prevBtn || !nextBtn || !closeBtn) return

  let page = 0
  const total = opts.sheets.length

  const renderFace = (face: ZineFace, side: 'front' | 'back') => {
    if (face.cover) {
      const c = face.cover
      const feats = c.features.map(([k, v]) => `<span><b>${k}</b><i>${v}</i></span>`).join('')
      return `<div class="z3d-face z3d-face--${side} z3d-face--cover"><div class="z3d-cover-shell"><div class="z3d-top" style="border:0"><span>${c.topL}</span><span>${c.topR}</span></div><div><div class="z3d-masthead">${c.masthead}</div><p class="z3d-cover-jp">${c.titleJp}</p></div><div class="z3d-cover-features">${feats}</div><div class="z3d-bot" style="border:0"><span>${c.botL}</span><span>${c.botR}</span></div></div></div>`
    }
    if (face.img) {
      return `<div class="z3d-face z3d-face--${side}"><img class="z3d-photo" src="${face.img.src}" alt="${face.img.alt}" loading="lazy" /></div>`
    }
    const e = face.essay!
    const styleOrb = e.orb ? ` style="--z-orb:${e.orb}"` : ''
    return `<div class="z3d-face z3d-face--${side}"><div class="z3d-pad"${styleOrb}><div class="z3d-top"><span>${e.headL}</span><span>${e.headR}</span></div><div class="z3d-mid">${e.kicker ? `<span class="z3d-kicker">${e.kicker}</span>` : ''}<h4>${e.title}</h4>${e.pull ? `<blockquote class="z3d-pull">${e.pull}</blockquote>` : ''}<p class="z3d-body">${e.excerpt}</p>${e.noteTag ? `<span class="z3d-note-tag">${e.noteTag}</span>` : ''}</div><div class="z3d-bot"><span class="z3d-folio">${e.footL}</span><a href="${e.url}" target="_blank" rel="noopener">${e.linkLabel}</a></div></div></div>`
  }

  opts.sheets.forEach((s, idx) => {
    const el = document.createElement('div')
    el.className = 'zine-3d-sheet'
    el.dataset.idx = String(idx)
    el.style.zIndex = String(total - idx)
    el.innerHTML = renderFace(s.front, 'front') + renderFace(s.back, 'back')
    el.addEventListener('click', (ev) => {
      if ((ev.target as Element).closest('a')) return
      if (idx === page) setPage(page + 1)
      else if (idx === page - 1) setPage(page - 1)
    })
    bookEl.appendChild(el)
  })

  const endEl = document.createElement('div')
  endEl.innerHTML = renderFace(opts.endFace, 'front')
  const endFaceNode = endEl.firstElementChild as HTMLElement
  endFaceNode.style.zIndex = '0'
  bookEl.appendChild(endFaceNode)

  function setPage(p: number) {
    page = Math.max(0, Math.min(total, p))
    const open = page > 0
    bookEl!.dataset.state = open ? 'open' : 'closed'
    $$<HTMLElement>('.zine-3d-sheet', bookEl!).forEach((s) => {
      const idx = Number(s.dataset.idx)
      const flipped = idx < page
      s.classList.toggle('is-flipped', flipped)
      s.style.zIndex = flipped ? String(idx + 1) : String(total - idx + 1)
    })
    outEl!.textContent = `${String(page).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
    prevBtn!.disabled = page === 0
    nextBtn!.disabled = page >= total
    nextBtn!.innerHTML = page === 0
      ? '<span class="ja" lang="ja">開く →</span><span class="en" lang="en">Open →</span>'
      : '<span class="ja" lang="ja">次へ →</span><span class="en" lang="en">Next →</span>'
    closeBtn!.hidden = !open
    statusEl!.textContent = open
      ? `${String(page).padStart(2, '0')} — ${opts.titleLabel}`
      : (isEn() ? 'Click cover to open' : '表紙をクリックして開く')
  }

  prevBtn.addEventListener('click', () => setPage(page - 1))
  nextBtn.addEventListener('click', () => setPage(page + 1))
  closeBtn.addEventListener('click', () => setPage(0))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') setPage(page + 1)
    if (e.key === 'ArrowLeft') setPage(page - 1)
    if (e.key === 'Escape' && page > 0) setPage(0)
  })
  setPage(0)
}

/* ---------- Writing 3D ZINE ---------- */
if ($('#wz-book')) {
  mount3DZine({
    bookId: 'wz-book',
    statusId: 'wz-status',
    outId: 'wz-out',
    prevId: 'wz-prev',
    nextId: 'wz-next',
    closeId: 'wz-close',
    titleLabel: '思考の備忘録',
    sheets: [
      {
        front: {
          cover: {
            masthead: '思考の備忘録',
            titleJp: 'note エッセイ集 · 2025–2026',
            topL: '01',
            topR: 'note',
            features: [
              ['01', 'どうやってわかりあうか？'],
              ['02', '幸福・ことば・集合的予測符号化'],
              ['03', '猫と私の記憶｜AttentionとFNN'],
              ['04', '身体性｜アテンションエコノミー'],
            ],
            botL: '神原みちる',
            botR: '2025–2026',
          },
        },
        back: {
          essay: {
            headL: 'まえがき', headR: '00',
            title: '書くことは、人生に錘をつけることです。',
            pull: '今しか書けない視点をアーカイブしています。',
            excerpt: '趣味として、勉強をしていて考えたこと、日常哲学、ときめきなどを note や Medium に書いています。AIで書き物が乱生成されるこれからの時代は、日記やパーソナルエッセイの価値が高まると思っています。',
            url: 'https://note.com/chiruchiru_fwms', footL: '00', linkLabel: 'note をひらく ↗',
            orb: 'rgba(201, 111, 74, .12)',
          },
        },
      },
      {
        front: {
          essay: {
            headL: '01', headR: 'my備忘録',
            title: 'どうやってわかりあうか？感情、構造、愛、対話、弱さ',
            excerpt: 'あるひとは、あなたは、感情にあふれていてそれはとてもいいねって、とてもいいことだねと、花屋敷の仙人のように言った。そんな言葉をくれることはほんとうに救いだ。',
            noteTag: '♪ 青葉市子 — 溶けてゆくような声',
            url: 'https://note.com/chiruchiru_fwms/n/n009203ef23e0', footL: '1', linkLabel: 'noteで読む ↗',
            orb: 'rgba(201, 111, 74, .12)',
          },
        },
        back: {
          essay: {
            headL: '02', headR: '対話と思考',
            title: '幸福、ことばと表現、アート、集合的予測符号化',
            pull: '「他の人がどう思うのか、いろんな視点をもらうことで世界が広がる感覚が好きだ。」',
            excerpt: '初めて、サイン本を買った。帯に書いてあった言葉がとても刺さって、考えさせられて、それから考えたことを友人に尋ねてみた。',
            url: 'https://note.com/chiruchiru_fwms/n/n990b98f3b2be', footL: '2', linkLabel: 'noteで読む ↗',
            orb: 'rgba(130, 155, 138, .15)',
          },
        },
      },
      {
        front: {
          essay: {
            headL: '03', headR: '空想科学エッセイ',
            title: '猫と私の記憶｜計算と記憶と関係｜TransformerのAttention機構とFNN層',
            excerpt: '研究や学問を頑張ってやってる方に見られたら、学問を雑に扱っていると怒られるかな。このエッセイは空想です。',
            noteTag: '♪ Love, Love, Love — Donny Hathaway',
            url: 'https://note.com/chiruchiru_fwms/n/n45fc65458818', footL: '3', linkLabel: 'noteで読む ↗',
            orb: 'rgba(110, 132, 153, .14)',
          },
        },
        back: {
          essay: {
            headL: '04', headR: '思考論',
            title: '身体性｜アテンションエコノミー時代の思考論',
            excerpt: 'AIで書き物が乱生成されるこれからの時代は、日記やパーソナルエッセイの価値が高まると思っています。書くことは、人生に錘をつけることです。',
            url: 'https://note.com/chiruchiru_fwms/n/n3bafa753acdf', footL: '4', linkLabel: 'noteで読む ↗',
            orb: 'rgba(201, 111, 74, .12)',
          },
        },
      },
      {
        front: {
          essay: {
            headL: '05', headR: '2025備忘録',
            title: '二十歳の一年で何を考えたか／思考の備忘録',
            excerpt: '今しか書けない視点をアーカイブ。勉強をしていて考えたこと、日常哲学、ときめきなどを言葉にして残した一年の記録。',
            url: 'https://note.com/chiruchiru_fwms/n/ncbf9b3e6a300', footL: '5', linkLabel: 'noteで読む ↗',
            orb: 'rgba(130, 155, 138, .15)',
          },
        },
        back: {
          essay: {
            headL: 'おわりに', headR: '2025',
            title: '頑張りたいのに頑張りきれなかった私へ｜2025備忘録',
            excerpt: 'ほかにも Medium や note に日々の思考を記録しています。',
            url: 'https://note.com/chiruchiru_fwms/n/n169b4c4f87ea', footL: '6', linkLabel: 'noteで読む ↗',
            orb: 'rgba(110, 132, 153, .12)',
          },
        },
      },
    ],
    endFace: {
      essay: {
        headL: 'note', headR: '2025–2026',
        title: '思考・テクノロジー・心についてのエッセイ集',
        excerpt: 'すべての記事は note のプロフィールページから読めます。',
        url: 'https://note.com/chiruchiru_fwms', footL: '終', linkLabel: 'note をひらく ↗',
        orb: 'rgba(201, 111, 74, .12)',
      },
    },
  })
}

/* ---------- Media: LFDA ZINE 3D化 ---------- */
if ($('#mz-book') && $('#mz-sources')) {
  const imgs = $$<HTMLImageElement>('#mz-sources img').map((el) => ({ src: el.src, alt: el.alt }))
  mount3DZine({
    bookId: 'mz-book',
    statusId: 'mz-status',
    outId: 'mz-out',
    prevId: 'mz-prev',
    nextId: 'mz-next',
    closeId: 'mz-close',
    titleLabel: 'LFDA ZINE vol.01',
    sheets: [
      { front: { img: imgs[0] }, back: { img: imgs[1] } },
      { front: { img: imgs[2] }, back: { img: imgs[3] } },
      { front: { img: imgs[4] }, back: { img: imgs[5] } },
      { front: { img: imgs[6] }, back: { img: imgs[7] } },
    ],
    endFace: {
      essay: {
        headL: 'COLOPHON', headR: 'LFDA ZINE vol.01',
        title: 'Living Fully in Digital Age',
        excerpt: '2026年の学園祭企画として制作した全8ページのZINE。PDF版からも全ページをご覧いただけます。',
        url: '../pdf/lfda-zine-vol01.pdf', footL: 'END', linkLabel: 'PDFで開く ↗',
      },
    },
  })
}
