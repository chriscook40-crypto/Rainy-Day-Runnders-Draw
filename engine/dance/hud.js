import { MOVE, icon } from './moves.js';
export function createDanceHud(ep, R) {
  document.head.insertAdjacentHTML('beforeend', `<style>
body.dance>*:not(canvas):not(#dance){display:none!important}#dance{position:absolute;inset:0;font-family:Inter}
#dance>*{position:absolute}#now{left:70px;top:54px;background:#0b0a24d9;border-radius:36px;padding:16px 40px 20px;border-left:16px solid #ffd23c}
#now b{display:block;font-size:84px;line-height:1.05}#now i,#clk i,#nxt i{font-style:normal;font-size:34px;color:#ffd23c;display:block}
#clk{right:70px;top:54px;text-align:right;background:#0b0a24d9;border-radius:36px;padding:16px 36px 20px}#clk b{font-size:84px;line-height:1.05;font-variant-numeric:tabular-nums}
#nxt{left:70px;bottom:54px;width:300px;background:#0b0a24d9;border-radius:36px;text-align:center;padding:18px 14px 22px}#nxt svg{height:200px;display:block;margin:4px auto}#nxt b{font-size:38px;line-height:1.1;display:block}#nxt.soon{background:#c4176a;box-shadow:0 0 0 7px #fff}
#dots{right:70px;bottom:62px;display:flex;gap:16px}#dots i{width:34px;height:34px;border-radius:50%;background:#ffffff44}#dots i.on{background:#ffd23c}
#easy2{right:70px;bottom:116px;font-size:32px;background:#0b0a24b3;border-radius:20px;padding:8px 22px}
#big{inset:0;text-align:center;background:#0b0a24b8;padding:0 130px}#big h1{margin:150px 0 26px;font-size:150px;line-height:1;color:#ffd23c}#big h2{margin:0;font-size:68px;line-height:1.2}#big p{position:absolute;left:100px;right:100px;bottom:64px;margin:0;font-size:52px}
#big .row{display:flex;gap:34px;justify-content:center;margin-top:44px}#big .row div{width:250px;border:7px solid #fff;border-radius:34px;padding:12px 6px 16px;font-size:32px;line-height:1.1}#big .row svg{height:180px;display:block;margin:auto}
#num{left:0;right:0;top:120px;text-align:center;font-size:760px;line-height:1;color:#ffd23c;-webkit-text-stroke:18px #0b0a24;paint-order:stroke fill}
#hny{left:0;right:0;top:64px;text-align:center;font-size:178px;line-height:1;color:#ffd23c;-webkit-text-stroke:22px #0b0a24;paint-order:stroke fill}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="dance"><div id="now"></div><div id="clk"></div><div id="nxt"></div><div id="easy2">Easier: stay low and step side to side</div><div id="dots">${'<i></i>'.repeat(8)}</div><div id="big"></div><div id="num"></div><div id="hny">HAPPY NEW YEAR!</div></div>`);
  const $ = i => document.getElementById(i), show = (i, on) => { $(i).style.display = on ? '' : 'none'; }, last = {}, html = (i, h) => { if (last[i] !== h) $(i).innerHTML = last[i] = h; };
  const mmss = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  return (t, b) => {
    const s = R.slots.find(s => b >= s.from && b < s.to), c = R.cards.find(c => b >= c.from && b < c.to), left = R.midnight - t, party = left <= 0, n = R.slots.find(x => x.from > b), u = s ? b - s.from : 0;
    const count = c?.type === 'countdown', hny = party && left > -8, big = c && !count;
    show('num', count && left <= 10); if (count && left <= 10) { const f = left % 1 || 1; html('num', String(Math.ceil(left - 1e-6))); $('num').style.transform = `scale(${1 + .16 * Math.max(0, f - .8) / .2})`; }
    show('hny', hny); show('big', big || (count && left > 10));
    show('now', s && !hny); if (s) { const m = MOVE[s.move], fz = s.move === 'FREEZE' && u >= 8; html('now', `<i>${m.friends ? 'With your friends' : R.sections[s.section].name}</i><b>${fz ? 'Freeze!' : m.word}</b>`); }
    show('clk', s && !party); html('clk', `<i>Midnight in</i><b>${mmss(Math.ceil(Math.max(0, left)))}</b>`);
    const nx = s && n && n.from === s.to ? n : null; show('nxt', nx && u >= 7); $('nxt').className = nx && nx.from - b < 4 ? 'soon' : ''; if (nx) html('nxt', `<i style="color:#fff">${nx.from - b < 4 ? 'In ' + Math.ceil(nx.from - b) : 'Next'}</i>${icon(nx.move)}<b>${MOVE[nx.move].word}</b>`);
    show('dots', s && !hny); show('easy2', s && !hny); [...$('dots').children].forEach((d, i) => { d.className = i <= Math.floor(b % 8) ? 'on' : ''; });
    if (big || count) {
      const sec = R.sections[c.section], cards = l => `<div class="row">${[...new Set(l)].slice(0, 5).map(m => `<div>${icon(m)}${MOVE[m].word}</div>`).join('')}</div>`;
      if (c.type === 'intro') html('big', b < 18 ? `<h1>${ep.screenTitle}</h1><h2>${ep.mission}</h2><p>For perfect timing, press play at exactly 11:50pm</p>` : `<h1 style="margin-top:110px">Copy the dancers</h1><h2>They face you like a mirror</h2>${cards(R.sections[0].moves)}<p>Clear some space and move the drinks</p>`);
      if (c.type === 'break') html('big', `<h1 style="margin-top:110px">${sec.name}</h1><h2>${sec.story}</h2>${cards(sec.show ?? sec.moves)}<p>${sec.tip ?? 'Quick sip of water!'}</p>`);
      if (count) html('big', `<h1>Get ready to shout!</h1><h2>Everyone together, count down from 10</h2>`);
      if (c.type === 'end') html('big', `<h1>Happy New Year!</h1><h2>From all of us at Rainy Day Runners</h2><p>See you next year</p>`);
    }
  };
}
