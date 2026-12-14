// 24 节气基础数据
// start: 该节气在公历中的常见交节日 [月, 日]，用于精确判断"当前节气"
// date:  展示用日期区间；phenology: 三候；proverbNote: 农谚白话解读
export const solarTerms = [
  {
    name: '立春', season: '春', start: [2, 4], date: '2/3–2/5', emoji: '🌱',
    phenology: '东风解冻；蛰虫始振；鱼陟负冰',
    proverb: '立春一年端，种地早盘算',
    proverbNote: '立春是一年的开端，农活要趁早规划，别等开春才手忙脚乱。',
    tip: '翻耕整地、施足底肥，检修农具，准备春播育苗。',
  },
  {
    name: '雨水', season: '春', start: [2, 19], date: '2/18–2/20', emoji: '🌧️',
    phenology: '獭祭鱼；候雁北；草木萌动',
    proverb: '雨水落了雨，阴阴沉沉到谷雨',
    proverbNote: '雨水这天如果下雨，后续雨水偏多，要提前疏通沟渠防渍害。',
    tip: '清沟理墒，防治春旱，果树萌芽前追肥。',
  },
  {
    name: '惊蛰', season: '春', start: [3, 5], date: '3/5–3/7', emoji: '🐛',
    phenology: '桃始华；仓庚鸣；鹰化为鸠',
    proverb: '惊蛰一犁土，春分地气通',
    proverbNote: '惊蛰前后土地解冻，及时耕地能让地气通透，利于播种。',
    tip: '防治越冬害虫，抢墒播种春玉米、大豆。',
  },
  {
    name: '春分', season: '春', start: [3, 20], date: '3/20–3/22', emoji: '🌿',
    phenology: '玄鸟至；雷乃发声；始电',
    proverb: '春分麦起身，肥水要紧跟',
    proverbNote: '春分小麦进入拔节期，需水需肥量大，要及时追肥浇水。',
    tip: '小麦返青拔节期追肥浇水，搞好田间管理。',
  },
  {
    name: '清明', season: '春', start: [4, 5], date: '4/4–4/6', emoji: '🌸',
    phenology: '桐始华；田鼠化为鴽；虹始见',
    proverb: '清明前后，种瓜点豆',
    proverbNote: '清明前后气温回升、雨水充足，是瓜果豆类播种的最佳窗口。',
    tip: '直播瓜果豆类，移栽蔬菜，注意倒春寒。',
  },
  {
    name: '谷雨', season: '春', start: [4, 20], date: '4/19–4/21', emoji: '🌾',
    phenology: '萍始生；鸣鸠拂其羽；戴胜降于桑',
    proverb: '谷雨前后，栽瓜种豆',
    proverbNote: '谷雨雨量增多，适合栽种瓜豆，茶园也进入采摘旺季。',
    tip: '播种棉花、花生，加强茶园管理与春灌。',
  },
  {
    name: '立夏', season: '夏', start: [5, 5], date: '5/5–5/7', emoji: '🌞',
    phenology: '蝼蝈鸣；蚯蚓出；王瓜生',
    proverb: '立夏看夏，夏收靠它',
    proverbNote: '立夏时作物的长势基本决定夏收产量，要抓好水肥管理。',
    tip: '抢收春夏熟作物，做好作物水肥与病虫害防治。',
  },
  {
    name: '小满', season: '夏', start: [5, 21], date: '5/20–5/22', emoji: '🌾',
    phenology: '苦菜秀；靡草死；麦秋至',
    proverb: '小满不满，麦有一险',
    proverbNote: '小满时麦粒渐满但未成熟，遇干热风易减产，需防"麦有一险"。',
    tip: '小麦灌浆期防干热风，水稻插秧备耕。',
  },
  {
    name: '芒种', season: '夏', start: [6, 5], date: '6/5–6/7', emoji: '🌾',
    phenology: '螳螂生；鵙始鸣；反舌无声',
    proverb: '芒种忙忙种，秋后才能收',
    proverbNote: '芒种是一年中最忙的时节，收麦种稻都不能误了农时。',
    tip: '抢收麦、抢种秋粮，水稻栽插，管护秧田。',
  },
  {
    name: '夏至', season: '夏', start: [6, 21], date: '6/21–6/22', emoji: '☀️',
    phenology: '鹿角解；蜩始鸣；半夏生',
    proverb: '夏至不过不热，冬至不过不寒',
    proverbNote: '夏至后进入酷暑期，田间要注意防高温、防涝、防病虫。',
    tip: '加强田间除草排涝，注意伏旱与病虫害。',
  },
  {
    name: '小暑', season: '夏', start: [7, 7], date: '7/6–7/8', emoji: '🌡️',
    phenology: '温风至；蟋蟀居宇；鹰始鸷',
    proverb: '小暑大暑，灌死老鼠',
    proverbNote: '小暑大暑雨水多到夸张，既要防旱也要防涝，灌溉排涝都要跟上。',
    tip: '及时灌溉抗旱，防治水稻、蔬菜高温病害。',
  },
  {
    name: '大暑', season: '夏', start: [7, 22], date: '7/22–7/24', emoji: '🔥',
    phenology: '腐草为萤；土润溽暑；大雨时行',
    proverb: '大暑不暑，五谷不鼓',
    proverbNote: '大暑该热不热，作物灌浆不足，秋收就会打折扣。',
    tip: '抢管秋粮，防暴雨洪涝，抢种晚秋作物。',
  },
  {
    name: '立秋', season: '秋', start: [8, 7], date: '8/7–8/9', emoji: '🍂',
    phenology: '凉风至；白露生；寒蝉鸣',
    proverb: '立秋三场雨，秕稻变成米',
    proverbNote: '立秋后雨水适时，水稻灌浆饱满，能减少空壳瘪粒。',
    tip: '加强秋作物后期管理，准备秋菜播种。',
  },
  {
    name: '处暑', season: '秋', start: [8, 23], date: '8/22–8/24', emoji: '🌾',
    phenology: '鹰乃祭鸟；天地始肃；禾乃登',
    proverb: '处暑种高山，白露种平川',
    proverbNote: '处暑先在高山地区播种，白露再种平原，按地势错开农时。',
    tip: '秋收秋种衔接，适时收获早秋作物。',
  },
  {
    name: '白露', season: '秋', start: [9, 7], date: '9/7–9/9', emoji: '💧',
    phenology: '鸿雁来；玄鸟归；群鸟养羞',
    proverb: '白露白迷迷，秋分稻秀齐',
    proverbNote: '白露出现雾气，预示秋分前后水稻长势整齐、丰收可期。',
    tip: '水稻灌浆壮籽，播种油菜、菠菜等秋菜。',
  },
  {
    name: '秋分', season: '秋', start: [9, 23], date: '9/22–9/24', emoji: '🌾',
    phenology: '雷始收声；蛰虫坯户；水始涸',
    proverb: '秋分不露头，割了喂老牛',
    proverbNote: '秋分庄稼还没抽穗露头，基本绝收，说明农时不能误。',
    tip: '抢收秋收作物，整地备播冬小麦。',
  },
  {
    name: '寒露', season: '秋', start: [10, 8], date: '10/7–10/9', emoji: '🌼',
    phenology: '鸿雁来宾；雀入大水为蛤；菊有黄华',
    proverb: '寒露到霜降，种麦不慌张',
    proverbNote: '寒露至霜降这段时间播冬小麦时间充裕，不必抢但也不能拖过霜降。',
    tip: '适时播种冬小麦，果园施基肥、摘果。',
  },
  {
    name: '霜降', season: '秋', start: [10, 23], date: '10/23–10/24', emoji: '❄️',
    phenology: '豺乃祭兽；草木黄落；蛰虫咸俯',
    proverb: '霜降摘柿子，立冬打软枣',
    proverbNote: '霜降前后柿子成熟可采，立冬后再采软枣，各有最佳采收期。',
    tip: '收获晚秋作物，防寒保暖，储菜备冬。',
  },
  {
    name: '立冬', season: '冬', start: [11, 7], date: '11/7–11/8', emoji: '🧊',
    phenology: '水始冰；地始冻；雉入大水为蜃',
    proverb: '立冬不拔菜，必定受了害',
    proverbNote: '立冬后气温骤降，蔬菜要抓紧采收储藏，否则易受冻害。',
    tip: '收获储藏蔬菜，检修农具，开展农田水利。',
  },
  {
    name: '小雪', season: '冬', start: [11, 22], date: '11/22–11/23', emoji: '🌨️',
    phenology: '虹藏不见；天气上升；闭塞成冬',
    proverb: '小雪雪满天，来年必丰年',
    proverbNote: '小雪降雪能冻死害虫、补充墒情，预示来年丰收。',
    tip: '积蓄农家肥，果树冬剪，牲畜防寒越冬。',
  },
  {
    name: '大雪', season: '冬', start: [12, 7], date: '12/6–12/8', emoji: '⛄',
    phenology: '鹖鴠不鸣；虎始交；荔挺出',
    proverb: '大雪兆丰年，瑞雪压丰年',
    proverbNote: '大雪积雪像棉被覆盖麦田，保温保墒，是丰年的好兆头。',
    tip: '兴修水利，积肥造肥，做好棚舍保温。',
  },
  {
    name: '冬至', season: '冬', start: [12, 21], date: '12/21–12/23', emoji: '🌙',
    phenology: '蚯蚓结；麋角解；水泉动',
    proverb: '冬至阳生春又来',
    proverbNote: '冬至是阴极阳生之日，白昼渐长，农事进入休整与来年筹备阶段。',
    tip: '越冬作物防寒，棚菜管理，总结全年农事。',
  },
  {
    name: '小寒', season: '冬', start: [1, 5], date: '1/5–1/7', emoji: '🧊',
    phenology: '雁北乡；鹊始巢；雉始雊',
    proverb: '小寒大寒，冻成一团',
    proverbNote: '小寒大寒是一年中最冷的时段，人和牲畜都要做好防寒。',
    tip: '畜禽保暖，备足饲料，安排来年种植计划。',
  },
  {
    name: '大寒', season: '冬', start: [1, 20], date: '1/20–1/21', emoji: '🌰',
    phenology: '鸡乳；征鸟厉疾；水泽腹坚',
    proverb: '大寒到顶点，日后天渐暖',
    proverbNote: '大寒是寒冬的终点，此后天气转暖，要开始为春耕做准备。',
    tip: '修整农具、选购良种，为春耕生产做准备。',
  },
]

