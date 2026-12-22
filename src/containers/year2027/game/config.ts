export type LevelId = "password" | "photo" | "spot" | "puzzle" | "word";

export const LEVEL_ORDER: LevelId[] = [
  "password",
  "photo",
  "spot",
  "puzzle",
  "word",
];

export const LEVEL_META: Record<
  LevelId,
  { index: number; title: string; subtitle: string; eyebrow: string; description: string }
> = {
  password: {
    index: 1,
    title: "生日密码锁",
    subtitle: "从那天开始",
    eyebrow: "第一道门",
    description: "门上刻着一行小字：把年份和那天合起来，才能打开以后。",
  },
  photo: {
    index: 2,
    title: "照片墙",
    subtitle: "四张照片，四段记忆",
    eyebrow: "第二道门",
    description: "墙上的照片被打乱了。把相同的两张翻出来，记忆会替你开门。",
  },
  spot: {
    index: 3,
    title: "找不同",
    subtitle: "细节里藏着答案",
    eyebrow: "第三道门",
    description: "两张看起来一样的照片，右边被悄悄动了手脚。找出 5 处不同。",
  },
  puzzle: {
    index: 4,
    title: "拼图碎片",
    subtitle: "把画面拼回原样",
    eyebrow: "第四道门",
    description: "画面碎成了九块。挪动碎片，让它回到最初完整的样子。",
  },
  word: {
    index: 5,
    title: "文字锁",
    subtitle: "写下你的答案",
    eyebrow: "最后一关",
    description: "最后一把锁不用钥匙，只需要四个字。它关于时间，也关于你。",
  },
};

export const PASSWORD = "990610";
export const BIRTH_YEAR_TEXT = "1999 年";
export const BIRTHDAY_TEXT = "6 月 10 日";

export const HINTS = [
  "密码不在一张卡片上。先找齐生日卡和那张旧照片的背面。",
  "六位数字：年份后两位 + 月份两位 + 日期两位。",
  `答案就是 ${PASSWORD}，试试看。`,
] as const;

export const SPOT_TARGETS = [
  { x: 18, y: 24, symbol: "♥", label: "多了一颗心" },
  { x: 48, y: 13, symbol: "✦", label: "多了一颗星" },
  { x: 73, y: 35, symbol: "✧", label: "多了一道光" },
  { x: 31, y: 64, symbol: "☾", label: "多了一弯月" },
  { x: 82, y: 73, symbol: "◎", label: "多了一个圈" },
] as const;

export const WORD_LOCK_ANSWER = "永远爱你";

export const WORD_CLUES = [
  "和「短暂」相反的那个字",
  "和「附近」相反的那个字",
  "放在心尖上的那个字",
  "这封信要交给的那个人",
] as const;

export const WORD_HINTS = [
  "四个字。前两个字关于时间和距离，后两个字关于心意。",
  "第一字是「永」，第二字是「远」。后两个字，你一定猜得到。",
  `完整答案是「${WORD_LOCK_ANSWER}」，照着写进去吧。`,
] as const;

export const CLUE_ITEMS = [
  {
    id: "birthday-card" as const,
    title: "生日卡",
    content: `${BIRTHDAY_TEXT} —— 密码的后四位藏在这里。`,
  },
  {
    id: "photo-back" as const,
    title: "旧照片背面",
    content: `${BIRTH_YEAR_TEXT} —— 密码的前两位，是这一年的后两位。`,
  },
  {
    id: "lock-note" as const,
    title: "门上的刻字",
    content: "“记住那天，就能打开以后。”",
  },
  {
    id: "photo-clue" as const,
    title: "照片墙的回执",
    content: "四张照片两两配对后，墙上留下了一张小纸条。",
  },
  {
    id: "spot-clue" as const,
    title: "五处不同",
    content: "那些多出来的小东西，像是有人偷偷留下的暗号。",
  },
  {
    id: "puzzle-clue" as const,
    title: "拼图背面的字",
    content: "“拼好之后，别忘了抬头看。”",
  },
  {
    id: "word-clue" as const,
    title: "文字锁的封条",
    content: `答案只有四个字：${WORD_LOCK_ANSWER}。`,
  },
];

export const INVENTORY_ITEMS = [
  { id: "heart-key" as const, title: "心形钥匙", content: "第一道门里掉出来的钥匙。" },
  { id: "photo-fragment" as const, title: "照片碎片", content: "照片墙配对成功后留下。" },
  { id: "magnifier" as const, title: "小放大镜", content: "找不同时捡到的，帮你看清细节。" },
  { id: "puzzle-piece" as const, title: "花束拼图块", content: "拼回原样后，它安静地躺在手心。" },
  { id: "word-seal" as const, title: "心意封印", content: "文字锁解开后化成的封印。" },
];

export const LETTER_TITLE = "写给 2027 的你";

export const LETTER_PARAGRAPHS = [
  "展信安。",
  "当你走到这里，说明你已经把五道门都打开了。别急，后面的故事还很长，我们慢慢来。",
  "2025 年，你刮开了一张卡片；2026 年，你拼好了一张图；2027 年，你翻过照片、找过不同、拼回花束，也写下了那四个字。",
  "愿你新的一岁依然被偏爱，依然会因为小事开心，也依然愿意相信：有人会把你的生日、你的喜好、你说过的每一句话，都认真记在心里。",
  "最后一道门，不用钥匙。只要你愿意，我们就一起推开。",
] as const;
