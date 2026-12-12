export const PATH_BUILDER_SCRIPT = `
(function(){
  "use strict";
  var TYPE_META = {
    topic:  { label:"📚 Topic / Lesson",      color:"var(--teal)"   },
    presentation: { label:"📽️ Presentation", color:"#ec4899"       },
    reading:{ label:"📖 Reading",             color:"var(--violet)" },
    video:  { label:"▶️ Video",               color:"#5aa9f2"       },
    task:   { label:"🔨 Task / Practical",    color:"var(--amber)"  },
    quiz:   { label:"🎯 Checkpoint / Quiz",   color:"var(--rose)"   },
    branch: { label:"🔀 Branch",              color:"#ffffff"       }
  };

  var canvas = document.getElementById('canvas');
  var wrap = document.getElementById('canvasWrap');
  var svg = document.getElementById('lines');
  var themeSelect = document.getElementById('themeSelect');
  
  var state = { nodes: {}, conns: {}, nextNodeId: 1, nextConnId: 1, selectedConn: null, isTeacherMode: true, theme: 'age11' };

  function applyTheme(themeName) {
    state.theme = themeName || 'age11';
    if (themeSelect) themeSelect.value = state.theme;
    document.body.className = (state.isTeacherMode ? '' : 'student-mode ') + 'theme-' + state.theme;
  }

  if (themeSelect) {
    themeSelect.addEventListener('change', function() {
      applyTheme(this.value);
      saveState();
    });
  }

  function uid(prefix, n){ return prefix + n; }

  function createNode(type, x, y, label, idParam, linkToBlockId){
    var id = idParam || uid('n', state.nextNodeId++);
    var meta = TYPE_META[type] || TYPE_META.topic;
    var node = { id:id, type:type, label: label || meta.label, x:x, y:y, linkToBlockId: linkToBlockId || null, completed: false };

    var el = document.createElement('div');
    el.className = 'node type-' + type + (node.linkToBlockId ? ' has-link' : '');
    el.dataset.id = id;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.innerHTML =
      (state.isTeacherMode ? '' : '<div class="tick-btn" title="Toggle complete"></div>') +
      '<div class="close-btn" title="Close">×</div>' +
      '<div class="type-tag"><span class="dot" style="background:' + meta.color + '"></span>' + meta.label + '</div>' +
      '<div class="node-view">' +
        '<div class="label" title="Click to view/link">' + escapeHtml(node.label) + '</div>' +
      '</div>' +
      '<div class="node-edit">' +
        '<textarea class="label-input" spellcheck="false" placeholder="Title/Description"></textarea>' +
        '<div class="edit-actions">' +
          '<button class="link-btn" title="Link Widget or External URL">🔗</button>' +
          '<button class="save-btn" title="Save changes">💾</button>' +
          '<button class="delete-btn" title="Delete Node">🗑️</button>' +
        '</div>' +
      '</div>' +
      '<div class="link-indicator" title="Has Link">🔗</div>' +
      '<div class="pin top"></div><div class="pin right"></div><div class="pin bottom"></div><div class="pin left"></div>';

    canvas.appendChild(el);
    node.el = el;
    state.nodes[id] = node;
    attachNodeHandlers(node);
    return node;
  }

  function escapeHtml(s){ var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  function attachNodeHandlers(node){
    var el = node.el;
    el.addEventListener('mouseover', function(e) {
      if (state.isTeacherMode) return;
      el.classList.add('highlight');
      Object.keys(state.conns).forEach(function(cid) {
        var conn = state.conns[cid];
        if (conn.from === node.id) {
          conn.pathEl.classList.add('highlight');
          state.nodes[conn.to]?.el.classList.add('highlight');
        }
      });
    });

    el.addEventListener('mouseout', function(e) {
      if (state.isTeacherMode) return;
      el.classList.remove('highlight');
      Object.keys(state.conns).forEach(function(cid) {
        var conn = state.conns[cid];
        conn.pathEl.classList.remove('highlight');
        state.nodes[conn.to]?.el.classList.remove('highlight');
      });
    });

    if (!state.isTeacherMode) {
      el.querySelector('.tick-btn').addEventListener('click', function(e) {
        e.stopPropagation();
        node.completed = !node.completed;
        const tickBtn = el.querySelector('.tick-btn');
        if (node.completed) {
          el.classList.add('completed');
          tickBtn.innerHTML = '✓';
        } else {
          el.classList.remove('completed');
          tickBtn.innerHTML = '';
        }
        saveStudentState();
      });
    }

    el.querySelector('.close-btn').addEventListener('click', function(e){
      if(!state.isTeacherMode) return;
      e.stopPropagation();
      el.classList.remove('editing');
    });

    var labelInput = el.querySelector('.label-input');
    var labelEl = el.querySelector('.label');
    var linkBtn = el.querySelector('.link-btn');
    var saveBtn = el.querySelector('.save-btn');
    var deleteBtn = el.querySelector('.delete-btn');

    labelInput.addEventListener('mousedown', function(e) { e.stopPropagation(); });
    linkBtn.addEventListener('mousedown', function(e) { e.stopPropagation(); });
    saveBtn.addEventListener('mousedown', function(e) { e.stopPropagation(); });
    deleteBtn.addEventListener('mousedown', function(e) { e.stopPropagation(); });

    el.addEventListener('click', function(e) {
      if (node.wasDragging) return;
      if (!state.isTeacherMode) {
        if (node.linkToBlockId) {
          window.parent.postMessage({ type: 'node_clicked', nodeId: node.id, linkToBlockId: node.linkToBlockId }, '*');
        }
        return;
      }
    });

    el.addEventListener('dblclick', function(e) {
      if (!state.isTeacherMode) return;
      if (e.target.classList.contains('pin') || e.target.classList.contains('close-btn') || el.classList.contains('editing') || e.target.closest('.node-edit')) return;
      
      e.stopPropagation();
      el.classList.add('editing');
      labelInput.value = node.label;
      labelInput.focus();
      redrawConnections();
    });

    saveBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      node.label = labelInput.value.trim() || TYPE_META[node.type].label;
      labelEl.innerHTML = escapeHtml(node.label);
      el.classList.remove('editing');
      saveState();
      redrawConnections();
    });

    deleteBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      deleteNode(node.id);
      saveState();
    });

    linkBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      window.parent.postMessage({ type: 'node_clicked', nodeId: node.id, linkToBlockId: node.linkToBlockId }, '*');
    });

    el.addEventListener('mousedown', function(e){
      if (e.target.closest('input, textarea, select, [contenteditable="true"], .no-drag')) {
        return; // let the browser handle text selection normally
      }
      if(e.target.classList.contains('pin') || e.target.classList.contains('close-btn') || e.target.closest('.node-edit')) return;
      node.wasDragging = false;
      e.preventDefault();
      var startMouseX = e.clientX, startMouseY = e.clientY;
      var startX = node.x, startY = node.y;
      el.classList.add('dragging');

      function onMove(ev){
        node.wasDragging = true;
        node.x = Math.max(0, startX + (ev.clientX - startMouseX));
        node.y = Math.max(0, startY + (ev.clientY - startMouseY));
        el.style.left = node.x + 'px';
        el.style.top = node.y + 'px';
        redrawConnections();
        updateCanvasSize();
      }
      function onUp(){
        el.classList.remove('dragging');
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        saveState();
      }
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    var pins = el.querySelectorAll('.pin');
    pins.forEach(function(pin){
      pin.addEventListener('mousedown', function(e){
        if(!state.isTeacherMode) return;
        e.stopPropagation(); e.preventDefault();
        var side = pin.classList.contains('top')?'top':pin.classList.contains('right')?'right':pin.classList.contains('bottom')?'bottom':'left';
        startConnectionDrag(node, side, e);
      });
    });
  }

  function deleteNode(id){
    var node = state.nodes[id];
    if(!node) return;
    node.el.remove();
    delete state.nodes[id];
    Object.keys(state.conns).forEach(function(cid){
      if(state.conns[cid].from === id || state.conns[cid].to === id) deleteConnection(cid);
    });
  }

  function pinPos(node, side){
    var w = node.el.offsetWidth, h = node.el.offsetHeight;
    if(side==='top') return {x:node.x+w/2, y:node.y};
    if(side==='bottom') return {x:node.x+w/2, y:node.y+h};
    if(side==='left') return {x:node.x, y:node.y+h/2};
    return {x:node.x+w, y:node.y+h/2};
  }

  function sideNormal(side){
    if(side==='top') return {x:0,y:-1}; if(side==='bottom') return {x:0,y:1};
    if(side==='left') return {x:-1,y:0}; return {x:1,y:0};
  }

  function pathBetween(p1, side1, p2, side2){
    var n1 = sideNormal(side1), n2 = sideNormal(side2);
    var dist = Math.max(60, Math.hypot(p2.x-p1.x, p2.y-p1.y) * 0.5);
    return 'M '+p1.x+' '+p1.y+' C '+(p1.x+n1.x*dist)+' '+(p1.y+n1.y*dist)+', '+(p2.x+n2.x*dist)+' '+(p2.y+n2.y*dist)+', '+p2.x+' '+p2.y;
  }

  var connecting = null;
  function startConnectionDrag(node, side, e){
    var p1 = pinPos(node, side);
    var tempPath = document.createElementNS('http://www.w3.org/2000/svg','path');
    tempPath.setAttribute('class','temp');
    svg.appendChild(tempPath);

    function onMove(ev){
      var r = canvas.getBoundingClientRect();
      tempPath.setAttribute('d', pathBetween(p1, side, {x:ev.clientX-r.left, y:ev.clientY-r.top}, {top:'bottom',bottom:'top',left:'right',right:'left'}[side]));
    }
    function onUp(ev){
      document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp);
      tempPath.remove();
      var target = document.elementFromPoint(ev.clientX, ev.clientY);
      var targetNodeEl = target ? target.closest('.node') : null;
      if(targetNodeEl){
        var targetId = targetNodeEl.dataset.id;
        if(targetId !== node.id){
          var tSide = 'left';
          if(target && target.classList.contains('pin')) tSide = target.classList.contains('top')?'top':target.classList.contains('right')?'right':target.classList.contains('bottom')?'bottom':'left';
          createConnection(node.id, side, targetId, tSide);
          saveState();
        }
      }
    }
    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
  }

  function createConnection(fromId, fromSide, toId, toSide, idParam, label){
    var id = idParam || uid('c', state.nextConnId++);
    var conn = { id:id, from:fromId, to:toId, fromSide:fromSide, toSide:toSide, label:label||'' };
    state.conns[id] = conn;

    var path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('class','conn'); path.setAttribute('marker-end','url(#arrow)');
    var glow = document.createElementNS('http://www.w3.org/2000/svg','path');
    glow.setAttribute('class','conn-glow');
    svg.appendChild(path); svg.appendChild(glow);
    conn.pathEl = path; conn.glowEl = glow;

    var labelEl = document.createElement('div');
    labelEl.className = 'conn-label'; labelEl.contentEditable = 'false'; labelEl.spellcheck = false;
    if(conn.label) labelEl.textContent = conn.label;
    canvas.appendChild(labelEl); conn.labelEl = labelEl;

    var delBtn = document.createElement('div');
    delBtn.className = 'conn-del'; delBtn.textContent = '×'; delBtn.style.display = 'none';
    canvas.appendChild(delBtn); conn.delEl = delBtn;

    path.addEventListener('click', function(e){ e.stopPropagation(); selectConnection(id); });
    labelEl.addEventListener('click', function(e){ e.stopPropagation(); selectConnection(id); });
    labelEl.addEventListener('dblclick', function(e){
      if(!state.isTeacherMode) return;
      e.stopPropagation(); labelEl.contentEditable = 'true'; labelEl.focus();
    });
    labelEl.addEventListener('blur', function(){
      if(!state.isTeacherMode) return;
      labelEl.contentEditable = 'false'; conn.label = labelEl.textContent.trim(); saveState();
    });
    delBtn.addEventListener('click', function(e){
      if(!state.isTeacherMode) return;
      e.stopPropagation(); deleteConnection(id); saveState();
    });

    redrawConnections();
    return conn;
  }

  function deleteConnection(id){
    var c = state.conns[id]; if(!c) return;
    c.pathEl.remove(); c.glowEl.remove(); c.labelEl.remove(); c.delEl.remove();
    delete state.conns[id];
  }

  function selectConnection(id){
    if(state.selectedConn && state.conns[state.selectedConn]){
      state.conns[state.selectedConn].pathEl.classList.remove('selected');
      state.conns[state.selectedConn].labelEl.classList.remove('selected');
    }
    state.selectedConn = id;
    var c = state.conns[id];
    c.pathEl.classList.add('selected'); c.labelEl.classList.add('selected');
  }

  document.addEventListener('keydown', function(e){
    if(!state.isTeacherMode) return;
    if((e.key === 'Delete' || e.key === 'Backspace') && state.selectedConn){
      if(document.activeElement && document.activeElement.isContentEditable) return;
      deleteConnection(state.selectedConn); saveState();
    }
  });

  canvas.addEventListener('click', function(){
    if(state.selectedConn && state.conns[state.selectedConn]){
      state.conns[state.selectedConn].pathEl.classList.remove('selected');
      state.conns[state.selectedConn].labelEl.classList.remove('selected');
    }
    state.selectedConn = null;
  });

  function redrawConnections(){
    Object.keys(state.conns).forEach(function(id){
      var c = state.conns[id];
      var n1 = state.nodes[c.from], n2 = state.nodes[c.to];
      if(!n1 || !n2) return;
      var d = pathBetween(pinPos(n1, c.fromSide), c.fromSide, pinPos(n2, c.toSide), c.toSide);
      c.pathEl.setAttribute('d', d); c.glowEl.setAttribute('d', d);
      var midX = (pinPos(n1, c.fromSide).x + pinPos(n2, c.toSide).x)/2;
      var midY = (pinPos(n1, c.fromSide).y + pinPos(n2, c.toSide).y)/2;
      c.labelEl.style.left = midX+'px'; c.labelEl.style.top = midY+'px';
      c.delEl.style.left = (midX+26)+'px'; c.delEl.style.top = (midY-14)+'px';
    });
  }

  canvas.addEventListener('mouseover', function(e){
    if(!state.isTeacherMode) return;
    var l = e.target.closest('.conn-label');
    if(l) Object.keys(state.conns).forEach(function(id){ state.conns[id].delEl.style.display = (state.conns[id].labelEl === l)?'flex':'none'; });
  });
  canvas.addEventListener('mouseout', function(e){
    var l = e.target.closest('.conn-label');
    if(l) Object.keys(state.conns).forEach(function(id){ state.conns[id].delEl.style.display = 'none'; });
  });

  document.querySelectorAll('.node-template').forEach(function(tpl){
    tpl.addEventListener('dragstart', function(e){
      if(!state.isTeacherMode) return;
      e.dataTransfer.setData('text/plain', tpl.dataset.type);
    });
  });
  wrap.addEventListener('dragover', function(e){ e.preventDefault(); });
  wrap.addEventListener('drop', function(e){
    if(!state.isTeacherMode) return;
    e.preventDefault();
    var type = e.dataTransfer.getData('text/plain'); if(!TYPE_META[type]) return;
    var r = canvas.getBoundingClientRect();
    createNode(type, Math.max(0, e.clientX-r.left-70), Math.max(0, e.clientY-r.top-24));
    updateCanvasSize();
    saveState();
  });

  // ByteShaw: a box drawn in the page (the frame is sandboxed, so confirm() never opened).
  function askConfirm(message, okLabel, onYes){
    var wrap = document.createElement('div');
    wrap.setAttribute('style','position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(15,35,66,.55);padding:16px;font-family:var(--font-body,inherit)');
    wrap.innerHTML = '<div role="dialog" aria-modal="true" style="max-width:380px;width:100%;background:var(--panel,#fff);color:var(--text,#1c2840);border:2px solid var(--line,#e7dcc8);border-radius:16px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.3)">'
      + '<p style="margin:0 0 16px;font-size:15px;line-height:1.5"></p>'
      + '<div style="display:flex;justify-content:flex-end;gap:8px">'
      + '<button type="button" data-no style="padding:8px 16px;border-radius:12px;border:2px solid var(--line,#e7dcc8);background:transparent;color:inherit;font-weight:800;cursor:pointer">Cancel</button>'
      + '<button type="button" data-yes style="padding:8px 16px;border-radius:12px;border:0;background:#e85d3f;color:#fff;font-weight:800;cursor:pointer"></button>'
      + '</div></div>';
    wrap.querySelector('p').textContent = message;
    wrap.querySelector('[data-yes]').textContent = okLabel;
    function close(){ document.removeEventListener('keydown', onKey, true); wrap.remove(); }
    function onKey(e){ if(e.key === 'Escape'){ e.preventDefault(); close(); } }
    wrap.querySelector('[data-no]').addEventListener('click', close);
    wrap.querySelector('[data-yes]').addEventListener('click', function(){ close(); onYes(); });
    wrap.addEventListener('mousedown', function(e){ if(e.target === wrap) close(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(wrap);
    wrap.querySelector('[data-yes]').focus();
  }

  document.getElementById('btnClear').addEventListener('click', function(){
    askConfirm('Clear the whole canvas?', 'Clear', function(){
      Object.keys(state.conns).forEach(deleteConnection);
      Object.keys(state.nodes).forEach(deleteNode);
      saveState();
    });
  });

  function updateCanvasSize() {
    var maxW = wrap.clientWidth;
    var maxH = wrap.clientHeight;
    Object.keys(state.nodes).forEach(function(id) {
      var n = state.nodes[id];
      if (n.x + 300 > maxW) maxW = n.x + 300;
      if (n.y + 200 > maxH) maxH = n.y + 200;
    });
    canvas.style.width = maxW + 'px';
    canvas.style.height = maxH + 'px';
  }

  function saveState(isStudentAction) {
    if (!state.isTeacherMode && !isStudentAction) return;
    var data = {
      theme: state.theme || 'age11',
      nodes: Object.keys(state.nodes).map(function(id){ var n=state.nodes[id]; return {id:n.id, type:n.type, label:n.label, x:n.x, y:n.y, linkToBlockId: n.linkToBlockId, completed: n.completed}; }),
      conns: Object.keys(state.conns).map(function(id){ var c=state.conns[id]; return {id:c.id, from:c.from, to:c.to, fromSide:c.fromSide, toSide:c.toSide, label:c.label}; })
    };
    window.parent.postMessage({ type: 'lp_save', data: data }, '*');
  }

  function saveStudentState() {
    saveState(true);
  }

  function loadData(data) {
    if (data && data.theme) {
      applyTheme(data.theme);
    } else {
      applyTheme('age11');
    }
    Object.keys(state.conns).forEach(deleteConnection);
    Object.keys(state.nodes).forEach(deleteNode);
    
    var maxN = 0, maxC = 0;
    (data.nodes || []).forEach(function(n){
      var node = createNode(n.type, n.x, n.y, n.label, n.id, n.linkToBlockId);
      node.completed = !!n.completed;
      if (node.completed) {
        node.el.classList.add('completed');
        if (!state.isTeacherMode) node.el.querySelector('.tick-btn').innerHTML = '✓';
      }
      var num = parseInt(n.id.substring(1)); if(!isNaN(num) && num > maxN) maxN = num;
    });
    (data.conns || []).forEach(function(c){
      createConnection(c.from, c.fromSide, c.to, c.toSide, c.id, c.label);
      var num = parseInt(c.id.substring(1)); if(!isNaN(num) && num > maxC) maxC = num;
    });
    state.nextNodeId = maxN + 1;
    state.nextConnId = maxC + 1;
    updateCanvasSize();
  }

  var isReady = false;
  window.addEventListener('message', function(event) {
    if (!event.data || typeof event.data !== 'object') return;
    
    if (event.data.type === 'load_data') {
      isReady = true;
      state.isTeacherMode = event.data.isTeacherMode;
      loadData(event.data.data || {});
      applyTheme(state.theme);
    } else if (event.data.type === 'set_mode') {
      state.isTeacherMode = event.data.isTeacherMode;
      applyTheme(state.theme);
      redrawConnections(); // Update line interactions
    } else if (event.data.type === 'update_node_link') {
      var node = state.nodes[event.data.nodeId];
      if (node) {
        node.linkToBlockId = event.data.linkToBlockId;
        if (node.linkToBlockId) node.el.classList.add('has-link');
        else node.el.classList.remove('has-link');
        saveState();
      }
    }
  });

  // Poll parent until load_data is received to prevent race conditions during React mounts
  var readyInterval = setInterval(function() {
    if (isReady) {
      clearInterval(readyInterval);
    } else {
      window.parent.postMessage({ type: 'lp_ready' }, '*');
    }
  }, 50);

})();
`;