// 季节主题色，供界面按当前节气切换
export const seasonTheme = {
  春: { primary: '#3f8f4a', light: '#eaf6ea', accent: '#79b26a', bg: '#f4faf3' },
  夏: { primary: '#d2691e', light: '#fff1e4', accent: '#e89b4c', bg: '#fffaf4' },
  秋: { primary: '#b7791f', light: '#fdf3df', accent: '#d9a441', bg: '#fffbf2' },
  冬: { primary: '#3f6fa8', light: '#e9f1fb', accent: '#7aa3d0', bg: '#f4f8fd' },
}

// 某日对应的"年内序号"：1 月视为上一年的末尾，便于跨年比较
function ordinal(month, day) {
  const days = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
  const v = days[month - 1] + day
  return month === 1 ? v + 365 : v
}

/** 根据日期返回当前节气的下标（0–23） */
export function currentTermIndex(now = new Date()) {
  const today = ordinal(now.getMonth() + 1, now.getDate())
  let idx = 23 // 1 月 1–4 日仍属"大寒"
  for (let i = 0; i < solarTerms.length; i++) {
    const [m, d] = solarTerms[i].start
    if (ordinal(m, d) <= today) idx = i
  }
  return idx
}

/** 距离下一个节气还有几天 */
export function daysToNextTerm(now = new Date()) {
  const today = ordinal(now.getMonth() + 1, now.getDate())
  const starts = solarTerms.map((t) => ordinal(t.start[0], t.start[1]))
  const next = starts.find((s) => s > today)
  if (next !== undefined) return next - today
  // 跨年到次年立春（序号 35 = 2/4）
  return 365 + ordinal(2, 4) - today
}

/** 当前节气在"六九"中的位置等趣味信息，返回文案 */
export function termGreeting(term) {
  return `${term.emoji} 当前正值「${term.name}」，${term.tip}`
}
