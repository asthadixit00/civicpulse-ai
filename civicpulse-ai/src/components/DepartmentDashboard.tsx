import React, { useState, useMemo, useEffect } from 'react';
import { 
  Briefcase, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Sparkles, 
  Send, 
  Filter, 
  Check, 
  Calendar, 
  User, 
  MapPin, 
  X, 
  ArrowRight, 
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import { CivicIssue, UserProfile } from '../types';
import { INITIAL_DEPARTMENTS } from '../data';
import { motion, AnimatePresence } from 'motion/react';

interface DepartmentDashboardProps {
  currentUser: UserProfile;
  issues: CivicIssue[];
  onSelectIssue: (issue: CivicIssue) => void;
  onUpdateStatus: (issueId: string, status: any, notes: string) => void;
  onAddComment: (issueId: string, text: string, isOfficial?: boolean) => void;
}

export default function DepartmentDashboard({ 
  currentUser, 
  issues, 
  onSelectIssue, 
  onUpdateStatus, 
  onAddComment 
}: DepartmentDashboardProps) {
  
  const [activeIssueIdForAction, setActiveIssueIdForAction] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [draggedOverColumn, setDraggedOverColumn] = useState<string | null>(null);
  
  // Custom response state
  const [actionNotes, setActionNotes] = useState('');
  const [statusToSet, setStatusToSet] = useState<'Acknowledged' | 'In Progress' | 'Resolved' | 'Rejected'>('Acknowledged');

  // Find department stats for SLA
  const deptStats = useMemo(() => {
    return INITIAL_DEPARTMENTS.find(d => d.name === currentUser.department);
  }, [currentUser]);

  const avgResolutionDays = deptStats ? deptStats.avgResolutionDays : 3.0;

  // Filter issues assigned to this specific department
  const departmentIssues = useMemo(() => {
    return issues.filter(issue => issue.departmentAssigned === currentUser.department);
  }, [issues, currentUser]);

  // Workload summary calculations
  const stats = useMemo(() => {
    return {
      active: departmentIssues.filter(i => i.status !== 'Resolved' && i.status !== 'Rejected').length,
      backlog: departmentIssues.filter(i => i.status === 'Submitted').length,
      resolved: departmentIssues.filter(i => i.status === 'Resolved').length
    };
  }, [departmentIssues]);

  // Selected Issue for the Drawer
  const selectedIssue = useMemo(() => {
    return departmentIssues.find(i => i.id === activeIssueIdForAction) || null;
  }, [departmentIssues, activeIssueIdForAction]);

  // Auto-fill status in drawer when active issue changes
  useEffect(() => {
    if (selectedIssue) {
      setStatusToSet(selectedIssue.status === 'Submitted' ? 'Acknowledged' : selectedIssue.status as any);
    }
  }, [selectedIssue]);

  // SLA Calculation helper
  const calculateSLA = (reportedAt: string, status: string) => {
    if (status === 'Resolved' || status === 'Rejected') {
      return { label: 'SLA Resolved', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200/40', isOverdue: false };
    }

    const reportedTime = new Date(reportedAt).getTime();
    const deadlineTime = reportedTime + avgResolutionDays * 24 * 60 * 60 * 1000;
    const timeLeftMs = deadlineTime - Date.now();

    if (timeLeftMs <= 0) {
      const overdueMs = Math.abs(timeLeftMs);
      const overdueDays = Math.floor(overdueMs / (24 * 60 * 60 * 1000));
      const overdueHours = Math.floor((overdueMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
      return {
        label: `Overdue by ${overdueDays > 0 ? overdueDays + 'd ' : ''}${overdueHours}h`,
        color: 'bg-rose-500/15 text-rose-600 border-rose-200/40 animate-pulse',
        isOverdue: true
      };
    } else {
      const remainingDays = Math.floor(timeLeftMs / (24 * 60 * 60 * 1000));
      const remainingHours = Math.floor((timeLeftMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
      
      let badgeColor = 'bg-sky-500/10 text-sky-600 border-sky-100';
      if (remainingDays === 0) {
        badgeColor = 'bg-amber-500/15 text-amber-700 border-amber-200/40';
      }

      return {
        label: `${remainingDays > 0 ? remainingDays + 'd ' : ''}${remainingHours}h remaining`,
        color: badgeColor,
        isOverdue: false
      };
    }
  };

  // Generate an AI quick response template based on issue details
  const getAISuggestedResponse = (issue: CivicIssue, status: string): string => {
    const street = issue.address.split(',')[0] || 'the reported site';
    switch (status) {
      case 'Acknowledged':
        return `Hello, thank you for filing this alert. The ${currentUser.department} has verified your report for the incident at ${street}. We have logged it under Case ID #${issue.id} and added it to our immediate field queue.`;
      case 'In Progress':
        return `Official Update: We have successfully dispatched Field Repair Crew Team B to ${street}. Ground inspection is actively underway to secure the zone and map any underground utilities. Expect machinery present on-site.`;
      case 'Resolved':
        return `Resolution Update: We are pleased to report that the incident at ${street} has been fully resolved. Our crews completed the physical patch and cleaned up all debris. Thank you for using CivicPulse to keep our community safe!`;
      default:
        return '';
    }
  };

  const handleApplyAITemplate = (issue: CivicIssue, status: string) => {
    const text = getAISuggestedResponse(issue, status);
    setActionNotes(text);
  };

  const handleActionSubmit = (issueId: string) => {
    if (!actionNotes.trim()) {
      alert('Please fill out the details explaining the actions or updates.');
      return;
    }

    onUpdateStatus(issueId, statusToSet, actionNotes);
    onAddComment(issueId, actionNotes, true);

    setActionNotes('');
    setIsDrawerOpen(false);
    setActiveIssueIdForAction(null);
  };

  // Drag and Drop implementation
  const handleDragStart = (e: React.DragEvent, issueId: string) => {
    e.dataTransfer.setData('text/plain', issueId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, columnKey: string) => {
    e.preventDefault();
    setDraggedOverColumn(columnKey);
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, columnKey: 'Submitted' | 'Verified' | 'In Progress' | 'Resolved') => {
    e.preventDefault();
    setDraggedOverColumn(null);
    const issueId = e.dataTransfer.getData('text/plain');
    if (!issueId) return;

    const issue = departmentIssues.find(i => i.id === issueId);
    if (!issue) return;

    // Map "Verified" column to "Acknowledged" status
    const mappedStatus = columnKey === 'Verified' ? 'Acknowledged' : columnKey;
    
    // If status is already the same, do nothing
    if (issue.status === mappedStatus) return;

    // Trigger update with an auto-generated notes log
    const noteText = `Incident moved to [${columnKey}] status via interactive dispatcher Kanban board.`;
    onUpdateStatus(issueId, mappedStatus, noteText);
    onAddComment(issueId, noteText, true);
  };

  // Group issues into the 4 columns
  const kanbanColumns = useMemo(() => {
    return {
      Submitted: departmentIssues.filter(i => i.status === 'Submitted'),
      Verified: departmentIssues.filter(i => i.status === 'Acknowledged' || i.status === 'Verified'),
      'In Progress': departmentIssues.filter(i => i.status === 'In Progress'),
      Resolved: departmentIssues.filter(i => i.status === 'Resolved')
    };
  }, [departmentIssues]);

  const getPriorityBadgeColor = (prio: string) => {
    switch (prio) {
      case 'Critical': return 'bg-rose-500/10 text-rose-600 border-rose-200/50';
      case 'High': return 'bg-amber-500/10 text-amber-600 border-amber-200/50';
      case 'Medium': return 'bg-sky-500/10 text-sky-600 border-sky-200/50';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div id="department-dashboard-container" className="max-w-7xl mx-auto p-4 font-sans space-y-6">
      
      {/* Dashboard Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
            <Briefcase className="w-3.5 h-3.5" /> Official Department Workspace
          </div>
          <h1 className="text-xl md:text-2xl font-display font-bold">{currentUser.department}</h1>
          <p className="text-xs text-slate-400">
            Welcome, <span className="font-bold text-white">{currentUser.name}</span>. Drag and drop cards to change status, calculate real-time SLA deadlines, and authorize repairs.
          </p>
        </div>

        {/* Workload Stats Grid */}
        <div className="flex gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 text-xs shrink-0 font-mono">
          <div>
            <span className="text-slate-500 uppercase tracking-widest block font-bold text-[9px]">Active Backlog</span>
            <span className="text-lg font-bold text-amber-400">{stats.backlog} new</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase tracking-widest block font-bold text-[9px]">In Progress</span>
            <span className="text-lg font-bold text-blue-400">{stats.active - stats.backlog} active</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase tracking-widest block font-bold text-[9px]">Resolved</span>
            <span className="text-lg font-bold text-emerald-400">{stats.resolved} cases</span>
          </div>
        </div>
      </div>

      {/* SLA Info Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center gap-3 text-xs text-slate-600">
        <Clock className="w-4 h-4 text-sky-600 shrink-0" />
        <div>
          <span className="font-bold text-slate-800">Department Service Level Agreement (SLA): </span>
          Our target resolution SLA window is <span className="font-mono text-sky-600 font-bold bg-sky-50 border border-sky-100 px-1.5 py-0.5 rounded">{avgResolutionDays} days</span>. 
          Countdown timers are calculated dynamically from each issue's original report timestamp.
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start min-h-[600px]">
        {(['Submitted', 'Verified', 'In Progress', 'Resolved'] as const).map((colKey) => {
          const colIssues = kanbanColumns[colKey];
          const isDraggingOver = draggedOverColumn === colKey;

          return (
            <div
              key={colKey}
              onDragOver={(e) => handleDragOver(e, colKey)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, colKey)}
              className={`flex flex-col bg-slate-100 rounded-2xl p-4 min-h-[500px] border transition-all duration-200 ${
                isDraggingOver 
                  ? 'border-2 border-dashed border-sky-500 bg-sky-50/40 scale-[1.01]' 
                  : 'border-slate-200'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 border-b border-slate-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    colKey === 'Submitted' ? 'bg-amber-400' :
                    colKey === 'Verified' ? 'bg-sky-400' :
                    colKey === 'In Progress' ? 'bg-indigo-400' : 'bg-emerald-400'
                  }`} />
                  <h3 className="font-bold text-slate-800 text-sm tracking-tight">{colKey}</h3>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 bg-slate-200 text-slate-600 rounded-full">
                  {colIssues.length}
                </span>
              </div>

              {/* Column Feed */}
              <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[620px] pr-0.5">
                {colIssues.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200/50 rounded-xl bg-slate-50/50 min-h-[140px]">
                    <CheckCircle className="w-5 h-5 text-slate-300 mb-1" />
                    <p className="text-[10px] text-slate-400 font-semibold">No cases here</p>
                  </div>
                ) : (
                  colIssues.map((issue) => {
                    const sla = calculateSLA(issue.reportedAt, issue.status);
                    
                    return (
                      <motion.div
                        id={`kanban-card-${issue.id}`}
                        key={issue.id}
                        layoutId={`card-${issue.id}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e as any, issue.id)}
                        onClick={() => {
                          onSelectIssue(issue);
                          setActiveIssueIdForAction(issue.id);
                          setIsDrawerOpen(true);
                        }}
                        className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs hover:shadow-md hover:border-sky-400 transition-all cursor-grab active:cursor-grabbing group flex flex-col gap-2.5"
                      >
                        {/* Title & Priority */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border ${getPriorityBadgeColor(issue.priority)}`}>
                              {issue.priority} Priority
                            </span>
                            <span className="text-[9px] font-mono font-bold text-slate-400">👍 {issue.upvotes}</span>
                          </div>
                          <h4 className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-1 group-hover:text-sky-600 transition-colors">
                            {issue.title}
                          </h4>
                        </div>

                        {/* Description (truncated) */}
                        <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                          {issue.description}
                        </p>

                        {/* SLA Countdown Badge */}
                        <div className={`text-[9px] font-semibold border px-2 py-1 rounded-lg flex items-center justify-center gap-1.5 ${sla.color}`}>
                          <Clock className="w-3 h-3 shrink-0" />
                          {sla.label}
                        </div>

                        {/* Location footer */}
                        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[9px] text-slate-400 mt-1">
                          <span className="truncate flex items-center gap-0.5 max-w-[130px]">
                            <MapPin className="w-3 h-3 text-slate-300 shrink-0" />
                            {issue.address.split(',')[0]}
                          </span>
                          <span className="font-mono text-[8px] uppercase tracking-wider text-slate-400 font-bold">
                            #{issue.id}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Beautiful Side-Drawer (Slide-Over Panel) */}
      <AnimatePresence>
        {isDrawerOpen && selectedIssue && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black z-40 cursor-pointer"
            />

            {/* Slide-over sheet */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-white shadow-2xl z-50 overflow-y-auto flex flex-col border-l border-slate-200"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-sky-400 font-bold">DISPATCH CONTROLLER BOARD</span>
                  <h3 className="font-bold text-sm sm:text-base line-clamp-1">{selectedIssue.title}</h3>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Body content */}
              <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                
                {/* Visual Thumbnail */}
                {selectedIssue.photoUrl && (
                  <div className="w-full h-48 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 relative shrink-0">
                    <img src={selectedIssue.photoUrl} alt="Reported" className="w-full h-full object-cover" />
                  </div>
                )}

                {/* Info summary */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">REPORTED BY</span>
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {selectedIssue.reportedBy.name}
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">SUBMISSION DATE</span>
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {new Date(selectedIssue.reportedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl text-xs space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">INCIDENT LOCATION</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      {selectedIssue.address}
                    </span>
                  </div>
                </div>

                {/* Status selector */}
                <div className="space-y-2 border-t border-slate-100 pt-5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Set Dispatch / Resolution Status</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['Acknowledged', 'In Progress', 'Resolved', 'Rejected'].map((statusOption) => (
                      <button
                        key={statusOption}
                        type="button"
                        onClick={() => {
                          setStatusToSet(statusOption as any);
                          handleApplyAITemplate(selectedIssue, statusOption);
                        }}
                        className={`px-2.5 py-2 border rounded-xl text-xs font-semibold text-center transition-all cursor-pointer ${
                          statusToSet === statusOption
                            ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/10'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {statusOption}
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI suggested response templates */}
                <div className="p-4 border border-indigo-100 bg-indigo-50/20 rounded-2xl space-y-3">
                  <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                    Gemini Auto-Suggested Response
                  </span>
                  <p className="text-[11px] text-slate-600 leading-relaxed italic">
                    "{getAISuggestedResponse(selectedIssue, statusToSet)}"
                  </p>
                  <button
                    type="button"
                    onClick={() => handleApplyAITemplate(selectedIssue, statusToSet)}
                    className="text-[10px] font-bold text-indigo-700 bg-white border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 cursor-pointer flex items-center justify-center gap-1 shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3] text-indigo-600" /> Apply Auto-Suggested Content
                  </button>
                </div>

                {/* Resolution input text block */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Resolution details / public updates</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Input dispatch crew names, repair parameters, timeline details, or closure summaries..."
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50 resize-none focus:outline-none focus:border-blue-500 transition-all text-slate-700"
                  />
                </div>

                {/* Citizen Comments Timeline feed in sidebar */}
                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-slate-400" />
                    Public Comments & Feeds ({selectedIssue.comments.length})
                  </h4>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {selectedIssue.comments.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">No public comments have been posted on this issue yet.</p>
                    ) : (
                      selectedIssue.comments.map((comm) => (
                        <div key={comm.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-slate-800">{comm.userName}</span>
                            <span className="text-[9px] text-slate-400">{new Date(comm.timestamp).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-600 text-[11px] leading-relaxed">{comm.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Drawer Footer controls */}
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleActionSubmit(selectedIssue.id)}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-blue-600/10"
                >
                  <Send className="w-3.5 h-3.5" /> Dispatch & Update Citizenry
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
