/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, RefreshCw, ExternalLink, ImageOff } from 'lucide-react';
import { CurriculumBlock } from '../../../types';
import { formatRelativeTime } from '../../student-profile-modal/formatRelativeTime';

interface NewsBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

interface NewsArticle {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: number;
  summary: string;
  imageUrl?: string;
  category: string;
  isUk: boolean;
}

const ALL_CATEGORIES = 'All';

/**
 * A live gallery of the latest tech headlines, pulled server-side from a
 * handful of major outlets' own public RSS feeds (see
 * server/routes/newsRoutes.ts) — no API key to configure, no per-school
 * setup, just always-fresh content. Unlike most widgets there's nothing
 * teacher-authored to store beyond the heading text — the article list
 * itself is fetched fresh on every view, never saved onto the block.
 */
export function NewsBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: NewsBlockProps) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);

  // Only offer categories that actually have an article right now — a
  // fixed full list would show empty filter pills whenever a bucket like
  // "Cybersecurity" happens to have nothing in the current batch.
  const availableCategories = useMemo(() => {
    const seen = new Set<string>();
    articles.forEach((a) => seen.add(a.category));
    return [ALL_CATEGORIES, ...Array.from(seen).sort()];
  }, [articles]);

  const visibleArticles = useMemo(
    () => (selectedCategory === ALL_CATEGORIES ? articles : articles.filter((a) => a.category === selectedCategory)),
    [articles, selectedCategory]
  );

  const handleTextChange = (field: keyof CurriculumBlock, value: string) => {
    onUpdateBlock({ ...block, [field]: value });
  };

  const loadNews = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tech-news');
      if (!res.ok) throw new Error('Failed to load tech news.');
      const data = await res.json();
      setArticles(Array.isArray(data.articles) ? data.articles : []);
      setSelectedCategory(ALL_CATEGORIES); // a refresh can change which categories even exist — don't leave the filter pointed at one that's now empty
    } catch (err) {
      setError('Couldn\'t load the latest tech news — please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isTeacherMode || !isEditingSettings) {
      loadNews();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTeacherMode, isEditingSettings]);

  if (isTeacherMode && isEditingSettings) {
    return (
      <div className="space-y-4 border-2 border-dashed border-indigo-200 rounded-xl p-4 bg-indigo-50/20" id={`block-news-${block.id}`}>
        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Edit Tech News Widget</span>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Widget Title</label>
          <input
            type="text"
            value={block.title}
            onChange={(e) => handleTextChange('title', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white font-bold"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Description</label>
          <textarea
            value={block.content}
            onChange={(e) => handleTextChange('content', e.target.value)}
            rows={2}
            className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white text-gray-800"
          />
        </div>
        <p className="text-[11px] text-indigo-700/80 leading-relaxed">
          The article gallery below is fetched live from major tech news outlets — there's nothing else to configure here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" id={`block-news-${block.id}`}>
      <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">{block.title || 'Latest Tech News'}</h2>
            {block.content && <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{block.content}</p>}
          </div>
        </div>
        <button
          onClick={loadNews}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/60 disabled:opacity-50 text-sky-700 dark:text-sky-300 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading && articles.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-gray-200 dark:border-slate-800 overflow-hidden animate-pulse">
              <div className="h-32 bg-gray-100 dark:bg-slate-800" />
              <div className="p-3 space-y-2">
                <div className="h-2.5 w-16 bg-gray-100 dark:bg-slate-800 rounded-full" />
                <div className="h-3 w-full bg-gray-100 dark:bg-slate-800 rounded-full" />
                <div className="h-3 w-2/3 bg-gray-100 dark:bg-slate-800 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && articles.length === 0 && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {articles.length > 0 && availableCategories.length > 2 && (
        <div className="flex flex-wrap gap-1.5">
          {availableCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-sky-600 text-white'
                  : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {articles.length > 0 && visibleArticles.length === 0 && (
        <div className="p-4 bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-slate-400 rounded-xl text-xs font-semibold text-center">
          No {selectedCategory} articles right now — try another category.
        </div>
      )}

      {visibleArticles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleArticles.map((article) => (
            <a
              key={article.id}
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:shadow-lg hover:border-sky-300 dark:hover:border-sky-700 transition-all"
            >
              <div className="h-32 bg-gray-100 dark:bg-slate-800 shrink-0 overflow-hidden">
                {article.imageUrl ? (
                  <img
                    src={article.imageUrl}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-slate-700">
                    <ImageOff className="w-6 h-6" />
                  </div>
                )}
              </div>
              <div className="p-3 flex flex-col gap-1.5 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    {article.isUk && (
                      <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded-full shrink-0" title="UK-relevant">
                        🇬🇧 UK
                      </span>
                    )}
                    <span className="text-[9px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 px-2 py-0.5 rounded-full shrink-0">
                      {article.source}
                    </span>
                    <span className="text-[9px] font-semibold text-gray-400 dark:text-slate-500 truncate">{article.category}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-slate-500 font-semibold shrink-0">
                    {article.publishedAt ? formatRelativeTime(article.publishedAt) : ''}
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                  {article.title}
                </p>
                {article.summary && (
                  <p className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed line-clamp-2">{article.summary}</p>
                )}
                <span className="mt-auto pt-1 flex items-center gap-1 text-[10px] font-bold text-gray-400 dark:text-slate-500 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  <span>Read full article</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
