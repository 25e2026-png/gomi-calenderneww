// ゴミ出しルールのデータと計算（画面とは別にしてあるので、テストしやすい）

export const STORAGE_KEY = "garbage";

export const TYPES = [
  "燃えるごみ",
  "燃えないごみ",
  "資源ごみ",
  "プラスチック",
  "紙",
  "粗大ごみ",
];

// Date#getDay() と同じ並び（0 = 日曜）
export const DAY_NAMES = ["日", "月", "火", "水", "木", "金", "土"];

// "all" = 毎週、1〜5 = 第n週
export const WEEK_OPTIONS = [
  { value: "all", label: "毎週" },
  { value: "1", label: "第1" },
  { value: "2", label: "第2" },
  { value: "3", label: "第3" },
  { value: "4", label: "第4" },
  { value: "5", label: "第5" },
];

export const MEMO_MAX = 30;

export function weekLabel(week) {
  return WEEK_OPTIONS.find((w) => w.value === String(week))?.label ?? "";
}

// その月の「第何週」：日付 ÷ 7 を切り上げ（1〜7日=第1、8〜14日=第2 …）
export function weekOfMonth(date) {
  return Math.ceil(date.getDate() / 7);
}

// このルールは、その日に当たるか
export function ruleMatches(rule, date) {
  if (Number(rule.day) !== date.getDay()) return false;
  if (rule.week === "all") return true;
  return Number(rule.week) === weekOfMonth(date);
}

export function rulesForDate(rules, date) {
  return rules
    .filter((r) => ruleMatches(r, date))
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

// 入力チェック。問題がなければ空のオブジェクトを返す
export function validate(input) {
  const errors = {};
  if (!TYPES.includes(input.type)) errors.type = "ごみの種類を選んでください";
  if (input.day === "" || input.day == null || !(Number(input.day) >= 0 && Number(input.day) <= 6))
    errors.day = "曜日を選んでください";
  if (!WEEK_OPTIONS.some((w) => w.value === String(input.week)))
    errors.week = "第何週かを選んでください";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time || ""))
    errors.time = "出す時刻を入力してください（例：08:30）";
  const memo = input.memo || "";
  if ([...memo].length > MEMO_MAX)
    errors.memo = `メモは${MEMO_MAX}文字までです`;
  else if (/\d[\d\-\s]{8,}\d/.test(memo) || /@/.test(memo))
    errors.memo = "電話番号やメールアドレスなどの個人情報は書かないでください";
  return errors;
}

export function loadRules() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = JSON.parse(raw || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveRules(rules) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
    return true;
  } catch {
    return false;
  }
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// 一覧の並び：曜日 → 週 → 時刻
export function sortRules(rules) {
  const w = (r) => (r.week === "all" ? 0 : Number(r.week));
  return [...rules].sort(
    (a, b) => a.day - b.day || w(a) - w(b) || a.time.localeCompare(b.time)
  );
}
