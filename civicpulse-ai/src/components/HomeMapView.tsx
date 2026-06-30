import React, { useState, useMemo } from 'react';
import { MapPin, Search, Filter, AlertTriangle, CheckCircle, Info, Flame, Eye, Plus, Compass } from 'lucide-react';
import { CivicIssue, IssueCategory, IssueStatus } from '../types';

interface HomeMapViewProps {
  issues: CivicIssue[];
  onSelectIssue: (issue: CivicIssue) => void;
  onNavigateToReport: (lat: number, lng: number) => void;
}

export default function HomeMapView({ issues, onSelectIssue, onNavigateToReport }: HomeMapViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | 'All'>('All');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [hoveredIssue, setHoveredIssue] = useState<CivicIssue | null>(null);

  // Filter issues based on search and selected categories/status
  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      const matchesSearch = 
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || issue.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || issue.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [issues, searchQuery, selectedCategory, selectedStatus]);

  // Handle map click to report issue
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // Calculate percentage coords on map (0 - 100)
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    
    // Check if clicked near any marker (avoid triggering report when clicking a marker)
    const clickedNearMarker = filteredIssues.some(issue => {
      const distance = Math.sqrt(Math.pow(issue.longitude - x, 2) + Math.pow(issue.latitude - y, 2));
      return distance < 4;
    });

    if (!clickedNearMarker) {
      if (confirm(`Do you want to report a civic issue at coordinates (X: ${x}, Y: ${y})?`)) {
        onNavigateToReport(y, x);
      }
    }
  };

  const getStatusColor = (status: IssueStatus) => {
    switch (status) {
      case 'Submitted': return 'bg-amber-500 text-white';
      case 'Acknowledged': return 'bg-blue-500 text-white';
      case 'In Progress': return 'bg-indigo-500 text-white';
      case 'Resolved': return 'bg-emerald-500 text-white';
      case 'Rejected': return 'bg-rose-500 text-white';
      default: return 'bg-slate-500 text-white';
    }
  };

  const getCategoryColor = (category: IssueCategory) => {
    switch (category) {
      case 'Roads & Potholes': return 'text-slate-700 bg-slate-100 border-slate-300';
      case 'Sanitation & Waste': return 'text-amber-800 bg-amber-100 border-amber-200';
      case 'Streetlights & Power': return 'text-yellow-800 bg-yellow-100 border-yellow-200';
      case 'Water & Sewage': return 'text-blue-800 bg-blue-100 border-blue-200';
      case 'Parks & Public Spaces': return 'text-emerald-800 bg-emerald-100 border-emerald-200';
      case 'Traffic & Signs': return 'text-orange-800 bg-orange-100 border-orange-200';
      case 'Public Safety': return 'text-rose-800 bg-rose-100 border-rose-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 p-4 max-w-7xl mx-auto font-sans">
      {/* LEFT: Interactive Map Canvas Container */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm p-4 relative flex flex-col min-h-[500px] xl:min-h-[620px]">
        {/* Floating Controls */}
        <div className="flex flex-wrap gap-2 items-center justify-between mb-4 z-10">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-sky-600 animate-pulse" />
            <span className="font-display font-semibold text-slate-800 text-lg">Hyperlocal Civic Map</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              id="heatmap-toggle"
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                showHeatmap 
                  ? 'bg-orange-500 border-orange-600 text-white shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              {showHeatmap ? 'Heatmap: ON' : 'Show Heatmap'}
            </button>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              💡 Click anywhere to pin a new report
            </span>
          </div>
        </div>

        {/* The SVG Map Canvas */}
        <div className="flex-1 border border-slate-100 rounded-xl bg-slate-50 overflow-hidden relative min-h-[380px]">
          {/* Heatmap Layer Background */}
          {showHeatmap && (
            <div className="absolute inset-0 pointer-events-none z-0 mix-blend-multiply opacity-75">
              {filteredIssues.map((issue) => (
                <div
                  key={`heat-${issue.id}`}
                  style={{
                    left: `${issue.longitude}%`,
                    top: `${issue.latitude}%`,
                    transform: 'translate(-50%, -50%)',
                    width: issue.priority === 'Critical' ? '140px' : issue.priority === 'High' ? '100px' : '70px',
                    height: issue.priority === 'Critical' ? '140px' : issue.priority === 'High' ? '100px' : '70px',
                  }}
                  className="absolute rounded-full bg-radial from-orange-400/40 to-transparent blur-md"
                />
              ))}
            </div>
          )}

          {/* Actual SVG Map of City */}
          <svg
            id="civic-pulse-svg-map"
            onClick={handleMapClick}
            className="w-full h-full cursor-crosshair relative z-1"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Neighborhood background dividers */}
            <rect x="0" y="0" width="100" height="100" fill="#f1f5f9" />
            
            {/* Green Parks Zone */}
            <rect x="5" y="5" width="25" height="25" rx="2" fill="#dcfce7" opacity="0.6" />
            <text x="7" y="10" fill="#15803d" className="text-[2px] font-semibold tracking-wider uppercase font-display select-none">Heights Green Park</text>

            <rect x="70" y="65" width="25" height="30" rx="2" fill="#dcfce7" opacity="0.6" />
            <text x="72" y="70" fill="#15803d" className="text-[2px] font-semibold tracking-wider uppercase font-display select-none">Riverside Park Reserve</text>

            {/* River flowing through */}
            <path
              d="M -10 40 Q 30 45 50 60 T 110 50 L 110 55 T 50 65 Q 30 50 -10 45 Z"
              fill="#e0f2fe"
              className="stroke-sky-200 stroke-[0.5]"
            />
            <text x="12" y="44" fill="#0369a1" className="text-[2px] font-medium tracking-wider uppercase select-none transform rotate-4">Grand Canal Waterway</text>

            {/* Grid Lines - Roads */}
            {/* Main Street */}
            <line x1="0" y1="35" x2="100" y2="35" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="0" y1="35" x2="100" y2="35" stroke="#cbd5e1" strokeWidth="0.1" strokeDasharray="0.5 0.5" />
            <text x="2" y="34.2" fill="#475569" className="text-[1.8px] font-bold select-none font-display uppercase tracking-widest">Main Street Blvd</text>

            {/* Oak Avenue */}
            <line x1="45" y1="0" x2="45" y2="100" stroke="#ffffff" strokeWidth="1.5" />
            <line x1="45" y1="0" x2="45" y2="100" stroke="#cbd5e1" strokeWidth="0.1" strokeDasharray="0.5 0.5" />
            <text x="45.5" y="2" fill="#475569" className="text-[1.8px] font-bold select-none font-display uppercase tracking-widest transform rotate-90">Oak Avenue</text>

            {/* Elm Street */}
            <line x1="0" y1="75" x2="100" y2="75" stroke="#ffffff" strokeWidth="1.2" />
            <line x1="0" y1="75" x2="100" y2="75" stroke="#cbd5e1" strokeWidth="0.1" />
            <text x="80" y="74" fill="#475569" className="text-[1.8px] font-bold select-none font-display uppercase tracking-widest">Elm Street</text>

            {/* West Street */}
            <line x1="15" y1="0" x2="15" y2="100" stroke="#ffffff" strokeWidth="1" />
            <text x="15.5" y="90" fill="#475569" className="text-[1.8px] font-bold select-none font-display uppercase tracking-widest transform rotate-90">West Street</text>

            {/* Industrial Zone */}
            <rect x="5" y="80" width="22" height="15" rx="1" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="0.2" />
            <text x="7" y="83" fill="#64748b" className="text-[2px] font-semibold tracking-wider uppercase font-display select-none">West Industrial Area</text>

            {/* Downtown Commercial Box */}
            <rect x="50" y="10" width="35" height="20" rx="1" fill="#fee2e2" opacity="0.3" stroke="#fecaca" strokeWidth="0.2" />
            <text x="52" y="14" fill="#991b1b" className="text-[2px] font-semibold tracking-wider uppercase font-display select-none">Downtown Commercial District</text>

            {/* School location marker */}
            <g transform="translate(41, 12)">
              <rect x="0" y="0" width="3" height="3" rx="0.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="0.1" />
              <text x="0.3" y="2" fill="#0369a1" className="text-[1.5px] font-bold font-display select-none">🏫 School</text>
            </g>

            {/* Transit Station */}
            <g transform="translate(80, 78)">
              <rect x="0" y="0" width="4" height="2.5" rx="0.5" fill="#f0fdf4" stroke="#4ade80" strokeWidth="0.1" />
              <text x="0.3" y="1.8" fill="#166534" className="text-[1.5px] font-bold font-display select-none">🚉 Station</text>
            </g>
          </svg>

          {/* Interactive Markers Placed on Top via CSS Percentages */}
          {filteredIssues.map((issue) => {
            const isPulsing = issue.priority === 'Critical' || issue.priority === 'High';
            return (
              <div
                key={issue.id}
                style={{
                  left: `${issue.longitude}%`,
                  top: `${issue.latitude}%`,
                  transform: 'translate(-50%, -100%)',
                }}
                onMouseEnter={() => setHoveredIssue(issue)}
                onMouseLeave={() => setHoveredIssue(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectIssue(issue);
                }}
                className={`absolute z-10 cursor-pointer transition-all duration-300 hover:scale-135`}
              >
                <div className="relative">
                  {/* Glowing background halo if critical */}
                  {isPulsing && (
                    <div className="absolute -inset-2 rounded-full pulsing-marker bg-red-500/30 -z-10" />
                  )}
                  
                  {/* Pin container */}
                  <div className={`p-1.5 rounded-full border shadow-md flex items-center justify-center ${
                    issue.status === 'Resolved' 
                      ? 'bg-teal-500 text-white border-teal-600'
                      : issue.priority === 'Critical'
                        ? 'bg-red-600 text-white border-red-700 animate-bounce'
                        : issue.priority === 'High'
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-slate-800 text-white border-slate-900'
                  }`}>
                    {issue.status === 'Resolved' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                  </div>

                  {/* Tiny status indicator dot */}
                  <div className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border border-white ${
                    issue.status === 'Submitted' ? 'bg-amber-400' :
                    issue.status === 'Acknowledged' ? 'bg-blue-400' :
                    issue.status === 'In Progress' ? 'bg-indigo-400' :
                    issue.status === 'Resolved' ? 'bg-teal-400' : 'bg-rose-400'
                  }`} />
                </div>
              </div>
            );
          })}

          {/* Hover popup tooltip */}
          {hoveredIssue && (
            <div
              style={{
                left: `${hoveredIssue.longitude}%`,
                top: `${hoveredIssue.latitude - 12}%`,
                transform: 'translateX(-50%)',
              }}
              className="absolute z-25 bg-slate-900/95 text-white p-3 rounded-lg shadow-xl text-xs w-52 pointer-events-none transition-all border border-slate-800"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-[10px] uppercase tracking-wider text-slate-400">{hoveredIssue.category}</span>
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                  hoveredIssue.priority === 'Critical' ? 'bg-red-500 text-white' :
                  hoveredIssue.priority === 'High' ? 'bg-amber-500 text-slate-900' : 'bg-slate-700'
                }`}>
                  {hoveredIssue.priority}
                </span>
              </div>
              <h4 className="font-bold font-display text-white line-clamp-1 mb-1">{hoveredIssue.title}</h4>
              <p className="text-[10px] text-slate-300 line-clamp-2 leading-relaxed mb-1.5">{hoveredIssue.description}</p>
              <div className="flex items-center justify-between text-[9px] text-slate-400 border-t border-slate-800 pt-1.5 mt-1">
                <span>By: {hoveredIssue.reportedBy.name}</span>
                <span className="font-mono text-sky-400">👍 {hoveredIssue.upvotes} upvotes</span>
              </div>
            </div>
          )}
        </div>

        {/* Floating Quick Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-500">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-bold text-slate-700">STATUS KEY:</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Submitted</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> Acknowledged</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400" /> In Progress</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-teal-400" /> Resolved</span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Total shown: <span className="font-bold text-slate-700">{filteredIssues.length}</span>
          </span>
        </div>
      </div>

      {/* RIGHT: Sidebar Search and Navigation List */}
      <div className="w-full xl:w-96 flex flex-col gap-4">
        {/* Search & Filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
            <input
              id="map-search-input"
              type="text"
              placeholder="Search by address, street, keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-sky-500 bg-slate-50/50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Filter className="w-3 h-3" /> Filter Category
            </label>
            <select
              id="map-category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as IssueCategory | 'All')}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 bg-white"
            >
              <option value="All">All Categories</option>
              <option value="Roads & Potholes">Roads & Potholes</option>
              <option value="Sanitation & Waste">Sanitation & Waste</option>
              <option value="Streetlights & Power">Streetlights & Power</option>
              <option value="Water & Sewage">Water & Sewage</option>
              <option value="Parks & Public Spaces">Parks & Public Spaces</option>
              <option value="Traffic & Signs">Traffic & Signs</option>
              <option value="Public Safety">Public Safety</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Info className="w-3 h-3" /> Filter Status
            </label>
            <div className="flex flex-wrap gap-1">
              {['All', 'Submitted', 'In Progress', 'Resolved'].map((stat) => (
                <button
                  key={stat}
                  onClick={() => setSelectedStatus(stat as any)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                    selectedStatus === stat
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {stat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Issue Card feed inside Map Sidebar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex-1 flex flex-col max-h-[400px] xl:max-h-[380px]">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
            <span>List of Incidents ({filteredIssues.length})</span>
            {selectedCategory !== 'All' && (
              <button
                onClick={() => { setSelectedCategory('All'); setSelectedStatus('All'); setSearchQuery(''); }}
                className="text-[10px] text-sky-600 hover:underline normal-case font-bold cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredIssues.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-center p-4">
                <MapPin className="w-8 h-8 text-slate-300 mb-1" />
                <p className="text-xs font-semibold text-slate-400">No issues matching criteria found.</p>
                <p className="text-[10px] text-slate-400 mt-1">Try resetting filters or click on the map to create one.</p>
              </div>
            ) : (
              filteredIssues.map((issue) => (
                <div
                  id={`map-sidebar-card-${issue.id}`}
                  key={issue.id}
                  onClick={() => onSelectIssue(issue)}
                  className="p-3 border border-slate-100 rounded-xl bg-slate-50 hover:bg-sky-50/20 hover:border-sky-200 transition-all cursor-pointer group flex gap-3 relative"
                >
                  {/* Photo thumbnail */}
                  {issue.photoUrl ? (
                    <img src={issue.photoUrl} alt="" className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-slate-200 flex items-center justify-center shrink-0 text-slate-400 text-[10px]">No Pic</div>
                  )}

                  {/* Mini Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${getStatusColor(issue.status)}`}>
                        {issue.status}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">👍 {issue.upvotes}</span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-xs line-clamp-1 group-hover:text-sky-600 transition-colors">{issue.title}</h4>
                    <p className="text-[10px] text-slate-400 truncate mb-1">{issue.address}</p>
                    <span className="text-[9px] font-medium text-slate-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      {issue.category}
                    </span>
                  </div>

                  {/* Direct View Icon */}
                  <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity text-sky-600">
                    <Eye className="w-4 h-4" />
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            id="map-report-bottom-btn"
            onClick={() => onNavigateToReport(50, 50)}
            className="mt-4 w-full py-2 bg-sky-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-sky-700 transition-all cursor-pointer shadow-md shadow-sky-600/10"
          >
            <Plus className="w-4 h-4" /> Report New Issue Here
          </button>
        </div>
      </div>
    </div>
  );
}
