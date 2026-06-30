import React from 'react';
import { Award, Star, BarChart3, Clock, CheckCircle, Flame, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';
import { UserProfile, DepartmentStats } from '../types';
import { INITIAL_USERS, INITIAL_DEPARTMENTS } from '../data';

interface LeaderboardViewProps {
  citizens: UserProfile[];
  departments: DepartmentStats[];
}

export default function LeaderboardView({ citizens, departments }: LeaderboardViewProps) {
  // Sort citizens by points descending
  const sortedCitizens = [...citizens]
    .filter(u => u.role === 'Citizen')
    .sort((a, b) => b.points - a.points);

  // Find top citizens
  const topThree = sortedCitizens.slice(0, 3);
  const remainingCitizens = sortedCitizens.slice(3);

  // Sort departments by resolution rate or active issues
  const sortedDepts = [...departments].sort((a, b) => b.satisfactionRate - a.satisfactionRate);

  const getBadgeIcon = (badge: string) => {
    switch (badge) {
      case 'Pothole Patrol': return '🕳️';
      case 'Green Guardian': return '🌱';
      case 'Light Keeper': return '💡';
      case 'Parks Protector': return '🌳';
      case 'Clean Streets Squad': return '🧹';
      case 'Active Voice': return '📣';
      default: return '🏅';
    }
  };

  return (
    <div id="leaderboard-container" className="max-w-6xl mx-auto p-4 font-sans space-y-8">
      
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Award className="w-6 h-6 text-yellow-500 animate-pulse" />
          Civic Performance & Leaderboards
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Celebrating our most active citizens and monitoring our municipal departments' resolution efficiency.
        </p>
      </div>

      {/* Citizen Podium section (Top 3) */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          Active Citizen Champions
        </h2>

        {sortedCitizens.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No citizens registered yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-4">
            
            {/* SECOND PLACE (Sarah Jenkins or alex etc) */}
            {topThree[1] && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col items-center text-center relative order-2 md:order-1 md:h-64 justify-center">
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200">#2 Place</span>
                <img src={topThree[1].avatar} alt="" className="w-16 h-16 rounded-full border-4 border-slate-200 shadow-inner mb-2" />
                <h3 className="font-bold font-display text-slate-800 text-sm">{topThree[1].name}</h3>
                <span className="text-sky-600 font-bold font-mono text-xs mb-2">{topThree[1].points} pts accumulated</span>
                
                <div className="flex flex-wrap gap-1 items-center justify-center">
                  {topThree[1].badges.slice(0, 2).map((badge, bIdx) => (
                    <span key={bIdx} className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100 text-[9px] text-slate-500 inline-flex items-center gap-0.5">
                      <span>{getBadgeIcon(badge)}</span>
                      <span>{badge}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* FIRST PLACE */}
            {topThree[0] && (
              <div className="bg-gradient-to-b from-yellow-50/50 to-white border-2 border-yellow-300 rounded-3xl p-6 shadow-md flex flex-col items-center text-center relative order-1 md:order-2 md:h-72 justify-center transform hover:scale-102 transition-transform">
                <div className="absolute -top-3 px-3 py-1 bg-yellow-400 text-slate-900 text-xs font-black rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                  <Star className="w-3 h-3 fill-slate-950" /> Champion #1
                </div>
                <img src={topThree[0].avatar} alt="" className="w-20 h-20 rounded-full border-4 border-yellow-300 shadow-md mb-2" />
                <h3 className="font-bold font-display text-slate-900 text-base">{topThree[0].name}</h3>
                <span className="text-sky-600 font-extrabold font-mono text-sm mb-2">{topThree[0].points} pts accumulated</span>
                
                <div className="flex flex-wrap gap-1 items-center justify-center">
                  {topThree[0].badges.map((badge, bIdx) => (
                    <span key={bIdx} className="px-2 py-1 rounded-md bg-yellow-100/50 border border-yellow-200 text-[9px] text-yellow-800 font-semibold inline-flex items-center gap-0.5">
                      <span>{getBadgeIcon(badge)}</span>
                      <span>{badge}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* THIRD PLACE */}
            {topThree[2] && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col items-center text-center relative order-3 md:h-56 justify-center">
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200">#3 Place</span>
                <img src={topThree[2].avatar} alt="" className="w-14 h-14 rounded-full border-4 border-slate-200 shadow-inner mb-2" />
                <h3 className="font-bold font-display text-slate-800 text-sm">{topThree[2].name}</h3>
                <span className="text-sky-600 font-bold font-mono text-xs mb-2">{topThree[2].points} pts accumulated</span>
                
                <div className="flex flex-wrap gap-1 items-center justify-center">
                  {topThree[2].badges.slice(0, 1).map((badge, bIdx) => (
                    <span key={bIdx} className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-100 text-[9px] text-slate-500 inline-flex items-center gap-0.5">
                      <span>{getBadgeIcon(badge)}</span>
                      <span>{badge}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Remaining list & Department stats (split layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Citizens list (2/5 size) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Honor Roll</h3>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs divide-y divide-slate-100">
            {remainingCitizens.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">New citizens will show up here as they earn points.</p>
            ) : (
              remainingCitizens.map((citizen, idx) => (
                <div key={citizen.uid} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 text-xs">
                  <span className="font-bold text-slate-400 w-4">#{idx + 4}</span>
                  <img src={citizen.avatar} alt="" className="w-8 h-8 rounded-full border border-slate-100" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-800 truncate">{citizen.name}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1">{citizen.badges.join(' • ')}</div>
                  </div>
                  <span className="font-mono font-bold text-sky-600 shrink-0">{citizen.points} pts</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Municipal Department Efficiency Report (3/5 size) */}
        <div className="lg:col-span-3 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest block flex items-center justify-between">
            <span>Departmental Accountability Metrics</span>
            <span className="text-[10px] text-slate-400 font-mono normal-case">Updated 1h ago</span>
          </h3>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
            
            {/* Fast overview summary cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 text-center">
                <CheckCircle className="w-5 h-5 text-sky-600 mx-auto mb-1" />
                <span className="text-[9px] text-slate-400 font-bold uppercase block">Resolved Cases</span>
                <span className="text-lg font-bold font-mono text-sky-800">823</span>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-center">
                <Clock className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
                <span className="text-[9px] text-slate-400 font-bold uppercase block">Avg Speed</span>
                <span className="text-lg font-bold font-mono text-indigo-800">3.1d</span>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-center">
                <TrendingUp className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                <span className="text-[9px] text-slate-400 font-bold uppercase block">Rating Avg</span>
                <span className="text-lg font-bold font-mono text-amber-800">89%</span>
              </div>
            </div>

            {/* Department stats bar rows */}
            <div className="space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Citizens Satisfaction Rate by Department</span>
              
              <div className="space-y-3">
                {sortedDepts.map((dept) => (
                  <div key={dept.id} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between text-slate-700">
                      <span className="font-bold truncate max-w-[200px] sm:max-w-none">{dept.name}</span>
                      <span className="font-mono font-bold text-sky-600 shrink-0">{dept.satisfactionRate}%</span>
                    </div>

                    {/* Progress track */}
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden relative flex">
                      <div
                        style={{ width: `${dept.satisfactionRate}%` }}
                        className={`h-full rounded-full ${
                          dept.satisfactionRate >= 90 ? 'bg-sky-500' :
                          dept.satisfactionRate >= 80 ? 'bg-blue-500' : 'bg-amber-500'
                        }`}
                      />
                    </div>

                    {/* Meta stats details */}
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                      <span>✓ {dept.resolvedIssues} resolved</span>
                      <span>⏳ {dept.avgResolutionDays}d avg turnaround</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
