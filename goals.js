(() => {
  'use strict';

  const key = 'standardbird.happytips.goals.v1';
  const empty = () => ({ format: 'standardbird-goals', version: 1, goals: [] });
  const pad = n => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const today = () => {
    const date = new Date();
    return iso(date.getFullYear(), date.getMonth() + 1, date.getDate());
  };
  // Keep calendar dates independent of UTC offsets and daylight saving changes.
  const serial = date => Date.parse(date + 'T00:00:00Z') / 86400000;
  const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  function addMonths(date, n) {
    const [y, m, d] = date.split('-').map(Number);
    const year = y + Math.floor((m - 1 + n) / 12);
    const month = (m - 1 + n) % 12 + 1;
    return iso(year, month, Math.min(d, lastDay(year, month)));
  }
  function validDate(date) {
    if (typeof date !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return false;
    const [y, m, d] = date.split('-').map(Number);
    return m >= 1 && m <= 12 && d >= 1 && d <= lastDay(y, m);
  }
  const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const validTitle = s => typeof s === 'string' && s.trim() && s.length <= 80 && !/[\u0000-\u001f\u007f]/.test(s);
  const validEntry = s => typeof s === 'string' && s.trim() && s.length <= 5000;
  const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const pretty = date => date.replaceAll('-', '/');

  function validate(data) {
    if (!object(data) || data.format !== 'standardbird-goals' || data.version !== 1 || !Array.isArray(data.goals)) throw Error();
    const ids = new Set();
    const now = today();
    const clean = empty();
    for (const g of data.goals) {
      if (!object(g) || typeof g.id !== 'string' || !/^[a-f0-9]{32}$/.test(g.id) || ids.has(g.id)
        || !validTitle(g.title) || !validDate(g.start) || g.start > now || typeof g.done !== 'boolean'
        || (g.end !== null && (!validDate(g.end) || g.end < addMonths(g.start, 3))) || !object(g.entries)) throw Error();
      ids.add(g.id);
      const entries = {};
      for (const [date, text] of Object.entries(g.entries)) {
        if (!validDate(date) || date < g.start || date > now || !validEntry(text)) throw Error();
        entries[date] = text;
      }
      clean.goals.push({ id: g.id, title: g.title, start: g.start, end: g.end, done: g.done, entries });
    }
    return clean;
  }
  const parse = raw => raw === null ? empty() : validate(JSON.parse(raw));
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  const remaining = g => g.end ? serial(g.end) - serial(today()) : Infinity;
  const due = g => !g.done && remaining(g) <= 7;
  const announceChange = () => window.dispatchEvent(new Event('goalschange'));
  window.goalsDueCount = () => {
    try { return parse(localStorage.getItem(key)).goals.filter(due).length; }
    catch { return 0; }
  };
  function countdown(g) {
    const days = remaining(g);
    if (g.done) return '已完成';
    if (!g.end) return '不設期限';
    if (days < 0) return `已過期 ${-days} 天`;
    return days === 0 ? '今天到期' : `剩 ${days} 天`;
  }
  function download(file, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
    a.download = file;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // RFC 5545 lines are folded at 75 octets, including continuation whitespace.
  function calendar(g) {
    const encoder = new TextEncoder();
    function fold(line) {
      let bytes = 0, result = '';
      for (const c of line) {
        const count = encoder.encode(c).length;
        if (bytes + count > 75) { result += '\r\n '; bytes = 1; }
        result += c;
        bytes += count;
      }
      return result;
    }
    const title = g.title.replace(/[\\,;]/g, c => '\\' + c);
    const date = g.end.replaceAll('-', '');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const alarm = trigger => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:' + trigger, 'DESCRIPTION:長期目標提醒｜' + title, 'END:VALARM'];
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Standard Bird Life//Happy Tips//ZH-TW',
      'BEGIN:VEVENT', 'UID:' + g.id + '@standardbird.local', 'DTSTAMP:' + stamp,
      'DTSTART:' + date + 'T090000', 'DTEND:' + date + 'T093000', 'SUMMARY:目標到期｜' + title,
      ...alarm('-P7D'), ...alarm('-P1D'), ...alarm('PT0S'), 'END:VEVENT', 'END:VCALENDAR', '']
      .map(fold).join('\r\n');
  }

  const flag = `<svg class="g-flag" viewBox="0 0 156 112" fill="none" stroke="currentColor" stroke-width="4"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 96Q32 65 64 82Q93 55 146 94Z" fill="currentColor"/>
    <path d="M70 79 56 12"/><path d="M56 16C87 -5 102 34 139 12L126 35L145 48C106 68 93 32 64 51Z" fill="var(--orange,#ff6923)"/>
    <path d="m83 24 2 4m14 0 2 4m-15 3q10 12 18 2" stroke-width="3.5"/>
    <path d="M15 45l16 6m-7-27 12 14m-24 26 17-3"/>
    <path d="M122 99q-34-1-37-7t-18-8" stroke="var(--paper,#fffaf0)" stroke-width="3" stroke-dasharray="5 7"/>
    <path d="M31 104h55m37 0h14" stroke-width="3"/>
  </svg>`;

  function editor(goal) {
    const start = goal ? goal.start : today();
    const end = goal ? goal.end : addMonths(start, 3);
    return `<form class="g-card g-editor" id="g-form" novalidate>
      <h2>${goal ? '編輯目標' : '新增目標'}</h2>
      <label for="g-title">想完成什麼事？</label>
      <input id="g-title" name="title" maxlength="80" value="${escape(goal?.title || '')}" required
        placeholder="例如，每週跑步兩次" autocomplete="off">
      <p class="g-label">從 ${pretty(start)} 開始</p>
      <div class="g-presets" role="group" aria-label="設定期限">
        ${[[3,'3 個月'], [6,'6 個月'], [12,'1 年'], [0,'不設期限']].map(([n,label]) =>
          `<button type="button" data-months="${n}" aria-pressed="${end === (n ? addMonths(start,n) : null)}">${label}</button>`).join('')}
      </div>
      <label for="g-end">預計完成日</label>
      <input id="g-end" name="end" type="date" min="${addMonths(start,3)}" value="${end || ''}" ${end ? 'required' : 'disabled'}>
      <p class="g-note" id="g-hint">${hint(!!end)}</p>
      <div class="g-actions">
        <button class="g-primary" type="submit">${goal ? '儲存變更' : '建立目標'}</button>
        <button type="button" data-act="cancel">取消</button>
        ${goal ? '<button type="button" class="g-danger" data-act="delete">刪除目標</button>' : ''}
      </div></form>`;
  }
  const hint = finite => finite
    ? '至少 3 個月，可自訂日期。到期前 7 天站內提醒。'
    : '隨時都可以回來設定完成日。';

  function journal(goals, g, date, limit) {
    const days = Object.keys(g.entries).sort().reverse();
    const existing = g.entries[date];
    const elapsed = serial(today()) - serial(g.start);
    const total = g.end ? serial(g.end) - serial(g.start) : 0;
    const otherDue = goals.filter(item => item.id !== g.id && due(item));
    return `<div class="g-bar">
        <select id="g-switch" aria-label="切換目標">${goals.map(item =>
          `<option value="${item.id}" ${item === g ? 'selected' : ''}>${escape(item.title)} · ${countdown(item)}</option>`).join('')}</select>
        <button type="button" data-act="add">＋ 新增目標</button>
      </div>
      ${otherDue.length ? `<button type="button" class="g-alert" data-act="next-due" data-id="${otherDue[0].id}">另有 ${otherDue.length} 個目標即將到期或已過期，前往查看</button>` : ''}
      <div class="g-grid">
        <section class="g-plan">
          <span class="g-tag" ${due(g) ? 'role="status"' : ''}>${countdown(g)}</span>
          <h2>${escape(g.title)}</h2>
          <p class="g-note">${pretty(g.start)} ${g.end ? '至 ' + pretty(g.end) : '開始'}</p>
          ${total && !g.done ? `<progress aria-label="已經過的天數" value="${Math.min(elapsed, total)}" max="${total}"></progress>` : ''}
          <p class="g-count">${days.length} 天日誌${!g.done ? '　·　第 ' + (elapsed + 1) + ' 天' : ''}</p>
          <div class="g-actions"><button type="button" data-act="edit">編輯目標</button>
          <button type="button" data-act="done">${g.done ? '重新開啟' : '標記完成'}</button></div>
          ${!g.done && g.end && remaining(g) >= 0 ?
            '<button type="button" class="g-calendar" data-act="ics">下載行事曆提醒</button><p class="g-note">匯入行事曆並開啟通知，設定到期前 7 天、前 1 天和當天上午 9 點提醒。更改目標後需手動更新行事曆。</p>' : ''}
        </section>
        <div>
          <form class="g-card" id="g-journal">
            <div class="g-date"><h2><label for="g-day">每日日誌</label></h2>
              <input type="date" id="g-day" value="${date}" min="${g.start}" max="${today()}" required></div>
            <textarea id="g-text" aria-label="日誌內容" rows="5" maxlength="5000" placeholder="今天往目標靠近了哪一步？" required>${escape(existing || '')}</textarea>
            <div class="g-actions">
              <button class="g-primary" type="submit">${existing ? '更新日誌' : '儲存日誌'}</button>
              ${date !== today() ? '<button type="button" data-act="today">回到今天</button>' : ''}
              ${existing ? '<button type="button" class="g-danger" data-act="remove">刪除這篇</button>' : ''}
            </div>
          </form>
          ${days.length ? `<section class="g-history">
            <h3>日誌回顧</h3>${days.slice(0, limit).map(day => `
              <button type="button" data-date="${day}" aria-label="查看或編輯 ${day} 的日誌">
                <time datetime="${day}">${pretty(day)}</time><span>${escape(g.entries[day])}</span>
              </button>`).join('')}
            ${days.length > limit ? '<button type="button" data-act="more">顯示更多日誌</button>' : ''}
          </section>` : ''}
        </div>
      </div>`;
  }

  let current, refresh, dirty = false, lastDaySeen = today();
  const warnLoss = () => !dirty || confirm('有尚未儲存的內容，確定要捨棄嗎？');
  window.addEventListener('beforeunload', event => {
    if (dirty) { event.preventDefault(); event.returnValue = true; }
  });
  const update = () => {
    lastDaySeen = today();
    if (current?.isConnected) refresh();
    announceChange();
  };
  window.addEventListener('storage', event => { if (!event.key || event.key === key) update(); });
  const checkDay = () => { if (today() !== lastDaySeen) update(); };
  document.addEventListener('visibilitychange', checkDay);
  setInterval(checkDay, 60000);

  window.renderGoals = function renderGoals(container) {
    // Keep the current form (including a journal draft) across in-app navigation.
    if (dirty && current) {
      container.replaceChildren(current);
      return;
    }
    const root = document.createElement('section');
    root.className = 'goals';
    container.replaceChildren(root);
    current = root;
    let raw, goals, mode, selected, day, limit, start, error;
    const $ = selector => root.querySelector(selector);
    const goal = () => goals.find(item => item.id === selected);
    function tell(text, alert = false) {
      const message = $('#g-message');
      message.textContent = text;
      message.classList.toggle('g-error', alert);
      if (text) message.scrollIntoView({ block: 'nearest' });
    }
    function load(id) {
      try {
        raw = localStorage.getItem(key);
        goals = parse(raw).goals;
        error = '';
      } catch {
        goals = [];
        error = '無法讀取本機資料。請檢查瀏覽器儲存權限，或先匯出原檔，再從備份還原。';
      }
      goals.sort((a, b) => Number(a.done) - Number(b.done) || remaining(a) - remaining(b));
      selected = goals.find(g => g.id === id)?.id || goals[0]?.id;
      mode = selected ? 'journal' : 'add';
      day = today();
      limit = 5;
    }
    function draw(message = '') {
      dirty = false;
      start = mode === 'edit' ? goal().start : today();
      root.innerHTML = `<div class="g-heading"><div><h1>長期目標</h1>
          <p>給自己一段時間，記下每天的小進步。</p></div>${flag}</div>
        <p id="g-message" role="status" aria-live="polite"></p>
        ${error ? '' : mode === 'journal' ? journal(goals, goal(), day, limit) : editor(mode === 'edit' ? goal() : null)}
        <footer class="g-backup"><p class="g-note">目標和日誌只存在這個瀏覽器。換機或清除資料前，記得下載備份並妥善保管。</p>
          <div class="g-actions">
            ${raw != null ? `<button type="button" data-act="export">${error ? '匯出原檔' : '下載備份'}</button>` : ''}
            <button type="button" data-act="import">還原備份</button>
            <input id="g-file" type="file" accept=".json,application/json" hidden>
          </div></footer>`;
      if (!goals.length) $('[data-act="cancel"]')?.remove();
      tell(error || message, !!error);
    }
    function save(next, id, message, date = today()) {
      try {
        if (localStorage.getItem(key) !== raw) {
          tell('其他分頁已更新資料。請先複製尚未儲存的文字，再重新整理。', true);
          return;
        }
        localStorage.setItem(key, JSON.stringify(validate({ ...empty(), goals: next })));
      } catch {
        tell('儲存失敗，請檢查日期、儲存權限與空間。原有資料已保留。', true);
        return;
      }
      load(id);
      day = date;
      draw(message);
      announceChange();
    }
    const replace = (g, message, date) => save(goals.map(item => item.id === g.id ? g : item), g.id, message, date);
    function selectDate(date) {
      if (!validDate(date) || date < goal().start || date > today()) {
        $('#g-day').value = day;
        tell('日誌日期需介於目標開始日與今天之間。', true);
        return;
      }
      if (!warnLoss()) {
        $('#g-day').value = day;
        return;
      }
      day = date;
      draw();
      $('#g-text').focus();
    }
    async function restore(file) {
      if (!file || !warnLoss()) return;
      try {
        if (file.size > 20 * 1024 * 1024) throw Error();
        const restored = validate(JSON.parse(await file.text())).goals;
        const logs = restored.reduce((n, g) => n + Object.keys(g.entries).length, 0);
        if (root.isConnected && confirm(`備份含 ${restored.length} 個目標、${logs} 篇日誌。還原會覆蓋目前資料，確定已另存需要的內容？`)) {
          save(restored, null, '已還原備份。');
        }
      } catch { tell('備份格式或日期有誤，或檔案大於 20 MB。原有資料已保留。', true); }
    }
    function preset(months) {
      const end = $('#g-end');
      if (months != null) {
        end.disabled = !months;
        end.required = !!months;
        end.value = months ? addMonths(start, months) : '';
        $('#g-hint').textContent = hint(!!months);
      }
      for (const button of root.querySelectorAll('[data-months]')) {
        const n = Number(button.dataset.months);
        button.setAttribute('aria-pressed', n ? end.value === addMonths(start,n) : end.disabled);
      }
      dirty = true;
    }
    root.addEventListener('input', e => {
      if (['g-text','g-title','g-end'].includes(e.target.id)) dirty = true;
      if (e.target.id === 'g-end') preset();
    });
    root.addEventListener('change', e => {
      const el = e.target;
      if (el.id === 'g-day') selectDate(el.value);
      if (el.id === 'g-switch') {
        if (!warnLoss()) { el.value = selected; return; }
        load(el.value);
        draw();
      }
      if (el.id === 'g-file') { restore(el.files[0]); el.value = ''; }
    });
    root.addEventListener('submit', e => {
      e.preventDefault();
      if (e.target.id === 'g-form') {
        const title = $('#g-title').value.trim();
        const end = $('#g-end').disabled ? null : $('#g-end').value;
        if (!validTitle(title)) { tell('請輸入 1 到 80 字的目標。', true); $('#g-title').focus(); return; }
        if (end !== null && (!validDate(end) || end < addMonths(start,3))) {
          tell(`請選擇 ${pretty(addMonths(start,3))} 當天或之後，或選「不設期限」。`, true);
          return;
        }
        if (mode === 'edit') replace({ ...goal(), title, end }, '已更新目標。');
        else {
          const id = uid();
          save([{ id, title, start, end, done: false, entries: {} }, ...goals], id, '目標已建立，寫下今天的第一步吧。');
        }
      } else if (e.target.id === 'g-journal') {
        const text = $('#g-text').value.trim();
        if (!validEntry(text)) { tell('請輸入 1 到 5,000 字的日誌。', true); return; }
        if ($('#g-day').value !== day) { tell('請重新選擇日誌日期。', true); return; }
        replace({ ...goal(), entries: { ...goal().entries, [day]: text } }, `已儲存 ${pretty(day)} 的日誌。`, day);
      }
    });
    root.addEventListener('click', e => {
      const button = e.target.closest('button[type="button"]');
      if (!button) return;
      const { act, months, date, id } = button.dataset;
      const g = goal();
      if (months != null) return preset(Number(months));
      if (date) return selectDate(date);
      if (act === 'export') return download(`快樂日誌-${today()}.json`, raw, 'application/json');
      if (act === 'import') return $('#g-file').click();
      if (act === 'ics') return download(`目標提醒-${g.end}.ics`, calendar(g), 'text/calendar');
      if (act === 'today') return selectDate(today());
      if (act === 'remove') {
        if (!confirm(`確定刪除 ${pretty(day)} 的日誌？`)) return;
        const entries = { ...g.entries };
        delete entries[day];
        return replace({ ...g, entries }, '已刪除日誌。', day);
      }
      if (act === 'delete') {
        if (confirm(`確定刪除「${g.title}」和其中 ${Object.keys(g.entries).length} 篇日誌？刪除後無法復原。`)) {
          save(goals.filter(item => item.id !== selected), null, '已刪除目標。');
        }
        return;
      }
      if (!warnLoss()) return;
      if (act === 'done') {
        if (confirm(`確定${g.done ? '重新開啟' : '完成'}「${g.title}」？日誌會保留。`)) {
          replace({ ...g, done: !g.done }, g.done ? '已重新開啟目標。' : '完成了！記得替自己慶祝。');
        }
        return;
      }
      if (act === 'next-due') load(id);
      if (act === 'add' || act === 'edit') mode = act;
      if (act === 'cancel') mode = 'journal';
      if (act === 'more') limit += 10;
      draw();
      if (mode !== 'journal') $('#g-title').focus();
    });
    refresh = () => {
      if (dirty) { tell('日期或其他分頁的資料有更新，請留意尚未儲存的內容。'); return; }
      load(selected);
      draw();
    };
    load();
    draw();
  };
})();
