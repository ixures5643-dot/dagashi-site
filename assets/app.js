/* =========================================================
   だがし処 ちょうちん堂 ｜ サイト制御
   ---------------------------------------------------------
   ★ここだけ書き換えれば、ページ全体の屋号・連絡先が変わります★
   ========================================================= */
const SHOP = {
  name:  'だがし処 ちょうちん堂',   // 屋号（フルネーム）
  title: 'ちょうちん堂',            // トップの大きい文字
  tel:   '000-0000-0000',           // ← 要差し替え
  mail:  'info@example.com',        // ← 要差し替え
  x:     'example',                 // ← 要差し替え（@は不要）
  ig:    'example'                  // ← 要差し替え（@は不要）
};

/* ───────── 都道府県 ───────── */
const PREFS = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];

/* ───────── 保存まわり ───────── */
const KEY = 'dagashi.schedule.v1';
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn('保存データの読み込みに失敗:', e); }
  return seed();                       // 初回はサンプルを表示（🗑ボタンで消せます）
};
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(gigs)); }
  catch (e) { msg('保存できませんでした（ブラウザの設定をご確認ください）', true); }
};

/* ───────── 日付ユーティリティ ───────── */
const DOW = ['日','月','火','水','木','金','土'];
const pad = n => String(n).padStart(2, '0');
const toStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
const shift = n => { const t = today(); t.setDate(t.getDate() + n); return toStr(t); };
const diffDays = s => Math.round((toDate(s) - today()) / 86400000);

/* ───────── 初期サンプル（消してかまいません） ───────── */
function seed() {
  return [
    { id: uid(), venue: 'イオンモール幕張新都心 夏の縁日まつり', pref: '千葉県', place: '1F グランドコート',
      start: shift(6),  end: shift(8),  open: '10:00', close: '19:00',
      note: 'くじ引き・型抜き・スーパーボールすくい全部やります。最終日は18時閉店。', cancel: false },
    { id: uid(), venue: 'ららぽーと○○ 昭和レトロ横丁', pref: '東京都', place: '3F イベントスペース',
      start: shift(20), end: '',        open: '11:00', close: '18:00',
      note: '駄菓子つめ放題は数量限定です。', cancel: false },
    { id: uid(), venue: '○○ショッピングプラザ 秋の収穫祭', pref: '埼玉県', place: '屋外 東側広場',
      start: shift(41), end: shift(42), open: '10:00', close: '17:00',
      note: '', cancel: false },
    { id: uid(), venue: '○○モール こどもの日フェア', pref: '神奈川県', place: '2F 吹き抜け前',
      start: shift(-14), end: shift(-13), open: '10:00', close: '18:00',
      note: 'たくさんのご来場ありがとうございました。', cancel: false },
    { id: uid(), venue: '△△ショッピングセンター 春の物産展', pref: '茨城県', place: '1F 正面入口横',
      start: shift(-35), end: '', open: '10:00', close: '18:00', note: '', cancel: false }
  ];
}
function uid() { return 'g' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }

/* ───────── 状態 ───────── */
let gigs = load();
let tab  = 'upcoming';

/* =========================================================
   画面の初期化
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  applyShop();
  buildPrefOptions();
  bindUI();
  render();
});

/* 屋号・連絡先をページへ流し込む */
function applyShop() {
  $$('[data-shop-name]').forEach(el => el.textContent = SHOP.name);
  const t = $('[data-shop-title]'); if (t) t.textContent = SHOP.title;
  document.title = `${SHOP.name} ｜ お祭り駄菓子屋・出店予定`;
  $('#year').textContent = new Date().getFullYear();

  const todoish = v => /^0{3}|example/i.test(v);   // 未差し替えの目印
  const set = (sel, text, href) => {
    const el = $(sel); if (!el) return;
    el.querySelector('b').textContent = todoish(text) ? `${text}（要設定）` : text;
    el.href = href;
    if (todoish(text)) el.classList.add('is-todo');
  };
  set('#cTel',  SHOP.tel,       'tel:' + SHOP.tel.replace(/[^\d+]/g, ''));
  set('#cMail', SHOP.mail,      'mailto:' + SHOP.mail);
  set('#cX',    '@' + SHOP.x,   'https://x.com/' + SHOP.x);
  set('#cIg',   '@' + SHOP.ig,  'https://www.instagram.com/' + SHOP.ig + '/');
}

