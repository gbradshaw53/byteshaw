// Split out of FlowchartTree.tsx (copied from CompshawV7) to keep files under 500 lines.
import React from 'react';
import { Plus, Trash2, Info } from 'lucide-react';
import { FlowBlock, InterpreterState, sanitizeVarName } from './evaluator';
import type { FlowchartTreeState } from './useFlowchartTree';
import { FlowchartTree } from './FlowchartTree';

export function FlowchartTreePartA({ s }: { s: FlowchartTreeState }) {
  const { blocks, parentBlockId, branch, align, shared, selectedBlockId, setSelectedBlockId, hoveredBlockId, setHoveredBlockId, validationErrors, interpreter, onDeleteBlock, renderConnector } = s;
  return (
    <>
      {blocks.map((block, index) => {
        const isSelected = selectedBlockId === block.id;
        const isActive = interpreter.activeBlockId === block.id;
        const errorMsg = validationErrors[block.id];

        let shapeStyle = '';
        let textDisplay = '';

        if (block.type === 'start') {
          shapeStyle = 'rounded-full bg-emerald-500 border-2 border-emerald-600 text-white font-black text-xs px-6 py-2 shadow-sm min-w-[80px] text-center';
          textDisplay = 'START';
        } else if (block.type === 'end') {
          shapeStyle = 'rounded-full bg-emerald-500 border-2 border-emerald-600 text-white font-black text-xs px-6 py-2 shadow-sm min-w-[80px] text-center';
          textDisplay = 'END';
        } else if (block.type === 'declare') {
          shapeStyle = 'rounded bg-purple-500 border-2 border-purple-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[140px] max-w-[200px] break-words';
          const arrStr = block.isArray ? `[${block.arraySize || '10'}]` : '';
          textDisplay = `Declare ${block.varType || 'Integer'} ${block.varName ? sanitizeVarName(block.varName) : 'x'}${arrStr}`;
        } else if (block.type === 'assign') {
          shapeStyle = 'rounded bg-blue-500 border-2 border-blue-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[140px] max-w-[200px] break-words';
          textDisplay = `${block.varName ? sanitizeVarName(block.varName) : 'x'} = ${block.expression || '0'}`;
        } else if (block.type === 'input') {
          shapeStyle = 'skew-x-[-15deg] bg-teal-500 border-2 border-teal-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[140px] max-w-[180px] break-words';
          textDisplay = `Input ${block.varName ? sanitizeVarName(block.varName) : 'x'}`;
        } else if (block.type === 'output') {
          shapeStyle = 'skew-x-[-15deg] bg-sky-500 border-2 border-sky-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[140px] max-w-[180px] break-words';
          textDisplay = `Output ${block.expression || '""'}`;
        } else if (block.type === 'if') {
          textDisplay = block.condition || 'x > 10';
        } else if (block.type === 'while') {
          textDisplay = block.condition || 'x < 5';
        } else if (block.type === 'for') {
          textDisplay = `${block.forVar ? sanitizeVarName(block.forVar) : 'i'}=${block.forStart || '1'}..${block.forEnd || '10'}`;
        } else if (block.type === 'call') {
          shapeStyle = 'rounded bg-indigo-500 border-2 border-indigo-600 text-white font-semibold text-xs px-5 py-3 shadow-sm text-center min-w-[140px] max-w-[200px] break-words border-double border-4';
          textDisplay = `Call ${block.subName || 'sub'}(${block.arguments || ''})`;
        }

        if (block.type === 'if') {
          return (
            <React.Fragment key={block.id}>
              {renderConnector(index, parentBlockId, branch)}

              <div className="flex flex-col items-center w-full my-1">
                {/* Reserves the diamond's own top half (56px, half its
                    h-28 box) in normal document flow, so the preceding
                    connector leads into empty space — the diamond itself
                    is positioned below, inside the row, anchored to the
                    TRUE midpoint between the two branch columns rather
                    than centred on the row as a whole (see why below).
                    Draws an actual line through that reserved space
                    (matching renderConnector's own line style) — without
                    it, the connector above just stopped and the diamond
                    appeared to float below a blank gap with nothing
                    visibly leading into it. */}
                <div className="flex justify-center" style={{ height: 56 }}>
                  <div className="w-0.5 h-full bg-slate-300 dark:bg-slate-700" />
                </div>

                {/* inline-flex (not w-full) so this whole branch row is only
                    as wide as its two columns actually need — previously
                    flex-1 columns inside a w-full row stretched to fill
                    the entire canvas width, pushing True/False (often just
                    one small block each) far apart even when the canvas
                    itself was much wider than the branches needed. The
                    closing bottom line below is nested in the same
                    shrink-wrapped wrapper so it matches this row's real
                    width instead of the outer canvas's. */}
                <div className="inline-flex flex-col items-center">
                  {/* items-stretch: both columns match the height of
                      whichever branch is TALLEST. Tried items-start
                      instead (each column only as tall as its own
                      content) to stop a short branch's border-l-2/
                      border-r-2 trailing on, empty, for hundreds of
                      pixels next to a much taller sibling — but that
                      just moved the confusion: the short branch now
                      stopped dead with nothing visible connecting it to
                      the merge bar far below, which read as "how does
                      this even reach the bottom?" just as much as the
                      long trailing border did. Restored stretch, but the
                      filler at the end of each column (below) draws ONE
                      plain line ending in a clear down-arrow — an
                      explicit "this converges here" marker instead of
                      either a mysterious gap or a bare border that
                      looked like a second, unexplained path. */}
                  <div className="flex items-stretch justify-center min-w-[300px] relative">
                    <div className="flex flex-col items-center min-w-[170px] pt-4 pb-2 mr-[56px] relative">
                      {/* The horizontal line only covers the RIGHT half of
                          this column (from its edge, where mr-[56px] meets
                          the diamond, in to the column's own centre) — not
                          border-t-2 spanning the column's FULL width like
                          before. Content below is centred (items-center),
                          so a full-width line overshot past that centre
                          point into empty space on the left, with its
                          arrowhead pointing at nothing rather than into the
                          branch's actual first block. w-1/2 + justify-end
                          stops exactly at the centre regardless of how wide
                          this column's own content grows. */}
                      <div className="absolute top-0 left-1/2 w-[calc(50%+56px)] border-t-2 border-slate-300">
                        <div className="absolute top-0 left-2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-b-[6px] border-r-[9px] border-t-transparent border-b-transparent border-r-slate-400 dark:border-r-slate-500 pointer-events-none" />
                      </div>
                      <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/50 mb-1 -mt-7 dark:bg-emerald-950/45 dark:text-emerald-400">True</span>
                      {/* No separate vertical "turn" line down the
                          column's own left edge any more (border-l-2,
                          removed) — with content centred in this column
                          rather than left-aligned, that edge line ran
                          the column's FULL height in parallel with the
                          actual flow (the centred connector below),
                          visibly bypassing the process block entirely
                          instead of leading into it. The first block's own
                          renderConnector call (inside FlowchartTree below)
                          already draws the real entry arrow, centred
                          exactly where the block itself sits. */}
                      <FlowchartTree blocks={block.thenBlocks || []} parentBlockId={block.id} branch="then" {...shared} />
                      {renderConnector(block.thenBlocks?.length || 0, block.id, 'then')}
                      {/* Fills whatever stretch space is left below a
                          shorter branch with one plain line and a
                          down-arrow, ending exactly level with the
                          taller sibling — this only ever adds height
                          when there IS leftover space (flex-1 collapses
                          to ~0 when the branch is already the taller
                          one), so a normal-sized branch looks unchanged.
                          relative + the merge corner nested INSIDE this
                          same box (not the outer column, tried and reverted
                          — see git history) so both the arrow and the
                          corner share the one reference point: bottom-0 of
                          THIS filler always lands exactly at the arrow's
                          own tip, regardless of how tall the filler ends up
                          (collapsed to min-h-[16px], or stretched full
                          height) — no separate padding/offset math to keep
                          in sync between two different boxes. */}
                      <div className="flex flex-col items-center flex-1 justify-end w-full pt-2 min-h-[16px] relative">
                        <div className="w-0.5 flex-1 bg-slate-300 dark:bg-slate-700" />
                        <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-slate-300 dark:border-t-slate-700" />
                        {/* Merge corner — turns right from the arrow's own
                            tip into the shared merge point, instead of the
                            old single line spanning the WHOLE row's width
                            with fixed edge insets that overshot past
                            whichever column's real content was narrower
                            than its own (possibly stretched) box. */}
                        <div className="absolute bottom-0 left-1/2 w-[calc(50%+56px)] border-b-2 border-slate-300 dark:border-slate-700" />
                      </div>
                    </div>

                    {/* Zero-width spacer sitting exactly between the two
                        columns no matter how much wider one branch's own
                        content is than the other's, e.g. a simple True
                        branch next to a False branch containing another
                        deeply-nested if. The diamond is centred on THIS
                        point instead of the row's overall width — the
                        row's own geometric centre only lines up with the
                        actual gap between columns when both are roughly
                        the same width, which nested branches routinely
                        aren't, and centring on it then dragged the
                        diamond far to whichever side had the wider
                        branch, re-creating the same "huge gap" bug this
                        component already had to fix once for while/for
                        loop bodies (see the align prop above) — this
                        was the same root cause showing up in a different
                        place: something narrow being centred inside a
                        box whose width was actually set by something
                        else, much wider, elsewhere in the layout. mr-56/
                        ml-56 on the columns above still reserve the
                        diamond's own full 112px clickable width (see the
                        click-interception bug this fixed previously) —
                        this spacer just anchors WHERE in that reserved
                        gap the diamond actually sits. */}
                    <div className="relative w-0 shrink-0">
                      <div
                        data-block-id={block.id}
                        onClick={() => setSelectedBlockId(block.id)}
                        onMouseEnter={() => setHoveredBlockId(block.id)}
                        onMouseLeave={() => setHoveredBlockId(null)}
                        className="cursor-pointer group absolute z-10 flex items-center justify-center w-28 h-28"
                        style={{ left: -56, top: -56 }}
                      >
                        {/* A rotated square always makes a symmetric (equal
                            width/height) diamond — clip-path draws the
                            actual diamond shape directly on a rectangle
                            instead, so making it wider than tall (w-28 h-16,
                            filling the unchanged w-28 h-28 bounding box's
                            own width — clip-path needs no diagonal overhang
                            margin the way a rotated square did) elongates
                            it properly, matching standard flowchart
                            decision-symbol proportions. */}
                        <div
                          className={`absolute w-28 h-16 shadow-md border-2 transition-all duration-300 ${
                            isActive
                              ? 'bg-amber-300 border-amber-600 scale-110 shadow-amber-200 shadow-lg animate-pulse'
                              : isSelected
                              ? 'bg-amber-300 border-indigo-600 ring-2 ring-indigo-400 ring-offset-2'
                              : 'bg-amber-400 border-amber-500 group-hover:bg-amber-300'
                          }`}
                          style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
                        />

                        {/* line-clamp-2, not truncate (single-line-only,
                            common condition text like "(i mod 3 = 0) and
                            ..." cut off almost immediately) — wraps onto a
                            second line before giving up and ellipsis-ing,
                            using much more of the now-wider diamond. */}
                        <span className="absolute z-10 text-[10px] font-black text-neutral-950 px-3 text-center leading-tight line-clamp-2 max-w-[108px]" style={{ color: '#0f172a' }}>
                          {textDisplay}
                        </span>

                        {errorMsg && (
                          <div className="absolute top-1 right-1 z-30 bg-red-500 text-white rounded-full p-0.5" title={errorMsg}>
                            <Info className="w-3.5 h-3.5" />
                          </div>
                        )}

                        {hoveredBlockId === block.id && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteBlock(block.id);
                            }}
                            className="flowchart-export-hide absolute -top-1.5 -left-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 cursor-pointer shadow-md z-30"
                            title="Delete symbol"
                          >
                            <Trash2 className="w-3 h-3 text-white" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-center min-w-[170px] pt-4 pb-2 ml-[56px] relative">
                      {/* Mirrors the True column's own fix above — the line
                          only covers the LEFT half of this column (from its
                          edge, where ml-[56px] meets the diamond, in to the
                          column's own centre), not the column's full width,
                          so it stops exactly where the centred content
                          actually is instead of overshooting into empty
                          space. No border-r-2 "bypass" line either — see
                          the True column's own comment for why. */}
                      <div className="absolute top-0 right-1/2 w-[calc(50%+56px)] border-t-2 border-slate-300">
                        <div className="absolute top-0 right-2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-b-[6px] border-l-[9px] border-t-transparent border-b-transparent border-l-slate-400 dark:border-l-slate-500 pointer-events-none" />
                      </div>
                      <span className="text-[9px] font-extrabold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-200/50 mb-1 -mt-7 dark:bg-red-950/45 dark:text-red-400">False</span>
                      <FlowchartTree blocks={block.elseBlocks || []} parentBlockId={block.id} branch="else" {...shared} />
                      {renderConnector(block.elseBlocks?.length || 0, block.id, 'else')}
                      <div className="flex flex-col items-center flex-1 justify-end w-full pt-2 min-h-[16px] relative">
                        <div className="w-0.5 flex-1 bg-slate-300 dark:bg-slate-700" />
                        <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-slate-300 dark:border-t-slate-700" />
                        {/* Mirrors the True column's own merge corner —
                            turns left into the shared merge point. */}
                        <div className="absolute bottom-0 right-1/2 w-[calc(50%+56px)] border-b-2 border-slate-300 dark:border-slate-700" />
                      </div>
                    </div>
                  </div>

                  {/* Merge point where the True/False branches rejoin — no
                      separate element needed here: each column now draws
                      its own corner (nested inside its filler box above,
                      sharing that same box's bottom-0 as the arrow tip) to
                      this shared centre point. */}
                </div>
              </div>
            </React.Fragment>
          );
        }

        if (block.type === 'while' || block.type === 'for') {
          const diamondBg = block.type === 'while' ? 'bg-amber-500 border-amber-600' : 'bg-orange-400 border-orange-500';
          // Only a for-loop's increment is implicit/derivable — a while
          // loop's own "increment", if any, is just an ordinary statement
          // already visible inside its body, so there's nothing accurate
          // to summarise on the loop-back arrow for it.
          const forIncrementLabel = block.type === 'for'
            ? `${sanitizeVarName(block.forVar || 'i')} ${block.forDirection === 'Decreasing' ? '−' : '+'}= ${block.forStep || '1'}`
            : null;

          return (
            <React.Fragment key={block.id}>
              {renderConnector(index, parentBlockId, branch)}

              <div className="flex flex-col items-center w-full my-1">
                {/* items-stretch (not items-start): makes the diamond
                    column the same height as the loop body column, so the
                    exit arrow below the diamond can fill the leftover
                    space and land level with wherever the body actually
                    ends — previously that space was just unused, and the
                    flow leaving the loop had no visible connector of its
                    own at all. */}
                <div className="flex items-stretch justify-center relative">
                  {/* LOOP-BACK ARROW — fixed geometry (not measured): the
                      diamond column is always exactly w-24 (96px) and the
                      body's entry connector always sits ml-4 (16px) past
                      it, so "diamond's top-centre" to "body's entry line"
                      is a constant 64px gap regardless of how wide the
                      body's own content grows, letting this be pure CSS/
                      SVG rather than needing ref-measured positions.
                      Arrowhead sits where the line leaves the body,
                      pointing up — reads as "the loop continues on from
                      here", not as the line re-entering the diamond. */}
                  <svg
                    className="absolute pointer-events-none text-indigo-300 dark:text-indigo-700"
                    style={{ top: -30, left: 48, width: 64, height: 30, overflow: 'visible' }}
                    viewBox="0 0 64 30"
                    fill="none"
                  >
                    <path d="M 64 30 L 64 6 L 0 6 L 0 26" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
                    <polygon points="64,20 60,28 68,28" fill="currentColor" />
                    {forIncrementLabel && (
                      <text x="32" y="3" textAnchor="middle" className="fill-indigo-500 dark:fill-indigo-400" style={{ fontSize: 7, fontWeight: 800 }}>
                        {forIncrementLabel}
                      </text>
                    )}
                  </svg>

                  <div className="flex flex-col items-center justify-between z-10">
                    <div
                      data-block-id={block.id}
                      onClick={() => setSelectedBlockId(block.id)}
                      onMouseEnter={() => setHoveredBlockId(block.id)}
                      onMouseLeave={() => setHoveredBlockId(null)}
                      className="cursor-pointer group relative flex items-center justify-center w-24 h-24 shrink-0"
                    >
                      {/* Same elongated clip-path diamond as the if-block's
                          own decision symbol above — w-24 h-14 fills this
                          unchanged w-24 h-24 bounding box's own width
                          (h-13 isn't a valid Tailwind spacing step). */}
                      <div
                        className={`absolute w-24 h-14 shadow-md border-2 transition-all duration-300 ${diamondBg} ${
                          isActive ? 'scale-110 shadow-lg animate-pulse' : isSelected ? 'ring-2 ring-indigo-400' : ''
                        }`}
                        style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
                      />
                      {/* line-clamp-2, not truncate — see the if-block's own
                          decision symbol above for why. */}
                      <span className="absolute z-10 text-[9px] font-black text-neutral-950 px-2 text-center leading-tight line-clamp-2 max-w-[88px]" style={{ color: '#0f172a' }}>
                        {textDisplay}
                      </span>
                      {errorMsg && (
                        <div className="absolute top-1 right-1 z-30 bg-red-500 text-white rounded-full p-0.5" title={errorMsg}>
                          <Info className="w-3.5 h-3.5" />
                        </div>
                      )}
                      {hoveredBlockId === block.id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteBlock(block.id);
                          }}
                          className="flowchart-export-hide absolute -top-1.5 -left-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 cursor-pointer shadow-md z-30"
                          title="Delete symbol"
                        >
                          <Trash2 className="w-3 h-3 text-white" />
                        </button>
                      )}
                    </div>

                    {/* EXIT ARROW — flex-1 line fills whatever space
                        items-stretch left below the diamond, so the
                        arrowhead always lands level with the loop body's
                        own bottom instead of a fixed (and usually wrong)
                        length. */}
                    <div className="flex flex-col items-center flex-1 justify-end pt-2 min-h-[16px]">
                      <div className="w-0.5 flex-1 bg-slate-300 dark:bg-slate-700" />
                      <span className="text-[8px] font-extrabold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-200/50 my-1 dark:bg-red-950/45 dark:text-red-400 whitespace-nowrap">Loop Ends</span>
                      <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[9px] border-l-transparent border-r-transparent border-t-slate-400 dark:border-t-slate-500" />
                    </div>
                  </div>

                  {/* items-start (not items-center): this column's own width
                      is set by its WIDEST descendant — a deeply nested
                      if/if/if branch inside the loop body can make it
                      hundreds of pixels wide. Centering the loop body's
                      first block within that width stranded it far from
                      the border-l-2 connector line, which is fixed to this
                      column's own left edge — reading as a huge, pointless
                      gap between the diamond and the loop body's actual
                      content. Left-aligning keeps the entry point flush
                      against the connector regardless of how wide the
                      body grows further down. */}
                  <div className="flex flex-col items-start pl-8 ml-4 border-l-2 border-dashed border-slate-300 rounded-bl-xl pt-2 pb-2 relative">
                    <span className="text-[9px] font-extrabold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200/50 mb-1 dark:bg-indigo-950/45 dark:text-indigo-400">Loop Body</span>
                    {/* top-12 (not top-1/2): matches half the diamond's own
                        h-24 height, so the arrowhead sits level with the
                        diamond regardless of how tall the loop body itself
                        grows — top-1/2 of THIS column meant the arrowhead
                        drifted down to the middle of the whole nested
                        chain instead of staying next to the diamond.
                        Points right (not down): flow travels rightward
                        from the diamond into the body at this exact spot,
                        not downward. */}
                    <div className="absolute left-[-9px] top-12 -translate-y-1/2 w-0 h-0 border-t-[6px] border-b-[6px] border-l-[9px] border-t-transparent border-b-transparent border-l-slate-400 dark:border-l-slate-500 pointer-events-none" />
                    <FlowchartTree blocks={block.bodyBlocks || []} parentBlockId={block.id} branch="body" align="start" {...shared} />
                    {renderConnector(block.bodyBlocks?.length || 0, block.id, 'body')}
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        }

        return (
          <React.Fragment key={block.id}>
            {renderConnector(index, parentBlockId, branch)}

            <div
              data-block-id={block.id}
              onClick={() => setSelectedBlockId(block.id)}
              onMouseEnter={() => setHoveredBlockId(block.id)}
              onMouseLeave={() => setHoveredBlockId(null)}
              className={`cursor-pointer transition-all duration-300 relative ${shapeStyle} ${
                isActive
                  ? 'scale-105 ring-4 ring-amber-400 ring-offset-2 animate-pulse shadow-xl'
                  : isSelected
                  ? 'ring-4 ring-indigo-500 ring-offset-2 scale-102 shadow-lg'
                  : 'hover:scale-103 hover:shadow-md'
              }`}
            >
              <div className={block.type === 'input' || block.type === 'output' ? 'skew-x-[15deg]' : ''}>
                {textDisplay}
              </div>

              {errorMsg && (
                <div className="absolute -top-1.5 -right-1.5 z-20 bg-red-500 text-white rounded-full p-0.5 animate-bounce shadow-md" title={errorMsg}>
                  <Info className="w-3.5 h-3.5" />
                </div>
              )}

              {hoveredBlockId === block.id && block.type !== 'start' && block.type !== 'end' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteBlock(block.id);
                  }}
                  className="flowchart-export-hide absolute -top-1.5 -left-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 cursor-pointer shadow-md z-30"
                  title="Delete symbol"
                >
                  <Trash2 className="w-3 h-3 text-white" />
                </button>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
}
