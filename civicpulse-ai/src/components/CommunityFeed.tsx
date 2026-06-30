import React, { useState, useMemo } from 'react';
import { Search, Filter, ThumbsUp, MessageSquare, MapPin, Calendar, LayoutGrid, List, Sparkles, CheckCircle, Clock } from 'lucide-react';
import { CivicIssue, IssueCategory, IssueStatus, UserProfile } from '../types';

interface CommunityFeedProps {
  issues: CivicIssue[];
  currentUser: UserProfile;
  onSelectIssue: (issue: CivicIssue) => void;
  onUpvoteIssue: (issueId: string) => void;
}

export default function CommunityFeed({ issues, currentUser, onSelectIssue, onUpvoteIssue }: CommunityFeedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | 'All'>('All');
  const [selectedPriority, setSelectedPriority] = useState<'All' | 'Low' | 'Medium' | 'High' | 'Critical'>('All');
  const [sortBy, setSortBy] = useState<'Recent' | 'Upvotes' | 'Priority'>('Recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter and Sort Issues
  const processedIssues = useMemo(() => {
    let result = [...issues];

    // Filter
    result = result.filter(issue => {
      const matchesSearch = 
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'All' || issue.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || issue.status === selectedStatus;
      const matchesPriority = selectedPriority === 'All' || issue.priority === selectedPriority;

      return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
    });

    // Sort
    if (sortBy === 'Recent') {
      result.sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
    } else if (sortBy === 'Upvotes') {
      result.sort((a, b) => b.upvotes - a.upvotes);
    } else if (sortBy === 'Priority') {
      const priorityWeights = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
      result.sort((a, b) => (priorityWeights[b.priority] || 0) - (priorityWeights[a.priority] || 0));
    }

    return result;
  }, [issues, searchQuery, selectedCategory, selectedStatus, selectedPriority, sortBy]);

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-50 text-red-700 border-red-200';
      case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadge = (status: IssueStatus) => {
    switch (status) {
      case 'Submitted': return 'bg-amber-100 text-amber-800';
      case 'Acknowledged': return 'bg-blue-100 text-blue-800';
      case 'In Progress': return 'bg-indigo-100 text-indigo-800';
      case 'Resolved': return 'bg-teal-100 text-teal-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div id="community-feed-container" className="max-w-6xl mx-auto p-4 font-sans space-y-6">
      
      {/* Page Title & Intro */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Community Feed
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse reports filed by neighbors, support active cases by upvoting, and check resolution states.
          </p>
        </div>
        
        {/* Toggle Grid vs List */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SEARCH AND ADVANCED FILTERS BOARD */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Keyword Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
            <input
              id="feed-search-input"
              type="text"
              placeholder="Search incidents by name, description, address, reporter..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-sky-500 bg-slate-50/50"
            />
          </div>

          {/* Sort selection */}
          <div className="md:w-48 flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase shrink-0">Sort:</span>
            <select
              id="feed-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 bg-white font-medium text-slate-700"
            >
              <option value="Recent">Most Recent</option>
              <option value="Upvotes">Highly Upvoted</option>
              <option value="Priority">Urgency Priority</option>
            </select>
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-100">
          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</label>
            <select
              id="feed-category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 bg-white font-medium text-slate-700"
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

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
            <select
              id="feed-status-filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 bg-white font-medium text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Acknowledged">Acknowledged</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {/* Priority */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Urgency Priority</label>
            <select
              id="feed-priority-filter"
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sky-500 bg-white font-medium text-slate-700"
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      {/* RESULTS LIST/GRID */}
      {processedIssues.length === 0 ? (
        <div className="h-64 bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center p-6">
          <Calendar className="w-10 h-10 text-slate-300 mb-2" />
          <h3 className="text-slate-800 font-bold font-display">No reported issues found</h3>
          <p className="text-slate-400 text-xs mt-1">Try broadening your search query or adjusting active filters.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedIssues.map((issue) => {
            const hasUpvoted = issue.upvotedBy.includes(currentUser.uid);
            return (
              <div
                id={`feed-grid-card-${issue.id}`}
                key={issue.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col h-full"
              >
                {/* Image header with overlay */}
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  {issue.photoUrl ? (
                    <img src={issue.photoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs font-semibold gap-1">
                      <Clock className="w-8 h-8 text-slate-300" /> No Photo Attached
                    </div>
                  )}

                  {/* Priority and Status overlay */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border shadow-xs ${getPriorityBadge(issue.priority)}`}>
                      {issue.priority}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-xs">
                      {issue.category}
                    </span>
                  </div>

                  {/* Date or urgency score */}
                  {issue.aiAnalysis?.urgencyScore && (
                    <div className="absolute bottom-3 right-3 bg-sky-600/90 text-white backdrop-blur-xs px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Urgency: {issue.aiAnalysis.urgencyScore}/10
                    </div>
                  )}
                </div>

                {/* Content body */}
                <div className="p-4 flex-1 flex flex-col">
                  {/* Status & Address */}
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getStatusBadge(issue.status)}`}>
                      {issue.status}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3" />
                      {new Date(issue.reportedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  {/* Title */}
                  <h3
                    onClick={() => onSelectIssue(issue)}
                    className="font-bold font-display text-slate-900 text-base mb-1.5 hover:text-sky-600 cursor-pointer line-clamp-1"
                  >
                    {issue.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-4 flex-1">
                    {issue.description}
                  </p>

                  {/* Location strip */}
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-4 border-t border-slate-50 pt-3">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{issue.address}</span>
                  </div>

                  {/* Footer Stats & Actions */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-auto">
                    {/* Upvote */}
                    <button
                      id={`upvote-btn-${issue.id}`}
                      onClick={() => onUpvoteIssue(issue.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        hasUpvoted
                          ? 'bg-sky-50 border-sky-200 text-sky-700'
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${hasUpvoted ? 'fill-sky-600 stroke-sky-600' : ''}`} />
                      <span>{issue.upvotes}</span>
                    </button>

                    {/* Comments count / Details link */}
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-slate-400 font-medium inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {issue.comments.length}
                      </span>

                      <button
                        id={`view-detail-btn-${issue.id}`}
                        onClick={() => onSelectIssue(issue)}
                        className="text-xs font-bold text-slate-900 hover:text-sky-600 transition-colors cursor-pointer"
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-3">
          {processedIssues.map((issue) => {
            const hasUpvoted = issue.upvotedBy.includes(currentUser.uid);
            return (
              <div
                id={`feed-list-card-${issue.id}`}
                key={issue.id}
                onClick={() => onSelectIssue(issue)}
                className="bg-white border border-slate-200 hover:border-sky-200 rounded-xl p-4 shadow-xs transition-all flex flex-col md:flex-row gap-4 items-start cursor-pointer group"
              >
                {/* Left Mini photo */}
                <div className="w-24 h-20 bg-slate-100 rounded-lg overflow-hidden border border-slate-100 shrink-0 self-center md:self-start">
                  {issue.photoUrl ? (
                    <img src={issue.photoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300"><Clock className="w-6 h-6" /></div>
                  )}
                </div>

                {/* Right content details */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${getStatusBadge(issue.status)}`}>
                      {issue.status}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase border ${getPriorityBadge(issue.priority)}`}>
                      {issue.priority}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{issue.category}</span>
                    
                    <span className="text-[10px] text-slate-400 ml-auto flex items-center gap-1 shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(issue.reportedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="font-bold font-display text-slate-900 text-base line-clamp-1 group-hover:text-sky-600 transition-colors">
                    {issue.title}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {issue.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{issue.address}</span>
                    <span className="mx-2">•</span>
                    <span>By: {issue.reportedBy.name}</span>
                  </div>
                </div>

                {/* Upvotes and Actions on right */}
                <div className="flex md:flex-col items-center justify-between gap-3 self-stretch border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-4 shrink-0">
                  <button
                    id={`upvote-list-btn-${issue.id}`}
                    onClick={(e) => { e.stopPropagation(); onUpvoteIssue(issue.id); }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      hasUpvoted
                        ? 'bg-sky-50 border-sky-200 text-sky-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${hasUpvoted ? 'fill-sky-600 stroke-sky-600' : ''}`} />
                    <span>{issue.upvotes}</span>
                  </button>

                  <div className="text-[11px] text-slate-400 font-medium inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{issue.comments.length} comments</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
