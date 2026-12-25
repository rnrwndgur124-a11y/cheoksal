/* 원스토어 웹 게임(AI Games) 연결: 게임 코드보다 먼저 돈다. 원스토어 밖(그냥 브라우저)에서도 게임은 그대로 돈다.
   순서: createSDK → initializeAsync → setLoadingProgress → startGameAsync. 멈춤(pause)에는 그림과 소리를 모두 멈추고, 끝낼 때(exit) 저장한다. */
(() => { const CF = {"sdk": "https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js", "adRewarded": ""}, W = window, D = document; W.__ONE = 1; let sdk = null, IN = 0, done = 0, paused = 0;
  /* 그림 멈춤: requestAnimationFrame 을 감싸 두고, 멈춘 동안 모아 두었다가 돌아오면 잇는다 */
  const raf = W.requestAnimationFrame.bind(W); let q = []; W.requestAnimationFrame = f => raf(t => { if (paused) q.push(f); else f(t); });
  /* 소리 멈춤: 만들어지는 소리 통로를 모아 둔다 */
  const acs = [], AC = W.AudioContext || W.webkitAudioContext; if (AC) { const X = class extends AC { constructor(...a) { super(...a); acs.push(this); } }; W.AudioContext = X; if (W.webkitAudioContext) W.webkitAudioContext = X; }
  const live = new Set(), want = new Set(), p0 = HTMLMediaElement.prototype.play; const off = e => { if (e.target.paused || e.target.ended) live.delete(e.target); }; /* 끝나거나 멈춘 소리·영상은 바로 놓아 준다. 안 그러면 필살기 영상이 쓸 때마다 쌓여 폰이 뜨거워진다 */ const hold = m => { live.add(m); if (!m.__pdL) { m.__pdL = 1; for (const k of ['ended', 'pause', 'emptied', 'error']) m.addEventListener(k, off); } };
  HTMLMediaElement.prototype.play = function () { hold(this); if (paused) { want.add(this); return Promise.resolve(); } return p0.apply(this, arguments); };
  let sus = []; const stop = () => { if (paused) return; paused = 1; for (const a of live) if (!a.paused) { want.add(a); try { a.pause(); } catch (e) {} } sus = acs.filter(c => c.state === 'running'); sus.forEach(c => { try { c.suspend(); } catch (e) {} }); try { W.save && W.save(); } catch (e) {} };
  const go = () => { if (!paused) return; paused = 0; sus.forEach(c => { try { c.resume(); } catch (e) {} }); sus = []; for (const a of want) { try { hold(a); const r = p0.call(a); r && r.catch && r.catch(() => {}); } catch (e) {} } want.clear(); const L = q; q = []; L.forEach(f => W.requestAnimationFrame(f)); };
  W.__one = { stop, go, get paused() { return paused; } };
  /* 뒤로가기: 열린 창이 있으면 그 창만 닫는다(true). 없으면 원스토어 앱이 끝낼지 물어본다(false) */
  const CL = '[data-dkx],[data-dcl],[data-x],[data-pc],.pdpW,.mx,button.x,.pdXX', SEL = '#app > [id].on, body > [id].on, #app > .pdDk, body > .pdDk, #app > #pdPs, body > #pdPs, #app > .pane, body > .pane'; const tap = e => { const r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 1, isPrimary: true, pointerType: 'touch' }; try { e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); } catch (x) {} e.dispatchEvent(new MouseEvent('click', o)); }; const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width * r.height > innerWidth * innerHeight * .25 && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .05 && s.pointerEvents !== 'none'; }; const back = () => { try { const top = [...D.querySelectorAll(SEL)].map((e, i) => ({ e, i, z: +getComputedStyle(e).zIndex || 0 })).filter(o => seen(o.e) && o.e.querySelector(CL)).sort((p, q) => p.z - q.z || p.i - q.i).pop(); if (top) { tap(top.e.querySelector(CL)); return true; } } catch (e) {} return false; }; W.__one.back = back;
  /* 불러오는 정도 알림 → 첫 화면이 뜨면 시작 선언 */
  let prog = 5; const say = n => { prog = Math.max(prog, Math.min(100, Math.round(n))); if (IN && !done) try { sdk.setLoadingProgress(prog); } catch (e) {} };
  const tm = setInterval(() => { say(8 + Math.min(80, performance.getEntriesByType('resource').length * 1.6)); if (done) clearInterval(tm); }, 400);
  const begin = async () => { if (!IN || done || !W.__oneLoaded) return; say(100); for (let i = 0; i < 5 && !done; i++) { try { await sdk.startGameAsync(); done = 1; } catch (e) { console.log('startGame ' + ((e && e.reason) || e)); await new Promise(r => setTimeout(r, 800)); } } };
  addEventListener('load', () => setTimeout(() => { W.__oneLoaded = 1; begin(); }, 600));
  import(CF.sdk).then(async m => { sdk = W.__oneSdk = m.createSDK(); const on = (e, f) => { try { sdk.on(e, f); } catch (x) {} };
    on('pause', stop); on('resume', go); on('exit', () => { try { W.save && W.save(); } catch (e) {} }); try { sdk.onBackPressed && sdk.onBackPressed(back); } catch (e) {}
    for (let i = 0; i < 3 && !IN; i++) { try { const r = await sdk.initializeAsync(); if (r && r.err) { console.log('원스토어 밖에서 켜짐: ' + (r.err.reason || r.err)); return; } IN = 1; } catch (e) { console.log('init ' + ((e && e.reason) || e)); await new Promise(r => setTimeout(r, 700)); } }
    W.__one.IN = IN; if (IN) { say(prog); begin(); ads(); } }).catch(e => console.log('원스토어 연결 없음 ' + e));
  /* 보상형 광고: 끝까지 보고 원스토어가 보상을 확인해 준 때에만 준다. 보여 줄 광고가 없으면 막히지 않게 그냥 드린다 */
  const tell = t => { try { W.pdSay && W.pdSay(t, 2400); } catch (e) {} }, nap = ms => new Promise(r => setTimeout(r, ms));
  const has = k => { try { return !!(sdk && sdk.ads && sdk.ads.isSupported(k)); } catch (e) { return false; } }; let busy = 0;
  const ads = () => { if (CF.adRewarded && has('rewarded')) try { sdk.ads.loadRewarded({ placementId: CF.adRewarded }); } catch (e) {} };
  /* 결제: 아직 연결 전이라 물건만 보여 준다(누르면 「곧 열려요」, 돈은 나가지 않는다) */
  if (!W.AndroidPay) W.AndroidPay = { soon: 1, buy: () => tell('아직 살 수 없어요. 결제가 곧 열려요'), finish: () => {}, restore: () => {} };
  W.AndroidAds = { ready: () => true, show: id => { let end = 0; const fin = v => { if (end) return; end = 1; busy = 0; const c = W.__adCb && W.__adCb[id]; if (c) { delete W.__adCb[id]; c(v); } setTimeout(ads, 1500); };
    if (!IN || !CF.adRewarded || !has('rewarded')) { tell('지금은 볼 광고가 없어서 그냥 드려요'); fin(1); return; } if (busy) return; busy = 1; const requestId = 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    (async () => { let r; try { r = await sdk.ads.showRewardedAsync({ placementId: CF.adRewarded, requestId }); } catch (e) { r = { status: 'failed', reason: String((e && e.reason) || e) }; } const s = r && r.status;
      if (s === 'dismissed') { tell('광고를 끝까지 봐야 받을 수 있어요'); fin(0); return; }
      if (s !== 'rewarded') { if (/no_fill|not_supported|opt_out|timeout/.test(String(r && r.reason))) tell('지금은 볼 광고가 없어서 그냥 드려요'); else tell('광고를 불러오지 못해서 그냥 드려요'); fin(1); return; }
      if (!has('getRewardStatus')) { fin(1); return; }
      for (let i = 0; i < 24; i++) { try { const a = await sdk.ads.getRewardStatusAsync({ requestId }); if (a && a.status === 'received') { fin(1); return; } } catch (e) {} if (i === 1) tell('광고 보상을 확인하고 있어요'); await nap(1250); }
      tell('광고 보상이 확인되지 않았어요. 잠시 뒤 다시 봐 주세요'); fin(0); })(); } };
})();
