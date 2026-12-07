import React, { useRef, useEffect, useState } from 'react';
import { CurriculumBlock } from '../../../types';
import { X } from 'lucide-react';
import { LinkWidgetModal } from './LinkWidgetModal';
import { PATH_BUILDER_STYLES } from './learning-path/pathBuilderStyles';
import { PATH_BUILDER_SCRIPT } from './learning-path/pathBuilderScript';

interface LearningPathBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allBlocks?: CurriculumBlock[];
  getBlockPathInfo?: (blockId: string) => string | null;
}

export default function LearningPathBlock({ block, isTeacherMode, onUpdateBlock, allBlocks = [], getBlockPathInfo }: LearningPathBlockProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showLinker, setShowLinker] = useState(false);
  

  // Send initial state to iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      if (!event.data || typeof event.data !== 'object') return;
      
      if (event.data.type === 'lp_ready') {
        const data = block.learningPathData || { nodes: [], conns: [] };
        iframeRef.current?.contentWindow?.postMessage({
          type: 'load_data',
          data,
          isTeacherMode
        }, '*');
      } else if (event.data.type === 'lp_save') {
          onUpdateBlock({
            ...block,
            learningPathData: event.data.data
          });
        
      } else if (event.data.type === 'node_clicked') {
        const { nodeId, linkToBlockId } = event.data;
        if (isTeacherMode) {
          setSelectedNodeId(nodeId);
          setShowLinker(true);
        } else {
          // Student mode: open widget in full window
          if (linkToBlockId) {
            if (linkToBlockId.startsWith('http://') || linkToBlockId.startsWith('https://')) {
              window.open(linkToBlockId, '_blank');
            } else {
              // returnToBlockId/returnToTitle: same 'open-standalone-widget'
              // event CardContainerBlock.tsx uses for a deck card — without
              // it, closing whatever this node links to (a Lesson Plan
              // included) lands back on the bare curriculum dashboard
              // instead of returning to this Learning Path.
              const event = new CustomEvent('open-standalone-widget', {
                detail: { blockId: linkToBlockId, returnToBlockId: block.id, returnToTitle: block.title || 'Learning Path' }
              });
              window.dispatchEvent(event);
            }
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [block.id, block.learningPathData, isTeacherMode, onUpdateBlock, allBlocks]);

  // Update iframe when teacher mode changes
  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage({
      type: 'set_mode',
      isTeacherMode
    }, '*');
  }, [isTeacherMode]);

  const handleLinkSelect = (linkToBlockId: string) => {
    if (selectedNodeId) {
      iframeRef.current?.contentWindow?.postMessage({
        type: 'update_node_link',
        nodeId: selectedNodeId,
        linkToBlockId
      }, '*');
    }
    setShowLinker(false);
    setSelectedNodeId(null);
  };

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
${PATH_BUILDER_STYLES}
</style>
</head>
<body>
<div id="app">
  <header>
    <div class="brand">
      <span class="mark">PATH//BUILD</span>
      <h1>Learning Path</h1>
    </div>
    <div class="toolbar" id="toolbar">
      <div style="display:flex;align-items:center;gap:6px;margin-right:8px;">
        <span style="font-size:12px;font-weight:600;color:var(--text-dim);white-space:nowrap;">Age Group Theme:</span>
        <select id="themeSelect" class="tool-select">
          <option value="age11">🌈 Age 11 · Year 7 (Rainbow Pulse)</option>
          <option value="age12">🎮 Age 12 · Year 8 (Pixel Arcade & Comic)</option>
          <option value="age13">🧭 Age 13 · Year 9 (Adventure Quest & Map)</option>
          <option value="age14">🚀 Age 14 · Year 10 (Space Explorer & Lasers)</option>
          <option value="age15">⚡ Age 15 · Year 11 (Cyber Matrix & Neon)</option>
          <option value="age16">🎨 Age 16 · Year 12 (Modern Tech Studio)</option>
          <option value="age17">💼 Age 17 · Year 13 (Pro Dark Obsidian)</option>
          <option value="age18">🎓 Age 18 · Post-18 (Scholar Navy & Gold)</option>
        </select>
      </div>
      <button class="tool" id="btnClear">🗑 Clear</button>
    </div>
  </header>
  <main>
    <aside class="sidebar" id="sidebar">
      <h2>Node types</h2>
      <div class="node-template" draggable="true" data-type="topic"><span class="dot" style="background:var(--teal)"></span> 📚 Topic / Lesson</div>
      <div class="node-template" draggable="true" data-type="presentation"><span class="dot" style="background:#ec4899"></span> 📽️ Presentation</div>
      <div class="node-template" draggable="true" data-type="reading"><span class="dot" style="background:var(--violet)"></span> 📖 Reading</div>
      <div class="node-template" draggable="true" data-type="video"><span class="dot" style="background:#5aa9f2"></span> ▶️ Video</div>
      <div class="node-template" draggable="true" data-type="task"><span class="dot" style="background:var(--amber)"></span> 🔨 Task / Practical</div>
      <div class="node-template" draggable="true" data-type="quiz"><span class="dot" style="background:var(--rose)"></span> 🎯 Checkpoint / Quiz</div>
      <div class="node-template" draggable="true" data-type="branch"><span class="dot" style="background:#ffffff"></span> 🔀 Branch (decision)</div>
    </aside>
    <div class="canvas-wrap" id="canvasWrap">
      <div id="canvas">
        <svg id="lines"><defs>
          <marker id="arrow" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,6 L7,3 z" fill="var(--text-dim)"></path></marker>
          <marker id="arrowSel" markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L0,6 L7,3 z" fill="var(--amber)"></path></marker>
        </defs></svg>
      </div>
    </div>
  </main>
</div>

<script>
${PATH_BUILDER_SCRIPT}
</script>
</body>
</html>`;

  return (
    <div className="relative w-full bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-lg" style={{ height: '700px' }}>
      
      {/* Settings Panel for Teacher Mode (absolute overlay over iframe) */}
      {isTeacherMode && showLinker && selectedNodeId && (
        <LinkWidgetModal
          isOpen={true}
          onClose={() => {
            setShowLinker(false);
            setSelectedNodeId(null);
          }}
          title={"Node Widget Link"}
          allBlocks={allBlocks}
          currentBlockId={block.id}
          getBlockPathInfo={(id: string) => getBlockPathInfo?.(id) || ''}
          onLinkWidget={(blockId) => {
            handleLinkSelect(blockId);
          }}
          onAddUrl={(url) => {
            handleLinkSelect(url);
          }}
          alreadyLinkedBlockIds={[]}
        />
      )}

      <iframe
        ref={iframeRef}
        srcDoc={htmlContent}
        title="Learning Path Builder"
        className="w-full h-full border-none"
        sandbox="allow-scripts allow-downloads"
      />
    </div>
  );
}
