import React from 'react';
import { Layers, Search, Crown, BookOpen, Briefcase, Check, Sparkles } from 'lucide-react';
import { CurriculumMapData } from './curriculumMapTypes';
import { MapStageNode } from './useCurriculumMapState';

interface CurriculumMapQuestLogAndCitadelProps {
  activeView: 'questlog' | 'citadel';
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortedYears: any[];
  stageNodes: MapStageNode[];
  completedKeys: string[];
  toggleNodeCompletion: (node: MapStageNode, e: React.MouseEvent) => void;
  data: CurriculumMapData;
}

export const CurriculumMapQuestLogAndCitadel: React.FC<CurriculumMapQuestLogAndCitadelProps> = ({
  activeView,
  searchQuery,
  setSearchQuery,
  sortedYears,
  stageNodes,
  completedKeys,
  toggleNodeCompletion,
  data,
}) => {
  if (activeView === 'questlog') {
    return (
      <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <span>Curriculum Quest Log</span>
          </h2>
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search quests, topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <div className="space-y-6">
          {sortedYears.map((yr) => {
            const yrNodes = stageNodes.filter((n) => n.yearId === yr.id);
            if (searchQuery.trim()) {
              const q = searchQuery.toLowerCase();
              const matches = yrNodes.some(
                (n) => n.title.toLowerCase().includes(q) || n.groupTitle.toLowerCase().includes(q)
              );
              if (!matches) return null;
            }

            return (
              <div key={yr.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <h3 className="text-sm font-black text-cyan-300 flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-400" />
                    <span>Year {yr.num} Realm</span>
                    {yr.tag && <span className="text-[10px] font-bold bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-800">{yr.tag}</span>}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {yrNodes.map((node) => {
                    const isMastered = completedKeys.includes(node.itemKey);

                    return (
                      <div
                        key={node.id}
                        onClick={(e) => toggleNodeCompletion(node, e)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                          isMastered
                            ? 'bg-cyan-950/30 border-cyan-500/50 hover:border-cyan-400'
                            : 'bg-slate-950/70 border-slate-800 hover:border-cyan-500/50'
                        }`}
                      >
                        <div>
                          <div className="text-[10px] font-bold text-cyan-400 uppercase">
                            {node.groupTitle}
                          </div>
                          <div className="text-xs font-black text-white flex items-center gap-2 mt-0.5">
                            <span>{isMastered ? '🌟' : node.type === 'branch' ? '⭐' : node.color === 'gold' ? '⚡' : '📜'}</span>
                            <span>{node.title}</span>
                          </div>
                        </div>

                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border shrink-0 ${
                          isMastered ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {isMastered ? 'Mastered' : 'Tap to Tick'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeView === 'citadel') {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-fade-in">
        <div className="text-center space-y-3 bg-gradient-to-b from-cyan-500/20 via-slate-900 to-slate-950 p-8 rounded-3xl border border-cyan-500/40 shadow-2xl">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 flex items-center justify-center text-4xl shadow-xl mx-auto border-2 border-cyan-200 animate-bounce">
            🏆
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            THE MASTERY CITADEL: FINAL DESTINATION
          </h2>
          <p className="text-xs text-cyan-200/90 max-w-xl mx-auto leading-relaxed">
            Congratulations Adventurer! You have navigated the computer science curriculum journey. Explore your future higher education pathways, career roles, and core industry competencies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
            <h3 className="text-sm font-black text-cyan-300 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Further Study Pathways</span>
            </h3>
            <ul className="space-y-2">
              {(data.furtherStudy || ['A Level Computer Science', 'T-Level Digital & Software', 'BTEC Higher National']).map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-xs font-bold text-slate-200 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
            <h3 className="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-400" />
              <span>Career Paths & Industry Roles</span>
            </h3>
            <ul className="space-y-2">
              {(data.careerPaths || ['Software Engineer', 'Cybersecurity Analyst', 'AI Developer', 'Data Scientist']).map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-xs font-bold text-slate-200 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
