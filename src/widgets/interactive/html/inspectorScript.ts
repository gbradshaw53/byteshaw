/**
 * Click-to-highlight script injected into the HTML editor's live preview
 * (ported from CompshawV7's htmlAppInspectorScript.ts). Hovering outlines an
 * element; clicking tells the editor which element it was, without stopping
 * the page's own buttons and scripts from working.
 */
export const INSPECTOR_CLICK = 'BYTESHAW_INSPECTOR_CLICK';
export const INSPECTOR_TOGGLE = 'BYTESHAW_INSPECTOR_TOGGLE';

export interface InspectorClick {
  type: typeof INSPECTOR_CLICK;
  tag: string;
  id: string;
  className: string;
  directText: string;
  fullText: string;
  tagIndex: number;
}

export function buildInspectorScript(active: boolean): string {
  return `<script data-byteshaw-inspector>
(function () {
  var active = ${active ? 'true' : 'false'};
  var root = document.documentElement;
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;display:none;z-index:2147483646;pointer-events:none;border:2px solid #0e8a7b;background:rgba(14,138,123,.15);border-radius:4px';
  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;display:none;z-index:2147483647;pointer-events:none;background:#0e8a7b;color:#fff;font:bold 11px monospace;padding:3px 8px;border-radius:6px;box-shadow:0 6px 16px rgba(0,0,0,.35)';
  root.appendChild(box);
  root.appendChild(badge);
  function hide() { box.style.display = 'none'; badge.style.display = 'none'; }
  function skip(t) { return !t || t === root || t === document.body || t === box || t === badge || !t.tagName; }
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === '${INSPECTOR_TOGGLE}') { active = !!e.data.active; if (!active) hide(); }
  });
  document.addEventListener('mousemove', function (e) {
    if (!active) return;
    var t = e.target;
    if (skip(t)) { hide(); return; }
    var r = t.getBoundingClientRect();
    box.style.display = 'block';
    box.style.left = r.left + 'px'; box.style.top = r.top + 'px';
    box.style.width = r.width + 'px'; box.style.height = r.height + 'px';
    var cls = typeof t.className === 'string' && t.className.trim() ? '.' + t.className.trim().split(/\\s+/).slice(0, 2).join('.') : '';
    badge.textContent = '<' + t.tagName.toLowerCase() + (t.id ? '#' + t.id : '') + cls + '>  click to find in code';
    badge.style.display = 'block';
    badge.style.left = Math.max(6, r.left) + 'px';
    badge.style.top = Math.max(6, r.top - 26) + 'px';
  }, true);
  document.addEventListener('mouseleave', hide);
  document.addEventListener('click', function (e) {
    if (!active) return;
    var t = e.target;
    if (skip(t)) return;
    var direct = '';
    for (var i = 0; i < t.childNodes.length; i++) if (t.childNodes[i].nodeType === 3) direct += t.childNodes[i].textContent;
    var tag = t.tagName.toLowerCase();
    parent.postMessage({
      type: '${INSPECTOR_CLICK}',
      tag: tag,
      id: t.id || '',
      className: typeof t.className === 'string' ? t.className : '',
      directText: direct.trim().slice(0, 120),
      fullText: (t.textContent || '').trim().slice(0, 120),
      tagIndex: Array.prototype.indexOf.call(document.getElementsByTagName(tag), t)
    }, '*');
  }, true);
})();
</script>`;
}
