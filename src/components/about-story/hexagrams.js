// 六十四卦查表:上卦 × 下卦 → 文王序号。三爻一组,自下而上(index 0 = 最下面那一爻),1 = 阳。
// 表与名称按通行本《周易》核对过;英文名取 Wilhelm 译名的短写。

const TRIGRAMS = ['111', '100', '010', '001', '000', '011', '101', '110']; // 乾 震 坎 艮 坤 巽 离 兑

// 行 = 上卦,列 = 下卦,顺序同 TRIGRAMS
const KING_WEN = [
  [1, 25, 6, 33, 12, 44, 13, 10],
  [34, 51, 40, 62, 16, 32, 55, 54],
  [5, 3, 29, 39, 8, 48, 63, 60],
  [26, 27, 4, 52, 23, 18, 22, 41],
  [11, 24, 7, 15, 2, 46, 36, 19],
  [9, 42, 59, 53, 20, 57, 37, 61],
  [14, 21, 64, 56, 35, 50, 30, 38],
  [43, 17, 47, 31, 45, 28, 49, 58],
];

const ZH = '乾 坤 屯 蒙 需 讼 师 比 小畜 履 泰 否 同人 大有 谦 豫 随 蛊 临 观 噬嗑 贲 剥 复 无妄 大畜 颐 大过 坎 离 咸 恒 遯 大壮 晋 明夷 家人 睽 蹇 解 损 益 夬 姤 萃 升 困 井 革 鼎 震 艮 渐 归妹 丰 旅 巽 兑 涣 节 中孚 小过 既济 未济'.split(' ');

const EN = [
  'The Creative', 'The Receptive', 'Difficulty at the Beginning', 'Youthful Folly', 'Waiting', 'Conflict', 'The Army', 'Holding Together',
  'Small Taming', 'Treading', 'Peace', 'Standstill', 'Fellowship', 'Great Possession', 'Modesty', 'Enthusiasm',
  'Following', 'Work on the Decayed', 'Approach', 'Contemplation', 'Biting Through', 'Grace', 'Splitting Apart', 'Return',
  'Innocence', 'Great Taming', 'Nourishment', 'Great Exceeding', 'The Abysmal', 'The Clinging', 'Influence', 'Duration',
  'Retreat', 'Great Power', 'Progress', 'Darkening of the Light', 'The Family', 'Opposition', 'Obstruction', 'Deliverance',
  'Decrease', 'Increase', 'Breakthrough', 'Coming to Meet', 'Gathering', 'Pushing Upward', 'Oppression', 'The Well',
  'Revolution', 'The Cauldron', 'The Arousing', 'Keeping Still', 'Development', 'The Marrying Maiden', 'Abundance', 'The Wanderer',
  'The Gentle', 'The Joyous', 'Dispersion', 'Limitation', 'Inner Truth', 'Small Exceeding', 'After Completion', 'Before Completion',
];

/** bits: 长度 6 的 0/1 数组,自下而上 */
export function hexagramOf(bits) {
  const lower = TRIGRAMS.indexOf(bits.slice(0, 3).join(''));
  const upper = TRIGRAMS.indexOf(bits.slice(3, 6).join(''));
  const n = KING_WEN[upper][lower];
  return { n, zh: ZH[n - 1], en: EN[n - 1], sym: String.fromCodePoint(0x4dc0 + n - 1) };
}

/** 爻位名:初九 / 六二 / … / 上六 */
export function lineName(index, yang) {
  const num = yang ? '九' : '六';
  if (index === 0) return `初${num}`;
  if (index === 5) return `上${num}`;
  return `${num}${'二三四五'[index - 1]}`;
}
