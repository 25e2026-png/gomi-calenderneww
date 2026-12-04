import { useEffect, useState } from "react";
import {
  TYPES,
  DAY_NAMES,
  WEEK_OPTIONS,
  MEMO_MAX,
  weekLabel,
  weekOfMonth,
  rulesForDate,
  addDays,
  validate,
  loadRules,
  saveRules,
  newId,
  sortRules,
} from "./garbage.js";

const EMPTY_FORM = { type: "", day: "", week: "all", time: "08:30", memo: "" };

function dateText(d) {
  return `${d.getMonth() + 1}月${d.getDate()}日（${DAY_NAMES[d.getDay()]}）`;
}

function DayCard({ title, date, rules }) {
  const items = rulesForDate(rules, date);
  return (
    <section className="card">
      <h2>
        {title}　<span className="sub">{dateText(date)}・第{weekOfMonth(date)}週</span>
      </h2>
      {items.length === 0 ? (
        <p className="none">出すごみはありません</p>
      ) : (
        <ul className="today-list">
          {items.map((r) => (
            <li key={r.id}>
              <span className="big">{r.type}</span>
              <span className="time">{r.time} まで</span>
              {r.memo && <span className="memo">{r.memo}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function App() {
  const [rules, setRules] = useState(() => loadRules());
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setSaveFailed(!saveRules(rules));
  }, [rules]);

  const today = new Date();
  const tomorrow = addDays(today, 1);

  function change(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function submit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const rule = {
      id: editingId ?? newId(),
      type: form.type,
      day: Number(form.day),
      week: String(form.week),
      time: form.time,
      memo: form.memo.trim(),
    };
    setRules((list) =>
      editingId ? list.map((r) => (r.id === editingId ? rule : r)) : [...list, rule]
    );
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function edit(rule) {
    setEditingId(rule.id);
    setForm({
      type: rule.type,
      day: String(rule.day),
      week: String(rule.week),
      time: rule.time,
      memo: rule.memo,
    });
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  function remove(rule) {
    if (!window.confirm(`「${rule.type}（${weekLabel(rule.week)}${DAY_NAMES[rule.day]}曜日）」を本当に削除しますか？`))
      return;
    setRules((list) => list.filter((r) => r.id !== rule.id));
    if (editingId === rule.id) cancelEdit();
  }

  return (
    <main className="app">
      <h1>ゴミ出しカレンダー</h1>

      <DayCard title="今日" date={today} rules={rules} />
      <DayCard title="明日" date={tomorrow} rules={rules} />

      <section className="card">
        <h2>{editingId ? "ルールを編集する" : "ルールを登録する"}</h2>
        <form onSubmit={submit} noValidate>
          <label>
            ごみの種類
            <select name="type" value={form.type} onChange={change}>
              <option value="">選んでください</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.type && <span className="error">{errors.type}</span>}
          </label>

          <div className="row">
            <label>
              曜日
              <select name="day" value={form.day} onChange={change}>
                <option value="">選ぶ</option>
                {DAY_NAMES.map((n, i) => (
                  <option key={n} value={i}>{n}曜日</option>
                ))}
              </select>
              {errors.day && <span className="error">{errors.day}</span>}
            </label>
            <label>
              第何週
              <select name="week" value={form.week} onChange={change}>
                {WEEK_OPTIONS.map((w) => (
                  <option key={w.value} value={w.value}>{w.label}</option>
                ))}
              </select>
              {errors.week && <span className="error">{errors.week}</span>}
            </label>
          </div>

          <label>
            出す時刻（まで）
            <input type="time" name="time" value={form.time} onChange={change} />
            {errors.time && <span className="error">{errors.time}</span>}
          </label>

          <label>
            メモ（{MEMO_MAX}文字まで・個人情報は書かない）
            <input
              type="text"
              name="memo"
              value={form.memo}
              onChange={change}
              placeholder="例：ごみ置き場は1階"
            />
            <span className="count">{[...form.memo].length} / {MEMO_MAX}</span>
            {errors.memo && <span className="error">{errors.memo}</span>}
          </label>

          <div className="buttons">
            <button type="submit" className="primary">
              {editingId ? "更新する" : "登録する"}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit}>やめる</button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>登録したルール（{rules.length}件）</h2>
        {saveFailed && (
          <p className="error">このブラウザでは保存できませんでした。</p>
        )}
        {rules.length === 0 ? (
          <p className="none">まだ登録がありません。上のフォームから登録してください。</p>
        ) : (
          <ul className="rule-list">
            {sortRules(rules).map((r) => (
              <li key={r.id}>
                <div className="info">
                  <strong>{r.type}</strong>
                  <span>
                    {weekLabel(r.week)}{DAY_NAMES[r.day]}曜日　{r.time} まで
                  </span>
                  {r.memo && <span className="memo">{r.memo}</span>}
                </div>
                <div className="buttons">
                  <button type="button" onClick={() => edit(r)}>編集</button>
                  <button type="button" className="danger" onClick={() => remove(r)}>削除</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="note">
        データはこのブラウザの中だけに保存されます（ほかの端末では見えません）。
      </p>
    </main>
  );
}
