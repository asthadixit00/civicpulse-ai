import React, { useState, useEffect } from 'react';
import { Compass, FileText, BarChart3, Award, Settings, Shield, LogOut, User, Plus, Bell, Heart, CheckCircle2 } from 'lucide-react';
import { CivicIssue, UserProfile, DepartmentStats, AppNotification } from './types';
import { INITIAL_USERS, INITIAL_DEPARTMENTS, INITIAL_ISSUES } from './data';

// Import Modular Components
import LoginSignup from './components/LoginSignup';
import HomeMapView from './components/HomeMapView';
import ReportIssueForm from './components/ReportIssueForm';
import CommunityFeed from './components/CommunityFeed';
import LeaderboardView from './components/LeaderboardView';
import DepartmentDashboard from './components/DepartmentDashboard';
import AdminDashboard from './components/AdminDashboard';
import IssueDetailModal from './components/IssueDetailModal';

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  // Data State
  const [issues, setIssues] = useState<CivicIssue[]>(INITIAL_ISSUES);
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [departments, setDepartments] = useState<DepartmentStats[]>(INITIAL_DEPARTMENTS);
  
  // Navigation Routing Tab State
  const [activePage, setActivePage] = useState<'Home' | 'Report' | 'Feed' | 'Leaderboard' | 'Department' | 'Admin'>('Home');
  
  // Reporting Pre-Coordinates State
  const [preSelectedLat, setPreSelectedLat] = useState<number | undefined>(undefined);
  const [preSelectedLng, setPreSelectedLng] = useState<number | undefined>(undefined);

  // Selected Detail Modal State
  const [selectedIssueForDetail, setSelectedIssueForDetail] = useState<CivicIssue | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'n1',
      title: 'Water leak acknowledged',
      message: 'Water operations dispatched Crew B to West Industrial.',
      type: 'success',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: false
    },
    {
      id: 'n2',
      title: 'Pothole patch scheduled',
      message: 'Patch Crew 3 is scheduled for temporary Oak Avenue work.',
      type: 'info',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      read: true
    }
  ]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  // Auto scroll top when page shifts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  // Load user from session if needed (optional local caching)
  useEffect(() => {
    const savedUser = localStorage.getItem('civicpulse_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('civicpulse_user', JSON.stringify(user));
    
    // Add user to local state directory if they don't exist yet
    setUsers(prev => {
      if (prev.some(u => u.uid === user.uid)) return prev;
      return [...prev, user];
    });

    // Auto navigate to Home on login
    setActivePage('Home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('civicpulse_user');
    setActivePage('Home');
  };

  // Upvote incident
  const handleUpvoteIssue = (issueId: string) => {
    if (!currentUser) return;

    setIssues(prevIssues => {
      return prevIssues.map(issue => {
        if (issue.id === issueId) {
          const upvotedIndex = issue.upvotedBy.indexOf(currentUser.uid);
          let newUpvotes = issue.upvotes;
          let newUpvotedBy = [...issue.upvotedBy];

          if (upvotedIndex > -1) {
            // Already upvoted, remove it
            newUpvotes -= 1;
            newUpvotedBy.splice(upvotedIndex, 1);
          } else {
            // Add upvote
            newUpvotes += 1;
            newUpvotedBy.push(currentUser.uid);
          }

          const updatedIssue = {
            ...issue,
            upvotes: newUpvotes,
            upvotedBy: newUpvotedBy
          };

          // If the detail modal is showing this issue, sync it!
          if (selectedIssueForDetail?.id === issueId) {
            setSelectedIssueForDetail(updatedIssue);
          }

          return updatedIssue;
        }
        return issue;
      });
    });
  };

  // Add Comment on Public board
  const handleAddComment = (issueId: string, text: string, isOfficial = false) => {
    if (!currentUser) return;

    const newComment = {
      id: 'comment_' + Math.random().toString(36).substr(2, 9),
      uid: currentUser.uid,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      text: text,
      timestamp: new Date().toISOString(),
      isOfficial: isOfficial
    };

    setIssues(prevIssues => {
      return prevIssues.map(issue => {
        if (issue.id === issueId) {
          const updatedIssue = {
            ...issue,
            comments: [...issue.comments, newComment]
          };

          if (selectedIssueForDetail?.id === issueId) {
            setSelectedIssueForDetail(updatedIssue);
          }

          return updatedIssue;
        }
        return issue;
      });
    });
  };

  // Update Status by workers/admin
  const handleUpdateStatus = (issueId: string, newStatus: any, notes: string) => {
    if (!currentUser) return;

    setIssues(prevIssues => {
      return prevIssues.map(issue => {
        if (issue.id === issueId) {
          const timelineEntry = {
            status: newStatus,
            notes: notes,
            timestamp: new Date().toISOString(),
            updatedBy: `${currentUser.name} (${currentUser.role})`
          };

          const updatedIssue = {
            ...issue,
            status: newStatus,
            updatedAt: new Date().toISOString(),
            timeline: [...issue.timeline, timelineEntry]
          };

          if (selectedIssueForDetail?.id === issueId) {
            setSelectedIssueForDetail(updatedIssue);
          }

          // Gamification: If resolving, award points to the original reporter!
          if (newStatus === 'Resolved') {
            setUsers(prevUsers => {
              return prevUsers.map(usr => {
                if (usr.uid === issue.reportedBy.uid) {
                  return {
                    ...usr,
                    points: usr.points + 100, // 100 bonus resolution points!
                    badges: usr.points + 100 >= 300 && !usr.badges.includes('Master Resolver') 
                      ? [...usr.badges, 'Master Resolver'] 
                      : usr.badges
                  };
                }
                return usr;
              });
            });

            // If the current user was the reporter, update their active profile points in-state too!
            if (currentUser.uid === issue.reportedBy.uid) {
              setCurrentUser(prev => prev ? { ...prev, points: prev.points + 100 } : null);
            }
          }

          return updatedIssue;
        }
        return issue;
      });
    });

    // Send dispatch notification
    const newNotif: AppNotification = {
      id: 'notif_' + Math.random().toString(36).substr(2, 9),
      title: `Status set to: ${newStatus}`,
      message: `Notes: "${notes.slice(0, 40)}..."`,
      type: newStatus === 'Resolved' ? 'success' : 'info',
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Submit completely new issue from Form
  const handleSubmitIssue = (newIssuePayload: any, aiData?: any) => {
    if (!currentUser) return;

    const customId = 'issue_' + (issues.length + 1);
    
    const finalNewIssue: CivicIssue = {
      id: customId,
      title: newIssuePayload.title,
      description: newIssuePayload.description,
      category: newIssuePayload.category,
      status: 'Submitted',
      latitude: newIssuePayload.latitude,
      longitude: newIssuePayload.longitude,
      address: newIssuePayload.address,
      photoUrl: newIssuePayload.photoUrl,
      voiceUrl: newIssuePayload.voiceUrl,
      voiceTranscript: newIssuePayload.voiceTranscript,
      reportedBy: {
        uid: currentUser.uid,
        name: currentUser.name,
        email: currentUser.email,
        avatar: currentUser.avatar
      },
      reportedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      upvotes: 1,
      upvotedBy: [currentUser.uid], // Auto upvote by reporter
      departmentAssigned: newIssuePayload.departmentAssigned,
      priority: newIssuePayload.priority,
      timeline: [
        {
          status: 'Submitted',
          notes: aiData ? `AI Categorization Summary: "${aiData.summary}"` : 'Issue submitted by citizen.',
          timestamp: new Date().toISOString(),
          updatedBy: aiData ? 'CivicPulse AI Routing Core' : 'System Intake'
        }
      ],
      comments: [],
      aiAnalysis: aiData ? {
        urgencyScore: aiData.urgencyScore,
        actionSteps: aiData.actionSteps,
        summary: aiData.summary,
        routedDepartment: aiData.routedDepartment
      } : undefined
    };

    setIssues(prev => [finalNewIssue, ...prev]);

    // Update citizen score for contributing (+50 points)
    setUsers(prevUsers => {
      return prevUsers.map(usr => {
        if (usr.uid === currentUser.uid) {
          const updatedUser = {
            ...usr,
            points: usr.points + 50,
            badges: usr.points + 50 >= 100 && !usr.badges.includes('Pothole Patrol')
              ? [...usr.badges, 'Pothole Patrol']
              : usr.badges
          };
          return updatedUser;
        }
        return usr;
      });
    });

    // Update active current user state points
    setCurrentUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        points: prev.points + 50
      };
    });

    // Create Notification
    const newNotif: AppNotification = {
      id: 'n_new_' + Math.random().toString(36).substr(2, 9),
      title: 'New Issue Registered',
      message: `Your report "${newIssuePayload.title.slice(0, 30)}" is safely filed! Earned +50 XP.`,
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Return to community feed
    setActivePage('Feed');
  };

  // Nav helper from map pin to reporting
  const handleMapReportTrigger = (lat: number, lng: number) => {
    setPreSelectedLat(lat);
    setPreSelectedLng(lng);
    setActivePage('Report');
  };

  // Update user privilege role in state
  const handleUpdateUserRole = (uid: string, newRole: any, department?: string) => {
    setUsers(prev => prev.map(u => {
      if (u.uid === uid) {
        const updated = {
          ...u,
          role: newRole,
          department: department
        };
        // If updating current logged in user, sync!
        if (currentUser?.uid === uid) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  // Unread notifications count
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans selection:bg-sky-500/25 text-slate-800">
      
      {!currentUser ? (
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-900 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-900 p-4">
          <div className="w-full max-w-md">
            <LoginSignup onLoginSuccess={handleLoginSuccess} />
          </div>
        </div>
      ) : (
        <>
          {/* DESKTOP SIDEBAR NAVIGATION */}
          <aside className="hidden md:flex w-64 bg-slate-900 flex-shrink-0 flex-col border-r border-slate-800 text-slate-300">
            {/* Sidebar Brand header */}
            <div className="p-6">
              <div
                onClick={() => setActivePage('Home')}
                className="flex items-center gap-2.5 text-sky-400 mb-8 cursor-pointer group"
              >
                <div className="w-8 h-8 bg-sky-500/20 rounded-lg flex items-center justify-center border border-sky-500/40 group-hover:rotate-45 transition-transform duration-500">
                  <Compass className="w-5 h-5 text-sky-400" />
                </div>
                <span className="font-display font-extrabold text-xl tracking-tight text-white">
                  CivicPulse <span className="text-sky-400">AI</span>
                </span>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1.5">
                <button
                  id="nav-home-btn"
                  onClick={() => setActivePage('Home')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activePage === 'Home'
                      ? 'bg-sky-600/10 text-sky-400 border-l-2 border-sky-500 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Compass className="w-4.5 h-4.5 shrink-0" />
                  <span>Map View</span>
                </button>

                <button
                  id="nav-feed-btn"
                  onClick={() => setActivePage('Feed')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activePage === 'Feed'
                      ? 'bg-sky-600/10 text-sky-400 border-l-2 border-sky-500 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <FileText className="w-4.5 h-4.5 shrink-0" />
                  <span>Community Feed</span>
                </button>

                <button
                  id="nav-report-btn"
                  onClick={() => { setPreSelectedLat(undefined); setPreSelectedLng(undefined); setActivePage('Report'); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activePage === 'Report'
                      ? 'bg-sky-600/10 text-sky-400 border-l-2 border-sky-500 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Plus className="w-4.5 h-4.5 shrink-0 text-sky-400" />
                  <span>File Report</span>
                </button>

                <button
                  id="nav-leaderboard-btn"
                  onClick={() => setActivePage('Leaderboard')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activePage === 'Leaderboard'
                      ? 'bg-sky-600/10 text-sky-400 border-l-2 border-sky-500 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Award className="w-4.5 h-4.5 shrink-0" />
                  <span>Leaderboard</span>
                </button>

                {/* Management section header */}
                {(currentUser.role === 'Department' || currentUser.role === 'Admin') && (
                  <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Management
                  </div>
                )}

                {/* Department specific role links */}
                {currentUser.role === 'Department' && (
                  <button
                    id="nav-dept-btn"
                    onClick={() => setActivePage('Department')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      activePage === 'Department'
                        ? 'bg-sky-600/15 text-sky-400 border-l-2 border-sky-500 font-bold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Settings className="w-4.5 h-4.5 animate-spin text-sky-500" style={{ animationDuration: '8s' }} />
                    <span>Agency Panel</span>
                  </button>
                )}

                {/* Admin specific role links */}
                {currentUser.role === 'Admin' && (
                  <button
                    id="nav-admin-btn"
                    onClick={() => setActivePage('Admin')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      activePage === 'Admin'
                        ? 'bg-sky-600/15 text-sky-400 border-l-2 border-sky-500 font-bold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Shield className="w-4.5 h-4.5 text-rose-400" />
                    <span>Admin Console</span>
                  </button>
                )}
              </nav>
            </div>

            {/* Live AI Pulse Status widget */}
            <div className="mt-auto p-4">
              <div className="bg-slate-800/60 border border-slate-700/40 rounded-xl p-4 space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[9px] font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" /> Live AI Signal
                </span>
                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                  {(() => {
                    const criticalIssue = issues.find(i => i.status !== 'Resolved' && i.priority === 'Critical');
                    if (criticalIssue) {
                      return `Urgent issue: "${criticalIssue.title}" requires immediate city dispatch.`;
                    }
                    const activeCount = issues.filter(i => i.status !== 'Resolved').length;
                    if (activeCount > 0) {
                      return `${activeCount} municipal service requests are being triaged.`;
                    }
                    return 'All neighborhood utilities reporting normal operations.';
                  })()}
                </p>
              </div>
            </div>

            {/* Profile widget in left sidebar */}
            <div className="p-4 border-t border-slate-800/60 bg-slate-950/20">
              <div className="flex items-center gap-3">
                <img
                  src={currentUser.avatar || "https://api.dicebear.com/7.x/bottts/svg"}
                  alt=""
                  className="w-10 h-10 rounded-full border border-sky-500/50 shrink-0 object-cover bg-slate-800"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {currentUser.role === 'Citizen' ? `Citizen • ${currentUser.points} XP` : currentUser.role}
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* MOBILE NAVIGATION HEADER (Only on mobile viewport) */}
          <header className="md:hidden sticky top-0 bg-slate-900 text-white border-b border-slate-800 z-40 px-4 py-3 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-sky-400" />
                <span className="font-display font-extrabold text-base tracking-tight">
                  CivicPulse <span className="text-sky-400">AI</span>
                </span>
              </div>

              {/* Mobile Right Icons */}
              <div className="flex items-center gap-3.5">
                {/* Notifications dropdown trigger */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg relative cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
                    )}
                  </button>
                </div>

                <button
                  onClick={handleLogout}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          {/* MOBILE LOWER NAVIGATION TAB BAR */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 py-2.5 z-40 flex items-center justify-around text-slate-400 text-[9px] uppercase font-bold tracking-wider select-none shadow-lg">
            <button
              onClick={() => setActivePage('Home')}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activePage === 'Home' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'}`}
            >
              <Compass className="w-4.5 h-4.5" />
              <span>Map</span>
            </button>
            
            <button
              onClick={() => setActivePage('Feed')}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activePage === 'Feed' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'}`}
            >
              <FileText className="w-4.5 h-4.5" />
              <span>Feed</span>
            </button>

            <button
              onClick={() => { setPreSelectedLat(undefined); setPreSelectedLng(undefined); setActivePage('Report'); }}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activePage === 'Report' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'}`}
            >
              <Plus className="w-4.5 h-4.5" />
              <span>Report</span>
            </button>

            <button
              onClick={() => setActivePage('Leaderboard')}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activePage === 'Leaderboard' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'}`}
            >
              <Award className="w-4.5 h-4.5" />
              <span>Scores</span>
            </button>

            {currentUser.role === 'Department' && (
              <button
                onClick={() => setActivePage('Department')}
                className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activePage === 'Department' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'}`}
              >
                <Settings className="w-4.5 h-4.5" />
                <span>Agency</span>
              </button>
            )}

            {currentUser.role === 'Admin' && (
              <button
                onClick={() => setActivePage('Admin')}
                className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activePage === 'Admin' ? 'text-sky-400 font-bold' : 'hover:text-slate-200'}`}
              >
                <Shield className="w-4.5 h-4.5" />
                <span>Admin</span>
              </button>
            )}
          </div>

          {/* MAIN CONTENT CONTAINER */}
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden pb-16 md:pb-0">
            {/* DESKTOP HEADER BAR (Only visible on desktop) */}
            <header className="hidden md:flex h-16 bg-white border-b border-slate-200 items-center justify-between px-6 flex-shrink-0 z-30">
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-bold text-slate-800 font-display">
                  {(() => {
                    switch (activePage) {
                      case 'Home': return 'Active Incident Map';
                      case 'Feed': return 'Community Bulletin Feed';
                      case 'Report': return 'File Hyperlocal Civic Report';
                      case 'Leaderboard': return 'Citizen Honors Board';
                      case 'Department': return 'Agency Operations Dashboard';
                      case 'Admin': return 'Municipal Command Center';
                      default: return 'CivicPulse Platform';
                    }
                  })()}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100 flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Node
                </span>
              </div>

              {/* Header Right-hand actions */}
              <div className="flex items-center gap-4">
                {/* Notifications Bell Dropdown */}
                <div className="relative">
                  <button
                    id="notif-dropdown-trigger"
                    onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                    className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 relative cursor-pointer"
                  >
                    <Bell className="w-4.5 h-4.5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
                    )}
                  </button>

                  {showNotificationsDropdown && (
                    <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-3.5 z-50 text-xs space-y-2">
                      <div className="flex items-center justify-between font-bold border-b border-slate-100 pb-1.5 text-slate-400 text-[10px] uppercase tracking-wider">
                        <span>Notifications</span>
                        <button
                          onClick={() => setNotifications(prev => prev.map(n => ({...n, read: true})))}
                          className="text-[9px] text-sky-600 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      </div>

                      <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                        {notifications.map(n => (
                          <div key={n.id} className={`p-2 rounded-xl border ${n.read ? 'bg-slate-50 border-slate-50' : 'bg-sky-50/20 border-sky-100'}`}>
                            <div className="font-bold text-slate-800 flex items-center justify-between gap-1">
                              <span>{n.title}</span>
                              {!n.read && <span className="w-1.5 h-1.5 bg-sky-500 rounded-full" />}
                            </div>
                            <p className="text-slate-500 text-[10px] leading-relaxed mt-0.5">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Points indicator for Citizens */}
                {currentUser.role === 'Citizen' && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 border border-sky-100 rounded-xl text-sky-800 text-xs font-bold font-mono">
                    <Heart className="w-3.5 h-3.5 text-sky-500 fill-sky-500" />
                    <span>{currentUser.points} XP</span>
                  </div>
                )}

                {/* Report button Shortcut */}
                {activePage !== 'Report' && (
                  <button
                    onClick={() => { setPreSelectedLat(undefined); setPreSelectedLng(undefined); setActivePage('Report'); }}
                    className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    Report Issue
                  </button>
                )}

                <button
                  id="header-logout-btn"
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                  title="Log Out"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            </header>

            {/* Mobile notification dropdown (absolute cover) */}
            {showNotificationsDropdown && (
              <div className="md:hidden absolute top-[53px] left-0 right-0 bg-white border-b border-slate-200 p-4 z-40 shadow-lg text-xs space-y-2">
                <div className="flex items-center justify-between font-bold border-b border-slate-100 pb-1.5 text-slate-400 text-[10px] uppercase tracking-wider">
                  <span>Notifications ({unreadCount} unread)</span>
                  <button
                    onClick={() => { setNotifications(prev => prev.map(n => ({...n, read: true}))); setShowNotificationsDropdown(false); }}
                    className="text-[9px] text-sky-600 hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-0.5">
                  {notifications.map(n => (
                    <div key={n.id} className={`p-2 rounded-xl border ${n.read ? 'bg-slate-50 border-slate-50' : 'bg-sky-50/20 border-sky-100'}`}>
                      <div className="font-bold text-slate-800 flex items-center justify-between gap-1">
                        <span>{n.title}</span>
                        {!n.read && <span className="w-1.5 h-1.5 bg-sky-500 rounded-full" />}
                      </div>
                      <p className="text-slate-500 text-[10px] mt-0.5 leading-relaxed">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ACTIVE PAGE SWITCH LAYOUT */}
            <main className="flex-1 overflow-y-auto bg-slate-50">
              {(() => {
                switch (activePage) {
                  case 'Home':
                    return (
                      <HomeMapView
                        issues={issues}
                        onSelectIssue={(issue) => setSelectedIssueForDetail(issue)}
                        onNavigateToReport={handleMapReportTrigger}
                      />
                    );
                  case 'Report':
                    return (
                      <ReportIssueForm
                        currentUser={currentUser}
                        initialLat={preSelectedLat}
                        initialLng={preSelectedLng}
                        onSubmitIssue={handleSubmitIssue}
                        onNavigateToHome={() => setActivePage('Home')}
                      />
                    );
                  case 'Feed':
                    return (
                      <CommunityFeed
                        issues={issues}
                        currentUser={currentUser}
                        onSelectIssue={(issue) => setSelectedIssueForDetail(issue)}
                        onUpvoteIssue={handleUpvoteIssue}
                      />
                    );
                  case 'Leaderboard':
                    return (
                      <LeaderboardView
                        citizens={users}
                        departments={departments}
                      />
                    );
                  case 'Department':
                    return (
                      <DepartmentDashboard
                        currentUser={currentUser}
                        issues={issues}
                        onSelectIssue={(issue) => setSelectedIssueForDetail(issue)}
                        onUpdateStatus={handleUpdateStatus}
                        onAddComment={handleAddComment}
                      />
                    );
                  case 'Admin':
                    return (
                      <AdminDashboard
                        issues={issues}
                        users={users}
                        departments={departments}
                        onUpdateUserRole={handleUpdateUserRole}
                      />
                    );
                  default:
                    return <div className="text-center py-10 font-bold">Page state error</div>;
                }
              })()}

              {/* PUBLIC GLOBAL FOOTER */}
              <footer className="bg-white border-t border-slate-200 py-6 px-6 text-center text-xs text-slate-400 mt-12 font-sans">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                  <span className="font-medium text-slate-400">
                    © 2026 CivicPulse AI. Managed by Municipal Code Operations.
                  </span>
                  <div className="flex gap-4 items-center flex-wrap">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-sky-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" /> All Node systems online
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="hover:underline cursor-pointer">Privacy Charter</span>
                    <span className="hover:underline cursor-pointer">Technical Guidelines</span>
                  </div>
                </div>
              </footer>
            </main>
          </div>
        </>
      )}

      {/* INCIDENT DETAILS INTERACTIVE MODAL OVERLAY */}
      {selectedIssueForDetail && (
        <IssueDetailModal
          issue={selectedIssueForDetail}
          currentUser={currentUser || INITIAL_USERS[0]}
          onClose={() => setSelectedIssueForDetail(null)}
          onUpvote={handleUpvoteIssue}
          onAddComment={handleAddComment}
          onUpdateStatus={handleUpdateStatus}
        />
      )}

    </div>
  );
}
