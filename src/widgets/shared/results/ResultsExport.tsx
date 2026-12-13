import { useState } from 'react';
import { ClipboardCopy, FileDown } from 'lucide-react';
import { reportDocx, reportFileName, reportHtml, reportText, type ResultsReport } from './resultsReport';

const NAME_KEY = 'byteshaw:results-name';

/**
 * "Copy for OneNote" and "Download for Teams (.docx)" for an assessment's results and feedback. The report
 * is made when pressed (from the pupil's current answers); the optional name only goes into their copy.
 */
export default function ResultsExport({ getReport, dark = false }: { getReport: () => ResultsReport; dark?: boolean }) {
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const [status, setStatus] = useState('');

  const flash = (text: string) => {
    setStatus(text);
    setTimeout(() => setStatus(''), 3000);
  };
  const remember = (value: string) => {
    setName(value);
    if (value.trim()) localStorage.setItem(NAME_KEY, value);
    else localStorage.removeItem(NAME_KEY);
  };

  async function copy() {
    const report = getReport();
    const html = reportHtml(report, name);
    const text = reportText(report, name);
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      } else {
        await navigator.clipboard.writeText(text);
      }
      flash('Copied: paste it into OneNote.');
    } catch {
      flash('Couldn’t copy here. Use Download instead.');
    }
  }

  async function download() {
    const report = getReport();
    const blob = await reportDocx(report, name);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = reportFileName(report);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    flash('Downloaded: attach it in Teams or add it to OneNote.');
  }

  const box = dark ? 'border-slate-700 bg-slate-900/50 text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-800';
  const btn = `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${dark ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-white border border-slate-300 hover:border-teal-500 text-slate-800'}`;
  return (
    <div className={`flex flex-wrap items-center gap-2 rounded-xl border p-3 ${box}`} data-results-export>
      <strong className="mr-1 text-xs">My results and feedback</strong>
      <input
        value={name}
        onChange={(e) => remember(e.target.value)}
        placeholder="Your name (optional)"
        aria-label="Your name, only put in your own copy"
        title="Only goes into your own copy: it isn’t sent anywhere"
        className={`min-w-[150px] flex-1 rounded-lg border px-2.5 py-1.5 text-xs ${dark ? 'border-slate-600 bg-slate-950' : 'border-slate-300 bg-white'}`}
      />
      <button type="button" className={btn} onClick={copy} title="Copy, then paste into OneNote">
        <ClipboardCopy className="h-3.5 w-3.5" /> Copy for OneNote
      </button>
      <button type="button" className={btn} onClick={download} title="A Word file to attach to a Teams assignment">
        <FileDown className="h-3.5 w-3.5" /> Download for Teams (.docx)
      </button>
      {status && <span className="w-full text-xs font-semibold" role="status">{status}</span>}
    </div>
  );
}
