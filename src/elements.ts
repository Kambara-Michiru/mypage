// 「私を構成する要素」の中身。線は、本人の文章に根拠がある関係だけ
import './relation-graph.js'

type T = { ja: string; en: string }
const categories = {
  core: { label: { ja: '核', en: 'Core' }, color: '#C96F4A' },
  domain: { label: { ja: '専門', en: 'Fields' }, color: '#6E8499' },
  value: { label: { ja: '価値観', en: 'Values' }, color: '#85795C' },
  activity: { label: { ja: '活動', en: 'Activities' }, color: '#B98435' },
  future: { label: { ja: '未来', en: 'Future' }, color: '#6F6A8C' },
}
const nodes = [
  { id: 'me', cat: 'core', size: 24, main: true, label: {"ja": "神原みちる", "en": "Michiru Kambara"}, short: {"ja": "神原みちる", "en": "Michiru\nKambara"}, desc: {"ja": "認知科学とエンジニアリングの両面から、あたたかいテクノロジーを探究しています。", "en": "Exploring warm technology from both cognitive science and engineering."} },
  { id: 'curiosity', cat: 'core', size: 15, label: {"ja": "面白がる力", "en": "Curiosity"}, short: {"ja": "面白がる力", "en": "Curiosity"}, desc: {"ja": "「面白い」と思ったことを具体化し、実行に移す原動力。", "en": "The drive to give shape to what I find interesting and carry it out."} },
  { id: 'psy', cat: 'core', size: 18, label: {"ja": "心理情報学", "en": "Psychoinformatics"}, short: {"ja": "心理情報学", "en": "Psycho-\ninformatics"}, desc: {"ja": "認知科学と情報科学の交差点に立つ、私の専門。", "en": "My specialty, standing where cognitive science meets information science."} },
  { id: 'cog', cat: 'domain', size: 14, label: {"ja": "認知科学", "en": "Cognitive science"}, short: {"ja": "認知科学", "en": "Cognitive\nscience"}, desc: {"ja": "神経科学・認知心理学から、注意・記憶・意識といった心の仕組みを学ぶ。", "en": "Studying how the mind handles attention, memory, and consciousness."} },
  { id: 'inf', cat: 'domain', size: 14, label: {"ja": "情報科学", "en": "Information science"}, short: {"ja": "情報科学", "en": "Information\nscience"}, desc: {"ja": "文系から理転し、工学的理解まで踏み込んでAIの内部を学ぶ。", "en": "I switched into the sciences to understand what happens inside AI."} },
  { id: 'trust', cat: 'domain', size: 16, label: {"ja": "人とAIの信頼", "en": "Human–AI trust"}, short: {"ja": "人とAIの信頼", "en": "Human–AI\ntrust"}, desc: {"ja": "人はどんな条件でAIの助言を受け入れ、信頼するのか。", "en": "Under what conditions do people accept and trust AI advice?"} },
  { id: 'trust2', cat: 'domain', size: 13, label: {"ja": "認知的/感情的信頼", "en": "Cognitive & affective trust"}, short: {"ja": "認知的/\n感情的信頼", "en": "Cognitive &\naffective trust"}, desc: {"ja": "「信頼」を、論理に向く認知的信頼と情緒に向く感情的信頼に切り分ける。", "en": "Splitting trust into the cognitive and the affective."} },
  { id: 'thesis', cat: 'domain', size: 14, label: {"ja": "卒業研究", "en": "Bachelor’s thesis"}, short: {"ja": "卒業研究", "en": "Bachelor’s\nthesis"}, desc: {"ja": "意思決定場面でのAI助言受容と信頼形成を扱う卒業研究。", "en": "My thesis on AI advice-taking and trust formation in decisions."} },
  { id: 'hri', cat: 'domain', size: 16, label: {"ja": "HRI / 対人ロボット", "en": "HRI / social robots"}, short: {"ja": "HRI /\n対人ロボット", "en": "HRI / social\nrobots"}, desc: {"ja": "画面を越え、身体をもつロボットとの相互作用へ。", "en": "Beyond the screen, toward interaction with embodied robots."} },
  { id: 'warm', cat: 'value', size: 16, label: {"ja": "あたたかいテクノロジー", "en": "Warm technology"}, short: {"ja": "あたたかい\nテクノロジー", "en": "Warm\ntechnology"}, desc: {"ja": "効率だけでなく、やすらぎとつながりを守る技術。", "en": "Technology that protects calm and connection, not only efficiency."} },
  { id: 'attn', cat: 'value', size: 13, label: {"ja": "注意経済への問題意識", "en": "Attention-economy critique"}, short: {"ja": "注意経済への\n問題意識", "en": "Attention\neconomy"}, desc: {"ja": "人の注意を奪い合う設計への危機感が、出発点。", "en": "My starting point: unease at designs that fight for our attention."} },
  { id: 'dwb', cat: 'value', size: 14, label: {"ja": "デジタルウェルビーイング / LFDA", "en": "Digital wellbeing / LFDA"}, short: {"ja": "デジタル\nウェルビーイング", "en": "Digital\nwellbeing"}, desc: {"ja": "テクノロジーと幸せに生きることを掲げる学生メディアを創立・運営。", "en": "I founded and run a student media outlet on digital wellbeing."} },
  { id: 'happy', cat: 'value', size: 12, label: {"ja": "幸福（副専攻）", "en": "Happiness studies"}, short: {"ja": "幸福\n（副専攻）", "en": "Happiness\nstudies"}, desc: {"ja": "副専攻で心理学・社会学・哲学から「幸福とは何か」を学ぶ。", "en": "In my minor, exploring what happiness is across the humanities."} },
  { id: 'debate', cat: 'activity', size: 13, label: {"ja": "即興型英語ディベート", "en": "Parliamentary debate"}, short: {"ja": "即興型英語\nディベート", "en": "Debate"}, desc: {"ja": "3年間続け、社会課題を構造から捉える視点を養った。", "en": "Three years of debate sharpened a structural view of social issues."} },
  { id: 'basket', cat: 'activity', size: 12, label: {"ja": "バスケ", "en": "Basketball"}, short: {"ja": "バスケ", "en": "Basketball"}, desc: {"ja": "13年間。技術以上にチームワークとリーダーシップを学んだ。", "en": "13 years — learning teamwork and leadership beyond skill."} },
  { id: 'create', cat: 'activity', size: 13, label: {"ja": "創造 / ポッドキャスト", "en": "Creation / podcast"}, short: {"ja": "創造 /\nポッドキャスト", "en": "Creation /\npodcast"}, desc: {"ja": "ゆるポッドキャストなど、面白いを形にして発信する。", "en": "Giving shape to ideas — like an independent podcast."} },
  { id: 'kaira', cat: 'activity', size: 13, label: {"ja": "KaiRA / RAG / Agentic AI", "en": "KaiRA · RAG · Agentic AI"}, short: {"ja": "KaiRA / RAG /\nAgentic AI", "en": "KaiRA"}, desc: {"ja": "KaiRAでRAG・Agentic AIを実装し、情報科学を手で確かめる。", "en": "Building RAG and agentic-AI systems hands-on at KaiRA."} },
  { id: 'abroad', cat: 'future', size: 13, label: {"ja": "留学 / AI政策", "en": "Study abroad / tech policy"}, short: {"ja": "留学 /\nAI政策", "en": "Study\nabroad"}, desc: {"ja": "留学先の研究室で、先端AI規制の議論に参加。", "en": "In a tech-policy lab abroad, joining debates on frontier AI regulation."} },
  { id: 's2s', cat: 'future', size: 15, label: {"ja": "画面から空間へ", "en": "From screen to space"}, short: {"ja": "画面から\n空間へ", "en": "Screen to\nspace"}, desc: {"ja": "スクリーンの内側から、人の生活空間へ。", "en": "From inside the screen out into people’s lived spaces."} },
  { id: 'robot', cat: 'future', size: 14, label: {"ja": "対人ロボットの実装", "en": "Building social robots"}, short: {"ja": "対人ロボット\nの実装", "en": "Building\nrobots"}, desc: {"ja": "配置・動線・非言語の設計で、安心とつながりを残すロボットを。", "en": "Designing robots that keep a sense of safety and connection."} },
  { id: 'trustai', cat: 'future', size: 14, label: {"ja": "信頼できるAIの社会実装", "en": "Trustworthy AI in society"}, short: {"ja": "信頼できるAIの\n社会実装", "en": "Trustworthy\nAI"}, desc: {"ja": "信頼の知見を、受付・案内・介護などの社会の現場へ実装する。", "en": "Bringing trust research into real-world service settings."} },
]
const links: [string, string, T, number][] = [
  ['me', 'curiosity', {"ja": "いちばんの原動力", "en": "my main drive"}, 0.9],
  ['me', 'psy', {"ja": "専門", "en": "my field"}, 0.9],
  ['me', 'debate', {"ja": "3年間", "en": "3 years"}, 0.4],
  ['me', 'basket', {"ja": "13年間", "en": "13 years"}, 0.4],
  ['curiosity', 'psy', {"ja": "分野を越えるきっかけ", "en": "why I cross fields"}, 0.5],
  ['psy', 'cog', {"ja": "こころの面から", "en": "from the mind side"}, 0.9],
  ['psy', 'inf', {"ja": "技術の面から", "en": "from the technical side"}, 0.9],
  ['cog', 'trust', {"ja": "信頼を心から見る", "en": "trust, seen from the mind"}, 0.6],
  ['inf', 'trust', {"ja": "AIの仕組みを知る", "en": "knowing how AI works"}, 0.6],
  ['trust', 'trust2', {"ja": "2つに分けて考える", "en": "split in two"}, 0.8],
  ['trust', 'thesis', {"ja": "卒業研究の問い", "en": "the thesis question"}, 0.8],
  ['thesis', 'warm', {"ja": "考え方の表れ", "en": "shows this stance"}, 0.5],
  ['thesis', 'hri', {"ja": "ロボットにも応用", "en": "applies to robots"}, 0.7],
  ['attn', 'warm', {"ja": "反対にあるもの", "en": "its opposite"}, 0.6],
  ['attn', 'dwb', {"ja": "活動の出発点", "en": "where it began"}, 0.7],
  ['dwb', 'warm', {"ja": "メディアで伝える", "en": "shared through media"}, 0.6],
  ['happy', 'warm', {"ja": "原点", "en": "the origin"}, 0.6],
  ['create', 'curiosity', {"ja": "面白いを形にする", "en": "giving shape to ideas"}, 0.5],
  ['create', 'debate', {"ja": "ゆるディベート学ラジオ", "en": "a podcast on debate"}, 0.5],
  ['debate', 'dwb', {"ja": "社会への関心から", "en": "interest in society"}, 0.4],
  ['kaira', 'inf', {"ja": "作って確かめる", "en": "learning by building"}, 0.6],
  ['hri', 's2s', {"ja": "画面の外へ", "en": "beyond the screen"}, 0.7],
  ['warm', 's2s', {"ja": "生活の空間へ", "en": "into daily life"}, 0.5],
  ['s2s', 'robot', {"ja": "形にする", "en": "made real"}, 0.7],
  ['hri', 'robot', {"ja": "これから作る", "en": "to be built"}, 0.5],
  ['trust', 'trustai', {"ja": "社会で使う", "en": "used in society"}, 0.6],
  ['abroad', 'trustai', {"ja": "規制の議論から学ぶ", "en": "learning from policy debate"}, 0.5],
]

export function mountElements(box: HTMLElement) {
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'ja')
  const g = (window as any).RelationGraph.mount(box, {
    lang: lang(), categories, nodes, links,
    hint: { ja: '気になる丸を押すと、それが私にとって何かが出ます。', en: 'Select a circle to see what it means to me.' },
    wide: { H: 560, centers: { core: [0.47, 0.5], domain: [0.56, 0.18], value: [0.14, 0.4], activity: [0.37, 0.84], future: [0.87, 0.55] } },
  })
  document.addEventListener('langchange', () => g.setLang(lang()))
}
