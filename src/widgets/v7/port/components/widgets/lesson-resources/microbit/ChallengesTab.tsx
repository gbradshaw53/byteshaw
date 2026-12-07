/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, ImagePlus, Trash2, Send, CheckCircle2, Users, X, Loader2 } from 'lucide-react';
import { MICROBIT_CHALLENGES, tutorialUrl, projectUrl, challengeKey, type ChallengeSubmission } from './microbitChallenges';
import { saveWidgetProgress, fetchWidgetProgress, fetchProgressForBlocks, type StudentProgressRecord } from '../../../../utils/widgetProgressSync';
import { safeLocalStorageGet } from '../../../../utils/safeStorage';
import { awardXpOnce } from '../../../../utils/studentXpOnce';
import { useMicroBitFullscreen } from './microbitFullscreen';

const userKey = () => (safeLocalStorageGet('cs_logged_in_user') || '').toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') || 'guest_student';
const localKey = (blockId: string) => `microbit-challenges-${blockId}-${userKey()}`;

/** Shrinks a screenshot so it stores comfortably (one small doc per challenge). */
function compressScreenshot(file: Blob, maxDim = 1200, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas not supported');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (e) { reject(e); } finally { URL.revokeObjectURL(url); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image')); };
    img.src = url;
  });
}