function buildPrefOptions() {
  const form = $('#gigPref');
  form.innerHTML = '<option value="">（未設定）</option>' +
    PREFS.map(p => `<option value="${p}">${p}</option>`).join('');
}

/* 絞り込み用の都道府県リストは、登録済みのものだけ出す */
function refreshFilterPrefs() {
  const sel  = $('#filterPref');
  const keep = sel.value;
  const used = PREFS.filter(p => gigs.some(g => g.pref === p));
  sel.innerHTML = '<option value="">すべての地域</option>' +
    used.map(p => `<option value="${p}">${p}</option>`).join('');
  if (used.includes(keep)) sel.value = keep;
}

/* =========================================================
   イベント登録
   ========================================================= */
function bindUI() {
  // スマホのメニュー
  $('#burger').addEventListener('click', e => {
    const nav = $('.hd__nav');
    const open = nav.classList.toggle('is-open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });
  $$('.hd__nav a').forEach(a => a.addEventListener('click', () => $('.hd__nav').classList.remove('is-open')));

  // タブ
  $$('.sch__tab').forEach(btn => btn.addEventListener('click', () => {
    tab = btn.dataset.tab;
    $$('.sch__tab').forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    render();
  }));

  // 絞り込み
  $('#filterPref').addEventListener('change', render);
  $('#filterText').addEventListener('input', render);

  // 管理パネルの開閉
  $('#adminToggle').addEventListener('click', e => {
    const p = $('#admin');
    p.hidden = !p.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!p.hidden));
    e.currentTarget.textContent = p.hidden ? '🔧 店主用：出店予定を入力する' : '🔧 入力欄を閉じる';
    if (!p.hidden) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // 追加・更新
  $('#gigForm').addEventListener('submit', onSubmit);
  $('#gigReset').addEventListener('click', clearForm);

  // 道具箱
  $('#btnExport').addEventListener('click', exportJson);
  $('#fileImport').addEventListener('change', importJson);
  $('#btnPrint').addEventListener('click', () => window.print());
  $('#btnClear').addEventListener('click', () => {
    if (!confirm('登録した出店予定をすべて削除します。よろしいですか？\n（先に「JSONに書き出す」でバックアップできます）')) return;
    gigs = []; save(); render(); msg('すべて削除しました。');
  });
}

/* =========================================================
   追加・編集・削除
   ========================================================= */
function onSubmit(e) {
  e.preventDefault();
  const id    = $('#gigId').value;
  const start = $('#gigStart').value;
  let   end   = $('#gigEnd').value;

  if (end && end < start) { msg('終了日が開始日より前になっています。', true); return; }
  if (end === start) end = '';

  const data = {
    id: id || uid(),
    venue:  $('#gigVenue').value.trim(),
    pref:   $('#gigPref').value,
    place:  $('#gigPlace').value.trim(),
    start,
    end,
    open:   $('#gigOpen').value,
    close:  $('#gigClose').value,
    note:   $('#gigNote').value.trim(),
    cancel: $('#gigCancel').checked
  };

  if (id) {
    gigs = gigs.map(g => (g.id === id ? data : g));
    msg(`「${data.venue}」を更新しました。`);
  } else {
    gigs.push(data);
    msg(`「${data.venue}」を追加しました。`);
  }
  save(); clearForm(); render();

  // 追加したものが見えるタブへ自動で切り替え
  const goPast = isPast(data);
  if ((goPast && tab !== 'past') || (!goPast && tab !== 'upcoming')) {
    $(`.sch__tab[data-tab="${goPast ? 'past' : 'upcoming'}"]`).click();
  }
}

function editGig(id) {
  const g = gigs.find(x => x.id === id); if (!g) return;
  $('#gigId').value     = g.id;
  $('#gigVenue').value  = g.venue;
  $('#gigPref').value   = g.pref || '';
  $('#gigPlace').value  = g.place || '';
  $('#gigStart').value  = g.start;
  $('#gigEnd').value    = g.end || '';
  $('#gigOpen').value   = g.open || '';
  $('#gigClose').value  = g.close || '';
  $('#gigNote').value   = g.note || '';
  $('#gigCancel').checked = !!g.cancel;
  $('#gigSubmit').textContent = 'この内容で更新する';

  const p = $('#admin');
  if (p.hidden) $('#adminToggle').click();
  p.scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#gigVenue').focus();
  msg('編集中です。内容を直して「更新する」を押してください。');
}

function deleteGig(id) {
  const g = gigs.find(x => x.id === id); if (!g) return;
  if (!confirm(`「${g.venue}」を削除します。よろしいですか？`)) return;
  gigs = gigs.filter(x => x.id !== id);
  save(); render(); msg('削除しました。');
}

function clearForm() {
  $('#gigForm').reset();
  $('#gigId').value = '';
  $('#gigOpen').value  = '10:00';
  $('#gigClose').value = '18:00';
  $('#gigSubmit').textContent = 'この予定を追加する';
}

function msg(text, isErr = false) {
  const el = $('#adminMsg');
  el.textContent = text;
  el.classList.toggle('is-err', isErr);
  clearTimeout(msg._t);
  msg._t = setTimeout(() => { el.textContent = ''; }, 6000);
}

/* =========================================================
   表示
   ========================================================= */
const lastDay = g => g.end || g.start;
const isPast  = g => toDate(lastDay(g)) < today();
const isNow   = g => !g.cancel && toDate(g.start) <= today() && today() <= toDate(lastDay(g));

function render() {
  const pref = $('#filterPref') ? $('#filterPref').value : '';
  const q    = ($('#filterText') ? $('#filterText').value : '').trim().toLowerCase();

  const upcoming = gigs.filter(g => !isPast(g)).sort((a, b) => a.start.localeCompare(b.start));
  const past     = gigs.filter(isPast).sort((a, b) => b.start.localeCompare(a.start));
  $('#cntUpcoming').textContent = upcoming.length;
  $('#cntPast').textContent     = past.length;

  const list = (tab === 'past' ? past : upcoming).filter(g => {
    if (pref && g.pref !== pref) return false;
    if (q && !(`${g.venue} ${g.place || ''} ${g.pref || ''}`.toLowerCase().includes(q))) return false;
    return true;
  });

  $('#schList').innerHTML = list.map(card).join('');
  $('#schEmpty').hidden = list.length > 0;
  $('#schEmpty').textContent = tab === 'past'
    ? '該当する過去の出店はありません。'
    : '該当する出店予定はまだありません。';

  // カード内のボタン
  $$('#schList [data-edit]').forEach(b => b.addEventListener('click', () => editGig(b.dataset.edit)));
  $$('#schList [data-del]').forEach(b  => b.addEventListener('click', () => deleteGig(b.dataset.del)));
  $$('#schList [data-ics]').forEach(b  => b.addEventListener('click', () => downloadIcs(b.dataset.ics)));

  refreshFilterPrefs();
  renderHeroNext(upcoming);
}

function card(g) {
  const d    = toDate(g.start);
  const dow  = DOW[d.getDay()];
  const cls  = d.getDay() === 0 ? 'sun' : d.getDay() === 6 ? 'sat' : '';
  const past = isPast(g), now = isNow(g);
  const left = diffDays(g.start);

  let badge = '';
  if (g.cancel)        badge = '<span class="gig__badge badge--cancel">中止・延期</span>';
  else if (now)        badge = '<span class="gig__badge badge--now">開催中</span>';
  else if (past)       badge = '<span class="gig__badge badge--done">終了</span>';
  else if (left <= 7)  badge = `<span class="gig__badge badge--soon">あと${left}日</span>`;
  else                 badge = `<span class="gig__badge badge--soon" style="background:var(--ai)">あと${left}日</span>`;

  const range = g.end ? `<span class="gig__range">〜 ${toDate(g.end).getMonth() + 1}/${toDate(g.end).getDate()}</span>` : '';
  const meta  = [
    g.pref  ? `<span>${esc(g.pref)}</span>` : '',
    g.place ? `<span>${esc(g.place)}</span>` : '',
    (g.open && g.close) ? `<span>${g.open}〜${g.close}</span>` : ''
  ].join('');

  return `
  <article class="gig ${past ? 'gig--past' : ''} ${now ? 'gig--now' : ''} ${g.cancel ? 'gig--cancel' : ''}">
    <div class="gig__date">
      <span class="gig__month">${d.getFullYear()}年${d.getMonth() + 1}月</span>
      <span class="gig__day">${d.getDate()}</span>
      <span class="gig__dow ${cls}">${dow}曜</span>
      ${range}
    </div>
    <div class="gig__body">
      <h3 class="gig__venue">${esc(g.venue)}</h3>
      <p class="gig__meta">${meta || '<span>詳細は準備中</span>'}</p>
      ${g.note ? `<p class="gig__note">${esc(g.note)}</p>` : ''}
    </div>
    <div class="gig__side">
      ${badge}
      <div class="gig__acts">
        ${past || g.cancel ? '' : `<button type="button" data-ics="${g.id}">📅 予定に追加</button>`}
        <button type="button" data-edit="${g.id}">編集</button>
        <button type="button" data-del="${g.id}">削除</button>
      </div>
    </div>
  </article>`;
}

function renderHeroNext(upcoming) {
  const box  = $('#heroNext');
  const next = upcoming.find(g => !g.cancel);
  if (!next) { box.hidden = true; return; }

  const d    = toDate(next.start);
  const left = diffDays(next.start);
  $('#heroNextVenue').textContent = next.venue;
  $('#heroNextDate').textContent  =
    `${d.getMonth() + 1}月${d.getDate()}日(${DOW[d.getDay()]})` +
    (next.end ? ` 〜 ${toDate(next.end).getMonth() + 1}月${toDate(next.end).getDate()}日` : '') +
    (next.pref ? ` ／ ${next.pref}` : '');
  $('#heroNextCount').textContent =
    isNow(next) ? '開催中！' : left === 0 ? '本日！' : left === 1 ? '明日！' : `あと ${left} 日`;
  box.hidden = false;
}

const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* =========================================================
   書き出し・読み込み・カレンダー
   ========================================================= */
function download(name, text, mime) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportJson() {
  if (!gigs.length) { msg('書き出す予定がありません。', true); return; }
  download(`shutten-yotei-${toStr(new Date())}.json`, JSON.stringify(gigs, null, 2), 'application/json');
  msg('JSONを書き出しました。');
}

function importJson(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data)) throw new Error('形式が違います');
      const clean = data
        .filter(g => g && g.venue && /^\d{4}-\d{2}-\d{2}$/.test(g.start || ''))
        .map(g => ({
          id: g.id || uid(), venue: String(g.venue), pref: g.pref || '', place: g.place || '',
          start: g.start, end: g.end || '', open: g.open || '', close: g.close || '',
          note: g.note || '', cancel: !!g.cancel
        }));
      if (!clean.length) throw new Error('読み込める予定がありません');

      const replace = confirm(
        `${clean.length}件を読み込みます。\n\n【OK】いまの予定を置き換える\n【キャンセル】いまの予定に追加する`);
      if (replace) gigs = clean;
      else {
        const ids = new Set(gigs.map(g => g.id));
        gigs = gigs.concat(clean.map(g => (ids.has(g.id) ? { ...g, id: uid() } : g)));
      }
      save(); render();
      msg(`${clean.length}件を読み込みました。`);
    } catch (err) {
      msg('読み込めませんでした：' + err.message, true);
    }
    e.target.value = '';
  };
  reader.readAsText(file, 'utf-8');
}

/* 単発の .ics（カレンダーアプリ用） */
function downloadIcs(id) {
  const g = gigs.find(x => x.id === id); if (!g) return;
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const s = g.start.replace(/-/g, '');
  const endDate = toDate(g.end || g.start); endDate.setDate(endDate.getDate() + 1);   // DTENDは翌日
  const e = toStr(endDate).replace(/-/g, '');
  const esc2 = t => String(t).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');

  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//dagashi//schedule//JA', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${g.id}@dagashi`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${s}`,
    `DTEND;VALUE=DATE:${e}`,
    `SUMMARY:${esc2(SHOP.name + '｜' + g.venue)}`,
    `LOCATION:${esc2([g.pref, g.place].filter(Boolean).join(' '))}`,
    `DESCRIPTION:${esc2([(g.open && g.close) ? `${g.open}〜${g.close}` : '', g.note].filter(Boolean).join(' / '))}`,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');

  download(`${g.start}-${g.venue.slice(0, 20)}.ics`, body, 'text/calendar;charset=utf-8');
}
