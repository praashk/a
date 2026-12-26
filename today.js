'use strict';
const sessions = () => Store.all('session');
const minutesOn = d => Math.round(sessions().filter(s => s.date === d).reduce((a, s) => a + s.seconds, 0) / 60);
/* one missed day in each Sunday-to-Saturday week is a free rest day */
function streak(today = iso()) {
  const days = new Set(sessions().filter(s => s.seconds >= 60).map(s => s.date));
  if (!days.size) return 0;
  const first = [...days].sort()[0];
  const used = new Set();
  let n = 0;
  for (let d = today; d >= first; d = addDays(d, -1)) {
    if (days.has(d)) { n++; continue; }
    if (d === today) continue;
    const week = addDays(d, -weekday(d));
    if (used.has(week)) break;
    used.add(week);
  }
  return n;
}
const nextExam = () => Store.all('event').filter(e => e.kind === 'exam' && e.date >= iso()).sort((a, b) => a.date.localeCompare(b.date))[0];
function planTasks(today) {
  const prev = Store.get('log-' + addDays(today, -1));
  if (!prev || !prev.tomorrow) return;
  const id = 'plan-' + today;
  const day = Store.get('day-' + today);
  if (!Store.get(id) && !(day && day.planDismissed)) Store.put({ id, type: 'task', date: today, text: prev.tomorrow, done: false, planned: true, created: 1 });
}
Views.today = main => {
  const t = iso(), id = 'day-' + t;
  const day = Store.get(id) || { id, type: 'day', date: t, goal: '', goalDone: false };
  planTasks(t);
  const tasks = Store.all('task').filter(x => x.date === t);
  const exam = nextExam();
  const due = Store.all('mistake').filter(m => !m.fixed && m.due <= t).length;
  const cards = Store.all('card').filter(c => c.due <= t).length;
  const setup = !S.subjects.length ? `<form class="card" id="setup"><h2>${T('Set up your study home')}</h2>
    <label class="f">${T('Class / level')}<input name="cls" placeholder="${T('e.g. Class 12 Science')}"></label>
    <label class="f">${T('Subjects, separated by commas')}<input name="subs" required placeholder="${T('e.g. Physics, Maths, English')}"></label>
    <button class="primary">${T('Save')}</button></form>` : '';
  main.innerHTML = `
  <div><h1>${bsText(t)}</h1><p class="muted">${adText(t)}${S.cls ? ' · ' + esc(S.cls) : ''}</p></div>
  ${setup}
  <div class="card"><label class="f" for="goal">${T('What is your ONE main goal today?')}</label>
    <div class="row"><input type="checkbox" id="gdone" ${day.goalDone ? 'checked' : ''} aria-label="${T('Goal done')}"><input class="grow ${day.goalDone ? 'done' : ''}" id="goal" style="flex:1;width:auto" value="${esc(day.goal)}" maxlength="140"></div></div>
  <button class="primary big" id="start">▶ ${T('Start Focus')}</button>
  <div class="stats"><div><strong>${num(minutesOn(t))}</strong><span>${T('minutes today')}</span></div>
    <div><strong>${num(streak())}</strong><span>${T('day streak')}</span></div>
    <div><strong>${exam ? num(diffDays(t, exam.date)) : '–'}</strong><span>${exam ? T('days to {x}', { x: esc(exam.title) }) : T('no exam added')}</span></div></div>
  <div class="card"><h2>${T('Top 3 tasks')}</h2><div class="list">${tasks.map(x => `<div class="item">
      <input type="checkbox" data-t="${esc(x.id)}" ${x.done ? 'checked' : ''} aria-label="${T('Done')}">
      <span class="grow ${x.done ? 'done' : ''}">${esc(x.text)}${x.planned ? ` <small class="muted">· ${T('planned yesterday')}</small>` : ''}</span>
      <button class="ghost" data-rm="${esc(x.id)}" aria-label="${T('Delete')}">✕</button></div>`).join('')}</div>
    ${tasks.length < 3 ? `<form class="row" id="addt"><input style="flex:1;width:auto" name="text" placeholder="${T('Add a task')}" required><button>${T('Add')}</button></form>` : ''}</div>
  ${due || cards ? `<p class="row">${due ? `<a class="btn" href="#mistakes/review">📕 ${T('{n} mistakes to retry', { n: num(due) })}</a>` : ''}${cards ? `<a class="btn" href="#tools/cards">🃏 ${T('{n} cards due', { n: num(cards) })}</a>` : ''}</p>` : ''}`;
  const save = () => Store.put(day);
  on(main, '#goal', el => { day.goal = el.value; save(); }, 'input');
  on(main, '#gdone', el => { day.goalDone = el.checked; save(); $('#goal', main).classList.toggle('done', el.checked); }, 'change');
  on(main, '#start', () => go('focus'));
  on(main, '[data-t]', async el => { const x = Store.get(el.dataset.t); x.done = el.checked; await Store.put(x); render(); }, 'change');
  on(main, '[data-rm]', async el => { if (el.dataset.rm.startsWith('plan-')) { day.planDismissed = true; await save(); } await Store.del(el.dataset.rm); render(); });
  on(main, '#addt', async (f, e) => { e.preventDefault(); const text = f.elements.text.value.trim(); if (text) { await Store.put({ type: 'task', date: t, text, done: false }); render(); } }, 'submit');
  on(main, '#setup', async (f, e) => {
    e.preventDefault();
    S.cls = f.elements.cls.value.trim();
    S.subjects = [...new Set(f.elements.subs.value.split(/[,\n،]/).map(x => x.trim()).filter(Boolean))];
    await Store.put(S); render();
  }, 'submit');
};
