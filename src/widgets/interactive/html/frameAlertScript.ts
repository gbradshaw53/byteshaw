/**
 * HTML lessons run in a sandboxed frame that can't use the site's dialogs, so a
 * lesson's alert() would show the browser's plain pop-up. This script (added to
 * every HTML lesson) shows alert() messages in a box in the site's colours and
 * font instead; messages queue, one at a time. alert() no longer pauses the
 * lesson's code, which lessons use only for messages. confirm() and prompt()
 * must answer straight away, so they stay the browser's own.
 */

/** The site's current colours (light or dark), read from the page the lesson is on. */
function siteColours() {
  const fallback = { card: '#ffffff', ink: '#1c2840', line: '#e7dcc8', teal: '#0e8a7b', tealDark: '#0a6b5e', muted: '#5c6475', font: 'system-ui, sans-serif' };
  if (typeof document === 'undefined') return fallback;
  const css = getComputedStyle(document.documentElement);
  const get = (name: string, or: string) => css.getPropertyValue(name).trim() || or;
  return {
    card: get('--color-card', fallback.card),
    ink: get('--color-ink', fallback.ink),
    line: get('--color-line', fallback.line),
    teal: get('--color-teal', fallback.teal),
    tealDark: get('--color-teal-dark', fallback.tealDark),
    muted: get('--color-muted', fallback.muted),
    font: getComputedStyle(document.body).fontFamily || fallback.font,
  };
}

export function frameAlertScript(): string {
  const c = JSON.stringify(siteColours()).replace(/</g, '\\u003c');
  return `<script data-byteshaw-alert>(function(){var C=${c},q=[],open=false;
function show(){if(open||!q.length||!document.body)return;open=true;var msg=q.shift();
var w=document.createElement('div');w.setAttribute('data-byteshaw-alert-box','');
w.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,35,66,.55);font-family:'+C.font;
var b=document.createElement('div');b.setAttribute('role','alertdialog');b.setAttribute('aria-modal','true');
b.style.cssText='box-sizing:border-box;max-width:420px;width:100%;background:'+C.card+';color:'+C.ink+';border:2px solid '+C.line+';border-radius:18px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.3);text-align:left';
var p=document.createElement('p');p.style.cssText='margin:0 0 18px;font-size:15px;line-height:1.55;white-space:pre-line;color:'+C.ink;p.textContent=msg;
var r=document.createElement('div');r.style.cssText='display:flex;justify-content:flex-end';
var ok=document.createElement('button');ok.type='button';ok.textContent='OK';
ok.style.cssText='min-height:44px;padding:8px 22px;border:0;border-radius:14px;background:'+C.teal+';color:#fff;font:800 15px '+C.font+';cursor:pointer;box-shadow:0 4px 0 '+C.tealDark;
function close(){document.removeEventListener('keydown',key,true);w.remove();open=false;setTimeout(show,0)}
function key(e){if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();close()}}
ok.addEventListener('click',close);document.addEventListener('keydown',key,true);
r.appendChild(ok);b.appendChild(p);b.appendChild(r);w.appendChild(b);document.body.appendChild(w);ok.focus()}
window.alert=function(m){q.push(m===undefined?'':String(m));if(document.body)show();else document.addEventListener('DOMContentLoaded',show)};
})();</script>`;
}
