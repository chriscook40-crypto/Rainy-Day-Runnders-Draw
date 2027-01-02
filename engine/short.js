// Turns the page upright (1080 x 1920) for YouTube Shorts: hook at the top, end card at the finish.
// YouTube covers the bottom fifth and the right edge with its own buttons, so words stay clear of both.
export function start(s) {
  document.body.classList.add('tall');
  document.head.insertAdjacentHTML('beforeend', `<style>
body.tall{width:1080px;height:1920px}
#hook,#endcard{position:absolute;z-index:9;font-family:Inter;text-align:center;text-wrap:balance}
#hook{left:50px;right:50px;top:150px;font-size:96px;line-height:1.02;letter-spacing:-.03em;-webkit-text-stroke:18px #0b0a24;paint-order:stroke fill}#hook b,#endcard b{color:#ffd400}
#endcard{inset:0;background:#0b0a24e0;padding:470px 80px 0}#endcard h1{font-size:128px;line-height:1.02;letter-spacing:-.03em;margin:0 0 50px}#endcard p{font-size:62px;line-height:1.2;margin:0 0 50px}#endcard div{display:inline-block;background:#ffd400;color:#0b0a24;border-radius:36px;padding:24px 44px;font-size:60px}
.tall #bar,.tall .pill{display:none!important}
.tall #card{top:420px;transform:scale(1.25);transform-origin:50% 0}.tall #ring{top:396px;transform:scale(1.25);transform-origin:50% 0}
.tall.up #card{top:150px}.tall.up #ring{top:126px}.tall .arrow{top:900px}.tall #LEFT{left:60px}.tall #RIGHT{right:60px}.tall #guide{left:50px;bottom:430px}
.tall.dance #now{left:50px;right:50px;top:400px;text-align:center;border:0;padding:12px 20px 18px}.tall.dance #now b{font-size:92px}
.tall.dance #clk,.tall.dance #easy2,.tall.dance #dots{display:none!important}.tall.dance #nxt{left:50px;bottom:430px}
.tall.dance #num{top:520px;font-size:820px}.tall.dance #hny{top:440px;font-size:200px}
</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="hook">${s.hook}</div><div id="endcard"><h1>${s.end[0]}</h1><p>${s.end[1]}</p><div>${s.end[2]}</div></div>`);
  const hook = document.getElementById('hook'), end = document.getElementById('endcard'), draw = window.draw;
  if (document.body.classList.contains('dance')) document.head.insertAdjacentHTML('beforeend', '<style>body.tall.dance>#hook,body.tall.dance>#endcard{display:block!important}body.tall.dance>#hook.off,body.tall.dance>#endcard.off{display:none!important}</style>');
  else document.head.insertAdjacentHTML('beforeend', '<style>.tall #hook.off,.tall #endcard.off{display:none}</style>');
  window.draw = t => { draw(t); const fin = t >= s.to - (s.endFor ?? 2.6); hook.className = fin || t >= (s.hookTo ?? 1e9) ? 'off' : ''; end.className = fin ? '' : 'off'; document.body.classList.toggle('up', !!s.cardUp && t >= s.hookTo); };
  window.draw(s.from); window.ready = true;
}