export function ChallengesTab({ blockId, isTeacherMode, onStudentScoreChange }: {
  blockId: string;
  isTeacherMode: boolean;
  onStudentScoreChange?: (points: number) => void;
}) {
  const [subs, setSubs] = useState<Record<string, ChallengeSubmission>>(() => {
    try { return JSON.parse(localStorage.getItem(localKey(blockId)) || '{}') || {}; } catch { return {}; }
  });
  const isFullscreen = useMicroBitFullscreen();
  const [activeId, setActiveId] = useState(MICROBIT_CHALLENGES[0].id);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const saveTimers = useRef<Record<string, number>>({});

  const active = MICROBIT_CHALLENGES.find((c) => c.id === activeId)!;
  const sub: ChallengeSubmission = subs[activeId] || { code: '', updatedAt: 0 };
  const doneCount = MICROBIT_CHALLENGES.filter((c) => subs[c.id]?.submittedAt).length;

  // Pull the server copy of each challenge; keep whichever is newer.
  useEffect(() => {
    let cancelled = false;
    Promise.all(MICROBIT_CHALLENGES.map(async (c) => ({ id: c.id, r: await fetchWidgetProgress(challengeKey(blockId, c.id)) })))
      .then((results) => {
        if (cancelled) return;
        setSubs((prev) => {
          const next = { ...prev };
          for (const { id, r } of results) {
            const d = r.data as ChallengeSubmission | null;
            if (d && typeof d === 'object' && r.savedAt > (prev[id]?.updatedAt || 0)) next[id] = d;
          }
          return next;
        });
      });
    return () => { cancelled = true; };
  }, [blockId]);

  const persist = (id: string, value: ChallengeSubmission, immediate = false) => {
    setSubs((prev) => {
      const next = { ...prev, [id]: value };
      try { localStorage.setItem(localKey(blockId), JSON.stringify(next)); } catch { /* storage full - server copy still saves */ }
      return next;
    });
    window.clearTimeout(saveTimers.current[id]);
    const send = () => saveWidgetProgress(challengeKey(blockId, id), value, value.updatedAt);
    if (immediate) send(); else saveTimers.current[id] = window.setTimeout(send, 1500);
  };

  const update = (patch: Partial<ChallengeSubmission>, immediate = false) =>
    persist(activeId, { ...sub, ...patch, updatedAt: Date.now() }, immediate);

  const addImage = async (file: Blob | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) { setMsg('That isn’t an image - try a .png or .jpg screenshot.'); return; }
    setBusy(true); setMsg(null);
    try { update({ screenshot: await compressScreenshot(file) }, true); }
    catch { setMsg('Couldn’t read that image - try saving the screenshot again.'); }
    finally { setBusy(false); }
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const item = Array.from(e.clipboardData.items).find((i) => i.type.startsWith('image/'));
    if (item) { e.preventDefault(); void addImage(item.getAsFile()); }
  };

  const submit = () => {
    if (!sub.screenshot || !sub.code.trim()) { setMsg('Add a screenshot and your code before submitting.'); return; }
    update({ submittedAt: Date.now() }, true);
    awardXpOnce(blockId, `microbit_challenge_${activeId}`, 5, onStudentScoreChange);
    setMsg('Submitted! ✅ Your teacher can now see this one.');
    const nextOpen = MICROBIT_CHALLENGES.find((c) => c.id !== activeId && !subs[c.id]?.submittedAt);
    if (nextOpen) window.setTimeout(() => { setActiveId(nextOpen.id); setMsg(null); }, 1400);
  };

  return (
    <div className="space-y-4" onPaste={onPaste}>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-lg font-black text-slate-900">MakeCode Challenges (Block Code)</h3>
          <p className="text-xs text-slate-600">
            Complete each tutorial in <a href="https://makecode.microbit.org/#" target="_blank" rel="noreferrer" className="font-bold text-fuchsia-700 underline">MakeCode</a>.
            For each one, add a screenshot and your code below.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-fuchsia-700 bg-fuchsia-100 px-3 py-1.5 rounded-full">{doneCount} / {MICROBIT_CHALLENGES.length} submitted</span>
          {isTeacherMode && (
            <button type="button" onClick={() => setReviewOpen(true)} className="inline-flex items-center gap-1.5 text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-full cursor-pointer">
              <Users className="w-3.5 h-3.5" /> Review class work
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Challenge list */}
        <div className={`${isFullscreen ? 'lg:col-span-3' : 'lg:col-span-4'} space-y-2`}>
          {MICROBIT_CHALLENGES.map((c, i) => {
            const s = subs[c.id];
            const status = s?.submittedAt ? 'done' : (s?.code || s?.screenshot) ? 'started' : 'todo';
            const sel = c.id === activeId;
            return (
              <button key={c.id} type="button" onClick={() => { setActiveId(c.id); setMsg(null); }}
                className={`w-full text-left p-3 rounded-2xl border-2 flex items-center gap-3 cursor-pointer transition-all ${sel ? 'bg-fuchsia-600 border-fuchsia-600 text-white shadow-md' : 'bg-white border-slate-200 hover:bg-fuchsia-50 text-slate-800'}`}>
                <span className="text-2xl">{c.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[10px] font-black uppercase ${sel ? 'text-fuchsia-100' : 'text-slate-400'}`}>Challenge {i + 1}</span>
                  <span className="block text-sm font-black">{c.title}</span>
                </span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${status === 'done' ? 'bg-emerald-100 text-emerald-700' : status === 'started' ? 'bg-amber-100 text-amber-700' : sel ? 'bg-fuchsia-700 text-fuchsia-100' : 'bg-slate-100 text-slate-500'}`}>
                  {status === 'done' ? '✓ Done' : status === 'started' ? 'Started' : 'To do'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active challenge */}
        <div className={`${isFullscreen ? 'lg:col-span-9' : 'lg:col-span-8'} bg-white border-2 border-fuchsia-200 rounded-3xl p-5 shadow-sm space-y-4`}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <h4 className="text-xl font-black text-slate-900">{active.emoji} {active.title}</h4>
              <p className="text-sm text-slate-600">{active.summary}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {active.uses.map((u) => <span key={u} className="text-[10px] font-bold font-mono bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-md">{u}</span>)}
              </div>
              {active.note && <p className="text-[11px] text-slate-500 mt-2">💡 {active.note}</p>}
            </div>
            <div className="flex flex-col gap-1.5 shrink-0">
              <a href={tutorialUrl(active.slug)} target="_blank" rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-black text-white bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:opacity-90 px-4 py-2 rounded-xl shadow">
                Open tutorial in MakeCode <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a href={projectUrl(active.slug)} target="_blank" rel="noreferrer" className="text-[11px] text-center font-bold text-slate-500 hover:text-fuchsia-700 underline">View project page</a>
            </div>
          </div>

          {/* Screenshot */}
          <div>
            <span className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">1. Screenshot of your finished blocks</span>
            {sub.screenshot ? (
              <div className="relative rounded-2xl border border-slate-200 bg-slate-50 p-2">
                <img src={sub.screenshot} alt={`${active.title} screenshot`} className={`${isFullscreen ? 'max-h-[50vh]' : 'max-h-[320px]'} mx-auto rounded-lg object-contain`} />
                <div className="absolute top-3 right-3 flex gap-1.5">
                  <button type="button" onClick={() => fileRef.current?.click()} className="text-[11px] font-bold bg-white/90 border border-slate-200 px-2 py-1 rounded-lg cursor-pointer hover:bg-white">Replace</button>
                  <button type="button" onClick={() => update({ screenshot: undefined }, true)} className="p-1.5 bg-white/90 border border-slate-200 rounded-lg cursor-pointer hover:bg-rose-50 text-rose-600" title="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void addImage(e.dataTransfer.files?.[0]); }}
                className="w-full flex flex-col items-center justify-center gap-1.5 py-8 rounded-2xl border-2 border-dashed border-fuchsia-300 bg-fuchsia-50/50 hover:bg-fuchsia-50 text-fuchsia-700 cursor-pointer">
                {busy ? <Loader2 className="w-6 h-6 animate-spin" /> : <ImagePlus className="w-6 h-6" />}
                <span className="text-sm font-black">Click to upload, drop an image, or paste (Ctrl+V)</span>
                <span className="text-[11px] text-slate-500">Tip: Windows + Shift + S takes a screenshot of part of the screen.</span>
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void addImage(e.target.files?.[0]); e.target.value = ''; }} />
          </div>

          {/* Code */}
          <div>
            <span className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">2. Your code</span>
            <p className="text-[11px] text-slate-500 mb-1.5">In MakeCode, switch from <b>Blocks</b> to <b>JavaScript</b> or <b>Python</b> at the top, select all the code, copy it and paste it here.</p>
            <textarea value={sub.code} onChange={(e) => update({ code: e.target.value })} rows={isFullscreen ? 16 : 8} spellCheck={false}
              placeholder={'basic.forever(function () {\n    basic.showIcon(IconNames.Heart)\n    ...\n})'}
              className="w-full font-mono text-xs bg-slate-950 text-emerald-300 rounded-xl p-3 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
            <b>⭐ Extension:</b> {active.extension}
          </div>

          {msg && <p className={`text-xs font-bold ${msg.startsWith('Submitted') ? 'text-emerald-700' : 'text-amber-700'}`}>{msg}</p>}

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px] text-slate-500">
              {sub.submittedAt ? `✓ Submitted ${new Date(sub.submittedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} - you can still edit and resubmit.` : 'Your work saves automatically as you go.'}
            </span>
            <button type="button" onClick={submit} disabled={busy}
              className="inline-flex items-center gap-1.5 text-sm font-black text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-5 py-2.5 rounded-xl shadow cursor-pointer">
              {sub.submittedAt ? <CheckCircle2 className="w-4 h-4" /> : <Send className="w-4 h-4" />} {sub.submittedAt ? 'Resubmit' : 'Submit challenge'}
            </button>
          </div>
        </div>
      </div>

      {reviewOpen && <ChallengesReview blockId={blockId} onClose={() => setReviewOpen(false)} />}
    </div>
  );
}

/** Staff view: every pupil's screenshots and code for the five challenges. */
function ChallengesReview({ blockId, onClose }: { blockId: string; onClose: () => void }) {
  const [rows, setRows] = useState<StudentProgressRecord[] | null>(null);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);

  useEffect(() => {
    fetchProgressForBlocks(MICROBIT_CHALLENGES.map((c) => challengeKey(blockId, c.id))).then(setRows);
  }, [blockId]);

  const students = new Map<string, { name: string; byChallenge: Record<string, ChallengeSubmission> }>();
  for (const r of rows || []) {
    const cid = r.blockId.split('__mbc_')[1];
    const entry = students.get(r.studentId) || { name: r.studentName, byChallenge: {} };
    if (r.data && typeof r.data === 'object') entry.byChallenge[cid] = r.data as ChallengeSubmission;
    students.set(r.studentId, entry);
  }
  const list = [...students.entries()].sort((a, b) => a[1].name.localeCompare(b[1].name));
  const sel = studentId ? students.get(studentId) : null;

  return (
    <div className="fixed inset-0 z-[100001] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
          <h3 className="text-base font-black text-slate-900">micro:bit challenges - class work</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {!rows ? <p className="text-sm text-slate-500 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</p>
            : !list.length ? <p className="text-sm text-slate-500">No pupil has saved any challenge work yet.</p>
              : !sel ? (
                <table className="w-full text-xs">
                  <thead><tr className="text-left text-slate-500">
                    <th className="py-1.5 pr-2">Pupil</th>
                    {MICROBIT_CHALLENGES.map((c) => <th key={c.id} className="py-1.5 px-1 text-center" title={c.title}>{c.emoji}<span className="hidden md:inline"> {c.title}</span></th>)}
                  </tr></thead>
                  <tbody>
                    {list.map(([id, s]) => (
                      <tr key={id} onClick={() => setStudentId(id)} className="border-t border-slate-100 hover:bg-fuchsia-50 cursor-pointer">
                        <td className="py-2 pr-2 font-bold text-slate-800">{s.name}</td>
                        {MICROBIT_CHALLENGES.map((c) => {
                          const x = s.byChallenge[c.id];
                          return <td key={c.id} className="py-2 px-1 text-center">{x?.submittedAt ? '✅' : (x?.code || x?.screenshot) ? <span className="text-amber-600 font-bold">…</span> : <span className="text-slate-300">-</span>}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="space-y-4">
                  <button type="button" onClick={() => setStudentId(null)} className="text-xs font-bold text-fuchsia-700 hover:underline cursor-pointer">← All pupils</button>
                  <h4 className="text-lg font-black text-slate-900">{sel.name}</h4>
                  {MICROBIT_CHALLENGES.map((c) => {
                    const x = sel.byChallenge[c.id];
                    return (
                      <div key={c.id} className="border border-slate-200 rounded-2xl p-3">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-sm font-black text-slate-800">{c.emoji} {c.title}</span>
                          <span className="text-[11px] font-bold text-slate-500">{x?.submittedAt ? `✅ Submitted ${new Date(x.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : x ? 'In progress' : 'Not started'}</span>
                        </div>
                        {x && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {x.screenshot
                              ? <img src={x.screenshot} alt="" onClick={() => setZoom(x.screenshot!)} className="max-h-56 w-full object-contain rounded-lg bg-slate-50 border border-slate-100 cursor-zoom-in" />
                              : <div className="text-xs text-slate-400 flex items-center justify-center bg-slate-50 rounded-lg min-h-20">No screenshot</div>}
                            <pre className="text-[11px] font-mono bg-slate-950 text-emerald-300 rounded-lg p-2.5 max-h-56 overflow-auto whitespace-pre-wrap">{x.code || '(no code yet)'}</pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
        </div>
      </div>
      {zoom && (
        <div className="fixed inset-0 z-[100002] bg-black/80 flex items-center justify-center p-6 cursor-zoom-out" onClick={(e) => { e.stopPropagation(); setZoom(null); }}>
          <img src={zoom} alt="" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </div>
  );
}
