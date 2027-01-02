/* 01-03 00:40 회장님 "대장간에서는 밖에 사냥터소리안들리게해": 대장간 창(#pdMs)이 열려 있거나 검을 두드려 탑으로 가는 동안(forge.js)에는
   밖에서 나는 싸움 소리(타격 · 스킬 · 요괴 · 동료 목소리)를 내지 않는다. 대장간 안에서 내는 소리(MV._qin)와 손으로 누른 단추 소리, 배경 음악은 그대로.
   싸움 · 보상은 아무것도 바뀌지 않고 소리만 막는다. 끄기 MV.QUIET = 0 */
(() => { 'use strict'; const W = window, D = document; let MV; try { MV = W.MV; if (!MV || W.__qt) return; } catch (e) { return; }
  const X = W.__qt = { n: 0, err: '' }; let ms = null;
  const on = X.on = () => { if (MV.QUIET === 0) return false; ms = ms || D.getElementById('pdMs'); if (ms && ms.classList.contains('on')) return true; return !!(W.__fg && W.__fg.live && W.__fg.live()); };
  /* 손가락으로 누르는 순간에 나는 소리 = 단추 소리 */ const tap = () => { const e = W.event; return !!(e && e.isTrusted && /^(pointer|mouse|touch|click|key)/.test(e.type)); };
  const mute = X.mute = () => !MV._qin && on() && !tap();
  /* 대장간을 열기 바로 전에 시작된 싸움 소리도 끊는다 */ const ring = []; let ri = 0; const keep = o => { ring[ri++ % 24] = o; };
  const hush = () => { for (const o of ring) try { if (!o) continue; if (o.pause) o.pause(); else o.stop(); } catch (e) {} ring.length = 0; ri = 0; };
  const B = W.AudioBufferSourceNode, O = W.OscillatorNode;
  if (B) { const s0 = B.prototype.start; B.prototype.start = function (...a) { try { if (!this.loop) { if (mute()) { X.n++; return s0.call(this, 0, this.buffer ? this.buffer.duration : 0, 0); } if (!MV._qin && !tap()) keep(this); } } catch (e) { X.err = String(e); } return s0.apply(this, a); }; }
  if (O) { const s1 = O.prototype.start, e1 = O.prototype.stop; O.prototype.start = function (...a) { let m = 0; try { m = mute(); } catch (e) {} if (!m) { if (!MV._qin && !tap()) keep(this); return s1.apply(this, a); } X.n++; this.__mq = 1; s1.call(this, 0); e1.call(this, 0); }; O.prototype.stop = function (...a) { if (this.__mq) return; return e1.apply(this, a); }; }
  { const p0 = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { try { if (this.tagName === 'AUDIO' && !this.loop) { if (mute()) { X.n++; return Promise.resolve(); } if (!MV._qin && !tap()) keep(this); } } catch (e) {} return p0.apply(this, arguments); }; }
  /* 밖의 소리가 안 소리의 「방금 냈음」 기록을 먼저 차지하지 않게, 부르는 자리에서 먼저 막는다 */ const wrap = () => { for (const k of ['bsfx', 'sx']) { const f = MV[k]; if (typeof f !== 'function' || f._qt) continue; const n = MV[k] = function () { if (mute()) { X.n++; return true; } return f.apply(this, arguments); }; Object.assign(n, f); n._qt = 1; } };
  wrap(); setTimeout(wrap, 2000); setTimeout(wrap, 7000);
  const watch = () => { ms = D.getElementById('pdMs'); const fg = D.getElementById('pdFg'); let was = false; const c = () => { const q = on(); if (q && !was) { const o = ring.slice(); if (o.length) hush(); } was = q; }; const m = new MutationObserver(c); for (const e of [ms, fg]) if (e) m.observe(e, { attributes: true, attributeFilter: ['class'] }); };
  watch();
})();
