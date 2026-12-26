/* 저장 지키기 ①: 게임보다 먼저 돈다. 저장이 사라졌거나 깨졌으면 폰 안에 따로 둔 사본으로 되살린 뒤 게임을 켠다.
   사본은 두 곳에 둔다: localStorage 「pd_bk」(바로 읽힘) · IndexedDB 「pdbk」(localStorage 가 통째로 지워졌을 때).
   이용자가 설정에서 「진행 상황 초기화」를 두 번 눌러 지운 때에는 되살리지 않고 사본도 지운다. */
/* 화면 맨 위 알림 한 줄. 게임의 알림(toast)은 화면을 깔끔하게 하려고 꺼 두어서, 꼭 봐야 하는 말은 이것으로 보인다 */
window.pdSay = (t, ms) => { const D = document; let e = D.getElementById('pdSay'); if (!e) { e = D.createElement('div'); e.id = 'pdSay'; e.style.cssText = 'position:fixed;left:50%;top:17%;transform:translate(-50%,-8px);z-index:2147483200;max-width:86vw;padding:9px 20px;border-radius:22px;background:rgba(24,20,24,.94);border:1px solid #c9a34a;color:#fff4d2;font-weight:800;font-size:15.5px;line-height:1.35;text-align:center;word-break:keep-all;pointer-events:none;opacity:0;transition:opacity .18s,transform .18s;box-shadow:0 4px 14px rgba(0,0,0,.5)'; (D.body || D.documentElement).appendChild(e); } const f = D.getElementById('pdGd'); if (f && !e.__f) { e.__f = 1; e.style.fontFamily = getComputedStyle(f).fontFamily; } e.textContent = t; e.style.opacity = 1; e.style.transform = 'translate(-50%,0)'; clearTimeout(e.__t); e.__t = setTimeout(() => { e.style.opacity = 0; e.style.transform = 'translate(-50%,-8px)'; }, ms || 2400); };
(() => {
  const W = window, L = W.localStorage, MAIN = 'bgy_save_v2', BK = 'pd_bk', own = k => k === BK || k === 'pd_dprc' || /^pd_bk/.test(k), mine = k => /^(bgy_|pd_)/.test(k) && !own(k);
  const S = W.__sav = { note: [], MAIN, BK };
  const ok = t => { if (!t) return null; try { const s = JSON.parse(t); return s && typeof s === 'object' && s.idle && typeof s.idle === 'object' ? s : null; } catch (e) { return null; } };
  const rank = s => s && s.idle ? (+s.idle.st || 0) * 1000 + Math.min(999, +s.idle.lv || 0) : -1;
  const pack = () => { const k = {}; for (let i = 0; i < L.length; i++) { const n = L.key(i); if (n && mine(n)) k[n] = L.getItem(n); } return { t: Date.now(), k }; };
  const put = p => { for (const n in p.k) if (mine(n)) L.setItem(n, p.k[n]); };
  const good = p => p && p.k && ok(p.k[MAIN]) ? p : null;
  /* IndexedDB: 이름표 now(1분마다) · d0(오늘 처음) · d1(어제) */
  let db0; const db = () => db0 || (db0 = new Promise((y, n) => { try { const r = indexedDB.open('pdbk', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); setTimeout(() => n('늦음'), 4000); } catch (e) { n(e); } }));
  const ig = k => db().then(d => new Promise((y, n) => { const q = d.transaction('s').objectStore('s').get(k); q.onsuccess = () => y(q.result); q.onerror = () => n(q.error); })), is = (k, v) => db().then(d => new Promise((y, n) => { const t = d.transaction('s', 'readwrite'); v === null ? t.objectStore('s').delete(k) : t.objectStore('s').put(v, k); t.oncomplete = () => y(1); t.onerror = () => n(t.error); }));
  Object.assign(S, { ok, rank, pack, put, good, ig, is, wipe: () => { L.removeItem(BK); return Promise.all(['now', 'd0', 'd1'].map(k => is(k, null))).catch(() => {}); } });
  const lock = () => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k) { if (this === L && (k === MAIN || k === BK)) return; return set.apply(this, arguments); }; };
  const raw = L.getItem(MAIN); let b = null; try { b = good(JSON.parse(L.getItem(BK) || 'null')); } catch (e) {}
  if (!ok(raw)) {
    if (b) { put(b); S.note.push('ls'); S.back = { t: b.t, how: 'ls' }; }
    else if (!sessionStorage.getItem('pd_bk_try')) { /* 폰 저장이 통째로 비었다: 다른 곳의 사본을 찾아보고, 있으면 넣고 한 번만 다시 켠다 */
      ig('now').then(async p => good(p) || good(await ig('d0')) || good(await ig('d1'))).then(p => { if (!p) return; const cur = ok(L.getItem(MAIN)); if (cur && rank(cur) > 3000) return; sessionStorage.setItem('pd_bk_try', '1'); S.stop = 1; S.swap(p); }).catch(() => {}); }
  }
  /* 불러오는 화면의 도움말 하나가 지금 단추 자리와 다르다 */
  let n = 0; const tm = setInterval(() => { const e = document.getElementById('pdStTip'); if (e && /왼쪽 아래 \+ 칸/.test(e.textContent)) e.textContent = e.textContent.replace('왼쪽 아래 + 칸', '오른쪽 아래 + 칸'); if (++n > 200) clearInterval(tm); }, 150);
  /* 다른 기록으로 갈아 끼우기: 넣은 다음 게임이 옛 기록을 덮어쓰지 못하게 막고 다시 켠다 */
  S.swap = p => { put(p); L.setItem(BK, JSON.stringify(p)); lock(); location.reload(); };
})();
/* 처음 켤 때: 필살기 영상(2.8MB)은 홈이 뜬 뒤에 받는다. 홈이 먼저 뜨게 하려고. 90초가 지나면 그냥 받는다 */
(() => { try { const F = window.fetch; if (!F) return; const t0 = Date.now(), ok = () => document.body && document.body.classList.contains('idle-on'); let up = 0; const wait = () => new Promise(r => { const t = setInterval(() => { if (ok() && !up) up = Date.now(); if ((up && Date.now() - up > 4000) || Date.now() - t0 > 90000) { clearInterval(t); r(); } }, 300); }); window.fetch = function (u, o) { try { if (/(^|\/)ult\/[\w-]+\.mp4/.test(typeof u === 'string' ? u : (u && u.url) || '')) { const me = this, a = arguments; return wait().then(() => F.apply(window, a)); } } catch (e) {} return F.apply(window, arguments); }; } catch (e) {} })();
