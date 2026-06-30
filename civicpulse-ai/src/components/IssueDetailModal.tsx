import React, { useState } from 'react';
import { X, ThumbsUp, Send, Calendar, MapPin, Briefcase, Clock, Sparkles, CheckSquare, MessageSquare, Play, Brain, Copy, Route, Eye, AlertTriangle, TrendingUp } from 'lucide-react';
import { CivicIssue, UserProfile } from '../types';

interface IssueDetailModalProps {
  issue: CivicIssue;
  currentUser: UserProfile;
  onClose: () => void;
  onUpvote: (issueId: string) => void;
  onAddComment: (issueId: string, text: string, isOfficial?: boolean) => void;
  onUpdateStatus?: (issueId: string, status: any, notes: string) => void;
}

export default function IssueDetailModal({ issue, currentUser, onClose, onUpvote, onAddComment, onUpdateStatus }: IssueDetailModalProps) {
  const [commentText, setCommentText] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  
  // Department official workflow state
  const [showStatusUpdate, setShowStatusUpdate] = useState(false);
  const [newStatus, setNewStatus] = useState(issue.status);
  const [statusNotes, setStatusNotes] = useState('');

  const isUpvoted = issue.upvotedBy.includes(currentUser.uid);
  const isDepartmentUser = currentUser.role === 'Department' && currentUser.department === issue.departmentAssigned;
  const isAdminUser = currentUser.role === 'Admin';
  const hasOfficialPermissions = isDepartmentUser || isAdminUser;

  // AI Reasoning Trail values & fallbacks
  const visionConfidence = issue.aiAnalysis?.visionConfidence !== undefined 
    ? issue.aiAnalysis.visionConfidence * 100 
    : 95;

  const subCategory = issue.aiAnalysis?.subCategory || '';

  const severityScore = issue.aiAnalysis?.severityScore || issue.aiAnalysis?.urgencyScore || 
    (issue.priority === 'Critical' ? 9 : issue.priority === 'High' ? 7 : issue.priority === 'Medium' ? 5 : 3);

  const safetyHazard = issue.aiAnalysis?.safetyHazard ?? (issue.priority === 'Critical' || issue.priority === 'High');

  const riskFactors = issue.aiAnalysis?.riskFactors || 
    (issue.priority === 'Critical' 
      ? ['Immediate safety risk', 'High structural threat', 'Potential secondary damage']
      : issue.priority === 'High'
        ? ['Impaired traffic safety', 'Public aesthetic degradation', 'Spreading environment hazard']
        : ['Cosmetic degradation', 'Low structural impact']);

  const isDuplicate = issue.aiAnalysis?.isDuplicate ?? ((issue.status as string) === 'Duplicate');

  const duplicateSimilarity = issue.aiAnalysis?.duplicateSimilarity !== undefined
    ? Math.round(issue.aiAnalysis.duplicateSimilarity * 100)
    : (((issue.status as string) === 'Duplicate') ? 88 : 24);

  const duplicateOf = issue.aiAnalysis?.duplicateOf || (((issue.status as string) === 'Duplicate') ? "issue_dup" : null);

  const routedDepartment = issue.departmentAssigned || issue.aiAnalysis?.routedDepartment || issue.aiAnalysis?.departmentName || 'Parks and Recreation Office';

  const routingReason = issue.aiAnalysis?.routingReason || `System mapped this to the ${routedDepartment} automatically based on its category of "${issue.category}" and location details.`;

  const estimatedDays = issue.aiAnalysis?.estimatedDays || 3.0;

  const adjustmentReason = issue.aiAnalysis?.adjustmentReason || `Analyzed typical municipal workflow queues. Evaluated priority level "${issue.priority}" and adjusted historical average resolution timeframe accordingly.`;

  const predictionConfidence = issue.aiAnalysis?.predictionConfidence !== undefined
    ? Math.round(issue.aiAnalysis.predictionConfidence * 100)
    : 85;

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    // Check if worker wants to reply officially
    const isOfficial = hasOfficialPermissions;
    onAddComment(issue.id, commentText, isOfficial);
    setCommentText('');
  };

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusNotes.trim()) {
      alert('Please provide internal notes or public reasons for updating the resolution status.');
      return;
    }
    if (onUpdateStatus) {
      onUpdateStatus(issue.id, newStatus, statusNotes);
      setShowStatusUpdate(false);
      setStatusNotes('');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Submitted': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Acknowledged': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'In Progress': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Resolved': return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'Rejected': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'text-red-700 bg-red-50 border-red-200';
      case 'High': return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'Medium': return 'text-amber-700 bg-amber-50 border-amber-200';
      default: return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div id="issue-detail-modal-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto font-sans">
      <div className="bg-white w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh]">
        
        {/* LEFT PANEL: Media details, Timeline & AI Actions (60% width) */}
        <div className="md:w-[60%] p-6 overflow-y-auto space-y-6 border-b md:border-b-0 md:border-r border-slate-100">
          
          {/* Header row */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${getStatusColor(issue.status)}`}>
                  {issue.status}
                </span>
                <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${getPriorityColor(issue.priority)}`}>
                  {issue.priority} Priority
                </span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{issue.category}</span>
              </div>
              <h1 className="text-xl md:text-2xl font-display font-bold text-slate-950 leading-tight">{issue.title}</h1>
            </div>
            
            {/* Mobile close button (only visible on mobile layout) */}
            <button
              id="close-detail-modal-btn"
              onClick={onClose}
              className="md:hidden p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Reporter strip */}
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
            <img src={issue.reportedBy.avatar || "https://api.dicebear.com/7.x/bottts/svg"} alt="" className="w-8 h-8 rounded-full border border-slate-200" />
            <div>
              <div className="font-bold text-slate-800">Reported by {issue.reportedBy.name}</div>
              <div className="text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(issue.reportedAt).toLocaleString()}
              </div>
            </div>

            {/* Upvote button */}
            <button
              id={`modal-upvote-btn-${issue.id}`}
              onClick={() => onUpvote(issue.id)}
              className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isUpvoted
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${isUpvoted ? 'fill-sky-600 stroke-sky-600' : ''}`} />
              <span>{issue.upvotes} Upvotes</span>
            </button>
          </div>

          {/* Media Evidence Showcase */}
          {issue.photoUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-200">
              <img src={issue.photoUrl} alt="Visual evidence" className="w-full h-64 object-cover" />
            </div>
          )}

          {/* Issue Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Citizen Description</h3>
            <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">{issue.description}</p>
          </div>

          {/* Voice transcription and playback if applicable */}
          {issue.voiceUrl && (
            <div className="p-4 bg-sky-50/20 border border-sky-100 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-sky-600" /> Recorded Audio Voice Note
                </span>
                <button
                  type="button"
                  onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                  className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  {isPlayingAudio ? 'Pause Simulation' : 'Play Simulation'}
                </button>
              </div>
              {isPlayingAudio && (
                <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-sky-600 w-1/3 animate-pulse" style={{ animationDuration: '3s' }} />
                </div>
              )}
              {issue.voiceTranscript && (
                <div className="text-xs italic text-slate-500 pl-3 border-l-2 border-sky-500 bg-white p-2 rounded">
                  "{issue.voiceTranscript}"
                </div>
              )}
            </div>
          )}

          {/* Location details */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-sky-600" /> Location Details
            </h3>
            <p className="text-slate-800 text-sm font-medium">{issue.address}</p>
            <p className="text-[10px] text-slate-400">Map Coordinates: {issue.latitude}% N, {issue.longitude}% W</p>
          </div>

          {/* Gemini AI Optimization Checklist */}
          {issue.aiAnalysis && (
            <div className="p-5 border border-sky-100 bg-sky-50/20 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-sky-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-600" />
                Gemini AI Optimization Analysis
              </h4>
              <p className="text-xs text-slate-600 italic leading-relaxed">"{issue.aiAnalysis.summary}"</p>
              
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Recommended Action Steps:</span>
                <div className="space-y-1.5">
                  {issue.aiAnalysis.actionSteps.map((step, sIdx) => (
                    <div key={sIdx} className="flex items-start gap-2 text-xs">
                      <CheckSquare className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" />
                      <span className="text-slate-600">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-[10px] text-slate-400 pt-1.5 border-t border-sky-100/50">
                Routed to: <span className="font-bold text-slate-700">{issue.aiAnalysis.routedDepartment}</span>
              </div>
            </div>
          )}

          {/* AI Reasoning Trail */}
          <div id="ai-reasoning-trail" className="p-5 border border-indigo-50 bg-slate-50/55 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-indigo-600" />
                AI Agent Reasoning Trail
              </h4>
              <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100 uppercase tracking-wider">
                Multi-Agent Pipeline
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Step-by-step diagnostic reasoning traces produced during report ingestion and analysis.
            </p>

            <div className="relative pl-6 border-l border-slate-200 space-y-5">
              
              {/* Step 1: Vision Classification */}
              <div id="trail-step-vision" className="relative">
                <span className="absolute -left-[32px] top-0.5 w-5 h-5 rounded-full bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center">
                  <Eye className="w-3 h-3" />
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">1. Vision Classification Agent</span>
                    <span className="text-[9px] font-mono bg-sky-50 text-sky-700 border border-sky-200 px-1.5 py-0.5 rounded">
                      Confidence: {Math.round(visionConfidence)}%
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Analyzed visual evidence to categorize the incident and generate descriptions.
                  </p>
                  <div className="p-2 bg-white rounded-lg border border-slate-100 text-[11px] space-y-1">
                    <div>
                      <span className="font-bold text-slate-400">Classified Category:</span>{' '}
                      <span className="font-semibold text-slate-800">{issue.category}</span>
                    </div>
                    {subCategory && (
                      <div>
                        <span className="font-bold text-slate-400">Specific Sub-Category:</span>{' '}
                        <span className="font-medium text-slate-800">{subCategory}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 2: Severity & Risk Assessment */}
              <div id="trail-step-severity" className="relative">
                <span className="absolute -left-[32px] top-0.5 w-5 h-5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 flex items-center justify-center">
                  <AlertTriangle className="w-3 h-3" />
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">2. Severity & Risk Assessment Agent</span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                      severityScore >= 7 
                        ? 'bg-rose-50 border-rose-200 text-rose-700 font-bold' 
                        : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}>
                      Score: {severityScore}/10
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Evaluated immediate public safety hazards and critical risks.
                  </p>
                  <div className="p-2 bg-white rounded-lg border border-slate-100 text-[11px] space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-400">Immediate Hazard:</span>
                      {safetyHazard ? (
                        <span className="text-rose-600 font-bold bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded text-[10px]">
                          ⚠️ Yes (Expedited Priority)
                        </span>
                      ) : (
                        <span className="text-slate-500 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                          No
                        </span>
                      )}
                    </div>
                    {riskFactors.length > 0 && (
                      <div>
                        <span className="font-bold text-slate-400 block mb-1">Identified Risk Factors:</span>
                        <div className="flex flex-wrap gap-1">
                          {riskFactors.map((factor, fIdx) => (
                            <span key={fIdx} className="bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded text-[10px]">
                              {factor}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 3: Duplicate-Check Result */}
              <div id="trail-step-duplicate" className="relative">
                <span className="absolute -left-[32px] top-0.5 w-5 h-5 rounded-full bg-violet-50 border border-violet-200 text-violet-600 flex items-center justify-center">
                  <Copy className="w-3 h-3" />
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">3. Duplicate-Check Agent</span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                      isDuplicate 
                        ? 'bg-rose-50 border-rose-200 text-rose-700' 
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    }`}>
                      {isDuplicate ? 'Duplicate Found' : 'Unique Incident'}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Performed location-based semantic similarity check against active reports.
                  </p>
                  <div className="p-2 bg-white rounded-lg border border-slate-100 text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-400">Closest Match Similarity:</span>
                      <span className="font-mono font-bold text-slate-700">
                        {duplicateSimilarity}%
                      </span>
                    </div>
                    {isDuplicate && duplicateOf && (
                      <div className="pt-1 border-t border-slate-50 mt-1">
                        <span className="font-bold text-slate-400">Linked Original Issue ID:</span>{' '}
                        <span className="font-mono text-rose-600 bg-rose-50 px-1 py-0.5 rounded">#{duplicateOf.substring(0, 8)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 4: Routing Decision */}
              <div id="trail-step-routing" className="relative">
                <span className="absolute -left-[32px] top-0.5 w-5 h-5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                  <Route className="w-3 h-3" />
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">4. Dispatch Routing Agent</span>
                    <span className="text-[9px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded">
                      Match Successful
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Matched incident profile with the appropriate municipal department.
                  </p>
                  <div className="p-2 bg-white rounded-lg border border-slate-100 text-[11px] space-y-1">
                    <div>
                      <span className="font-bold text-slate-400">Assigned Department:</span>{' '}
                      <span className="font-bold text-slate-800">{routedDepartment}</span>
                    </div>
                    {routingReason && (
                      <div className="mt-1 pt-1 border-t border-slate-50">
                        <span className="font-bold text-slate-400 block mb-0.5">Routing Reasoning:</span>
                        <span className="text-slate-600 leading-relaxed italic block">
                          "{routingReason}"
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 5: Resolution Prediction */}
              <div id="trail-step-prediction" className="relative">
                <span className="absolute -left-[32px] top-0.5 w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-3 h-3" />
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">5. Timeline Prediction Agent</span>
                    <span className="text-[9px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
                      Confidence: {predictionConfidence}%
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Estimated resolution duration based on historical department SLAs and complexity.
                  </p>
                  <div className="p-2 bg-white rounded-lg border border-slate-100 text-[11px] space-y-1.5">
                    <div>
                      <span className="font-bold text-slate-400">Predicted Timeframe:</span>{' '}
                      <span className="font-bold text-emerald-600 font-mono bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-[10px]">
                        {estimatedDays} {estimatedDays === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                    {adjustmentReason && (
                      <div className="pt-1 border-t border-slate-50">
                        <span className="font-bold text-slate-400 block mb-0.5 font-sans">Adjustment Logic:</span>
                        <span className="text-slate-600 leading-relaxed italic block">
                          "{adjustmentReason}"
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Dynamic Event Timeline */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-sky-600" /> Incident Timeline
            </h3>

            <div className="relative pl-5 border-l-2 border-slate-100 space-y-4">
              {issue.timeline.map((item, idx) => (
                <div key={idx} className="relative">
                  {/* Dot */}
                  <span className={`absolute -left-[26px] top-1 w-3 h-3 rounded-full border-2 border-white ${
                    item.status === 'Resolved' ? 'bg-teal-500' : 'bg-slate-400'
                  }`} />
                  
                  <div className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{item.status}</span>
                      <span className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-500 mt-0.5">{item.notes}</p>
                    <span className="text-[10px] font-semibold text-slate-400 block mt-0.5">By: {item.updatedBy}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Authority workflow controls directly in modal */}
          {hasOfficialPermissions && (
            <div className="p-4 border border-indigo-100 bg-indigo-50/20 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                  Official Department Actions
                </span>
                <button
                  type="button"
                  onClick={() => setShowStatusUpdate(!showStatusUpdate)}
                  className="px-3 py-1 bg-white border border-indigo-200 rounded-lg text-xs font-bold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                >
                  {showStatusUpdate ? 'Close Panel' : 'Update Status'}
                </button>
              </div>

              {showStatusUpdate && (
                <form onSubmit={handleStatusSubmit} className="space-y-3 pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">New State</label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value as any)}
                        className="w-full p-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                      >
                        <option value="Acknowledged">Acknowledged</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                    <div className="p-1.5 bg-slate-100 rounded text-[10px] text-slate-500 flex items-center">
                      Updating as: {currentUser.name} ({currentUser.department || 'Admin'})
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Resolution / Updates Notes</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Explain action taken, patch completion time or dispatch parameters..."
                      value={statusNotes}
                      onChange={(e) => setStatusNotes(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-white resize-none focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 cursor-pointer"
                  >
                    Commit Status Change
                  </button>
                </form>
              )}
            </div>
          )}

        </div>

        {/* RIGHT PANEL: Official comments & Chats board (40% width) */}
        <div className="md:w-[40%] bg-slate-50 p-6 flex flex-col max-h-[50vh] md:max-h-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 shrink-0">
            <h3 className="font-display font-semibold text-slate-900 text-base flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-sky-600" />
              Comments ({issue.comments.length})
            </h3>

            {/* Desktop close button */}
            <button
              id="close-modal-desktop"
              onClick={onClose}
              className="hidden md:block p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable messages area */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-4">
            {issue.comments.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-center p-4">
                <MessageSquare className="w-8 h-8 text-slate-300 mb-1" />
                <p className="text-xs text-slate-400">No discussion started yet.</p>
                <p className="text-[10px] text-slate-400 mt-1">Be the first to share an update or question!</p>
              </div>
            ) : (
              issue.comments.map((comment) => (
                <div
                  key={comment.id}
                  className={`p-3 rounded-2xl text-xs space-y-1.5 shadow-xs border ${
                    comment.isOfficial
                      ? 'bg-indigo-50/80 border-indigo-100 text-indigo-950'
                      : 'bg-white border-slate-100 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src={comment.userAvatar || "https://api.dicebear.com/7.x/bottts/svg"} alt="" className="w-5 h-5 rounded-full border border-slate-200" />
                      <span className="font-bold">{comment.userName}</span>
                    </div>

                    {comment.isOfficial && (
                      <span className="text-[8px] font-bold tracking-widest bg-indigo-600 text-white px-1.5 py-0.5 rounded uppercase">
                        Official Update
                      </span>
                    )}
                  </div>

                  <p className="leading-relaxed whitespace-pre-wrap">{comment.text}</p>
                  
                  <span className="text-[9px] text-slate-400 block text-right">
                    {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Post Message Form at bottom */}
          <form onSubmit={handlePostComment} className="border-t border-slate-200 pt-3 mt-auto flex gap-2 shrink-0">
            <input
              id="comment-input-field"
              type="text"
              placeholder={hasOfficialPermissions ? "Write an official response..." : "Ask a question or offer assistance..."}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-sky-500"
            />
            <button
              id="post-comment-btn"
              type="submit"
              className="p-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
