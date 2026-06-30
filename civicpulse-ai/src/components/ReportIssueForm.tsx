import React, { useState, useRef, useEffect } from 'react';
import { Camera, Mic, MapPin, Upload, Sparkles, Check, Play, Square, RefreshCw, Trash2, ArrowRight } from 'lucide-react';
import { IssueCategory, CivicIssue, UserProfile } from '../types';

interface ReportIssueFormProps {
  currentUser: UserProfile;
  initialLat?: number;
  initialLng?: number;
  onSubmitIssue: (issue: Omit<CivicIssue, 'id' | 'reportedBy' | 'reportedAt' | 'updatedAt' | 'upvotes' | 'upvotedBy' | 'timeline' | 'comments'>, aiData?: any) => void;
  onNavigateToHome: () => void;
}

export default function ReportIssueForm({ currentUser, initialLat, initialLng, onSubmitIssue, onNavigateToHome }: ReportIssueFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Others');
  const [latitude, setLatitude] = useState(initialLat || 50);
  const [longitude, setLongitude] = useState(initialLng || 50);
  const [address, setAddress] = useState('Select coordinates on the map');
  
  // Photo State
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [isCapturingPhoto, setIsCapturingPhoto] = useState(false);

  // Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceUrl, setVoiceUrl] = useState<string>('');
  const [voiceBase64, setVoiceBase64] = useState<string>('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // AI Loading and Results State
  const [isAIAnalyzing, setIsAIAnalyzing] = useState(false);
  const [aiAnalysisResult, setAIAnalysisResult] = useState<{
    category: IssueCategory;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    urgencyScore: number;
    summary: string;
    actionSteps: string[];
    routedDepartment: string;
  } | null>(null);

  // Handle address lookup based on coordinates
  useEffect(() => {
    // Generate realistic address based on coordinates
    const streets = ['Oak Avenue', 'Elm Street', 'Main Street Blvd', 'West Street', 'Pine Lane', 'Maple Blvd'];
    const neighborhoods = ['Heights', 'Downtown Commercial', 'East District', 'West Industrial', 'Riverdale'];
    
    const streetIndex = Math.floor((latitude + longitude) % streets.length);
    const nhIndex = Math.floor((latitude * 3 + longitude * 7) % neighborhoods.length);
    const blockNum = Math.floor((latitude * 12 + longitude * 18) % 800) + 50;

    setAddress(`${blockNum} ${streets[streetIndex]}, ${neighborhoods[nhIndex]} Neighborhood`);
  }, [latitude, longitude]);

  // Voice recording simulation timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  // Handle Photo upload / Select mock photo
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoUrl(result);
        setPhotoBase64(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const loadMockPhoto = (type: string) => {
    setIsCapturingPhoto(true);
    setTimeout(() => {
      let mockUrl = '';
      let desc = '';
      let cat: IssueCategory = 'Others';

      switch (type) {
        case 'pothole':
          mockUrl = 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600';
          desc = 'Large asphalt pothole on the crosswalk causing vehicles to swerve dangerously.';
          cat = 'Roads & Potholes';
          break;
        case 'garbage':
          mockUrl = 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600';
          desc = 'Severe trash build-up overflowing from the main commercial containment bins.';
          cat = 'Sanitation & Waste';
          break;
        case 'streetlight':
          mockUrl = 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600';
          desc = 'Multiple municipal light poles completely dead along the residential park side.';
          cat = 'Streetlights & Power';
          break;
        case 'leak':
          mockUrl = 'https://images.unsplash.com/photo-1542013936693-8848e574047a?w=600';
          desc = 'Pressurized water bursting from the subterranean joint under the commercial parking bay.';
          cat = 'Water & Sewage';
          break;
      }

      setPhotoUrl(mockUrl);
      setPhotoBase64(mockUrl); // Express backend handles both URL or Base64
      setTitle(`Urgent: ${cat} issue detected near ${address.split(',')[0]}`);
      setDescription(desc);
      setCategory(cat);
      setIsCapturingPhoto(false);
    }, 600);
  };

  // Voice recording triggers
  const startRecording = () => {
    setVoiceUrl('');
    setVoiceTranscript('');
    setRecordingSeconds(0);
    setIsRecording(true);
  };

  const stopRecording = () => {
    setIsRecording(false);
    // Simulate audio blob and transcription
    const mockTranscripts = [
      "Hello, I am reporting water bursting out of the sewer drain on Main Street. It is flooding the entire parking lot and starting to smell bad. Please send someone immediately.",
      "The streetlight right in front of my house has been flashing and now it's completely dark. It makes the block feel very unsafe at night.",
      "There is a huge pile of garbage bags dumped on the sidewalk here, it's blocking the wheelchair ramp and stray dogs are tearing it open.",
      "A massive pothole has opened up in the center lane. It's so deep that several cars have had to brake suddenly, creating a massive hazard."
    ];

    const matchingTranscript = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
    
    setVoiceUrl('#mock-audio-recording.webm');
    setVoiceBase64('data:audio/webm;base64,GkXfo6NChoEBQveBAULygQST...'); // Dummy base64 header
    setVoiceTranscript(matchingTranscript);

    // Auto append transcript to description if it's currently empty
    if (!description) {
      setDescription(matchingTranscript);
    }
  };

  // Call Express API to analyze issue with Gemini AI
  const triggerAIAnalysis = async () => {
    setIsAIAnalyzing(true);
    setAIAnalysisResult(null);

    try {
      const response = await fetch('/api/analyze-issue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title,
          description,
          category,
          photoBase64: photoBase64,
          voiceBase64: voiceBase64
        })
      });

      const data = await response.json();
      if (data.success && data.analysis) {
        setAIAnalysisResult(data.analysis);
        // Sync state with AI decisions!
        if (data.analysis.category) setCategory(data.analysis.category);
      } else {
        throw new Error(data.error || 'AI assessment failed');
      }
    } catch (e) {
      console.error(e);
      // Generate client-side fallback if backend fails or times out
      const fallbackResult = {
        category: category || 'Others',
        priority: 'High' as const,
        urgencyScore: 8,
        summary: `Empirical civic review of: "${title || 'Reported Issue'}". Initial diagnosis indicates structural failure demanding expedited agency delegation.`,
        actionSteps: [
          'Register and index geo-tagged assets.',
          'Schedule active physical site audit.',
          'Notify relevant supervisor of priority hazard.'
        ],
        routedDepartment: category === 'Roads & Potholes' ? 'Municipal Roads Department' :
                          category === 'Sanitation & Waste' ? 'Sanitation & Environmental Services' :
                          category === 'Water & Sewage' ? 'Water Board & Sewage Department' : 'General Municipal Admin'
      };
      setAIAnalysisResult(fallbackResult);
    } finally {
      setIsAIAnalyzing(false);
    }
  };

  // Form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      alert('Please fill out the Title and Description of the issue.');
      return;
    }

    const priority = aiAnalysisResult?.priority || (category === 'Roads & Potholes' || category === 'Water & Sewage' ? 'High' : 'Medium');
    const department = aiAnalysisResult?.routedDepartment || (
      category === 'Roads & Potholes' ? 'Municipal Roads Department' :
      category === 'Sanitation & Waste' ? 'Sanitation & Environmental Services' :
      category === 'Water & Sewage' ? 'Water Board & Sewage Department' : 'General Municipal Admin'
    );

    const newIssuePayload = {
      title,
      description,
      category,
      status: 'Submitted' as const,
      latitude,
      longitude,
      address,
      photoUrl: photoUrl || undefined,
      voiceUrl: voiceUrl || undefined,
      voiceTranscript: voiceTranscript || undefined,
      priority,
      departmentAssigned: department
    };

    onSubmitIssue(newIssuePayload, aiAnalysisResult);
  };

  return (
    <div id="report-issue-container" className="max-w-4xl mx-auto p-4 font-sans space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-600" />
            File Hyperlocal Civic Report
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Capture, describe, and let Gemini AI route your report to the correct municipal agency instantly.
          </p>
        </div>
        <button
          onClick={onNavigateToHome}
          className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors self-start cursor-pointer"
        >
          ← Cancel & Return
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Side: Photo, Voice, Geolocation (Columns 2/5) */}
        <div className="lg:col-span-2 space-y-5">
          
          {/* PHOTO UPLOADER */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-emerald-600" />
              1. Visual Evidence
            </label>

            {photoUrl ? (
              <div className="relative group rounded-xl overflow-hidden border border-slate-200">
                <img src={photoUrl} alt="Issue preview" className="w-full h-44 object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setPhotoUrl(''); setPhotoBase64(''); }}
                    className="p-2 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-xl p-6 transition-all bg-slate-50/50 flex flex-col items-center text-center relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                <span className="text-xs font-bold text-slate-700">Drag & Drop or Click to Upload</span>
                <span className="text-[10px] text-slate-400 mt-1">JPEG, PNG up to 10MB</span>
              </div>
            )}

            {/* Quick Simulation Options */}
            {!photoUrl && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] text-slate-400 font-semibold block">Or select simulated incident photo:</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadMockPhoto('pothole')}
                    className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-700 transition-all text-left cursor-pointer truncate"
                  >
                    🕳️ School Pothole
                  </button>
                  <button
                    type="button"
                    onClick={() => loadMockPhoto('garbage')}
                    className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-700 transition-all text-left cursor-pointer truncate"
                  >
                    🗑️ Trash Accumulation
                  </button>
                  <button
                    type="button"
                    onClick={() => loadMockPhoto('streetlight')}
                    className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-700 transition-all text-left cursor-pointer truncate"
                  >
                    💡 Dark Streetlamps
                  </button>
                  <button
                    type="button"
                    onClick={() => loadMockPhoto('leak')}
                    className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-medium text-slate-600 hover:border-emerald-500 hover:text-emerald-700 transition-all text-left cursor-pointer truncate"
                  >
                    💧 Ruptured Water Main
                  </button>
                </div>
              </div>
            )}
            {isCapturingPhoto && (
              <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1.5 animate-pulse justify-center">
                <RefreshCw className="w-3 h-3 animate-spin" /> Simulating photo snap...
              </div>
            )}
          </div>

          {/* VOICE RECORDER */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-emerald-600" />
              2. Spoken Voice Note
            </label>

            {isRecording ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex flex-col items-center justify-center space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
                  <span className="font-mono text-sm font-bold text-red-700">
                    Recording: {Math.floor(recordingSeconds / 60).toString().padStart(2, '0')}:{(recordingSeconds % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                {/* Glowing audio wave visualization */}
                <div className="flex items-center justify-center gap-1 h-8 w-44">
                  {[...Array(12)].map((_, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${Math.random() * 100}%` }}
                      className="w-1 bg-red-500 rounded-full animate-pulse"
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={stopRecording}
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Square className="w-3 h-3" /> Stop & Transcribe
                </button>
              </div>
            ) : voiceUrl ? (
              <div className="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span className="font-semibold">Voice note recorded</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setVoiceUrl(''); setVoiceTranscript(''); }}
                    className="p-1 hover:bg-slate-200 text-slate-500 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {voiceTranscript && (
                  <div className="p-2 bg-white rounded-lg border border-slate-100 text-[11px] italic text-slate-500 line-clamp-3">
                    "{voiceTranscript}"
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-xs text-slate-500 max-w-[200px]">
                  Explain the issue vocally. Ideal for quick, hand-free reports.
                </div>
                <button
                  type="button"
                  onClick={startRecording}
                  className="p-3 bg-slate-950 text-white hover:bg-slate-800 rounded-full hover:scale-105 transition-all shadow-md cursor-pointer"
                >
                  <Mic className="w-5 h-5 text-emerald-400" />
                </button>
              </div>
            )}
          </div>

          {/* GEOLOCATION COORDINATE PICKER */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              3. Relocate Incident Pin
            </label>

            {/* Micro map canvas segment */}
            <div className="h-32 border border-slate-100 rounded-xl bg-slate-50 overflow-hidden relative">
              <svg
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setLongitude(Math.round(((e.clientX - rect.left) / rect.width) * 100));
                  setLatitude(Math.round(((e.clientY - rect.top) / rect.height) * 100));
                }}
                className="w-full h-full cursor-crosshair"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <rect width="100" height="100" fill="#f8fafc" />
                {/* Simulated streets lines */}
                <line x1="15" y1="0" x2="15" y2="100" stroke="#e2e8f0" strokeWidth="2" />
                <line x1="45" y1="0" x2="45" y2="100" stroke="#e2e8f0" strokeWidth="2" />
                <line x1="0" y1="35" x2="100" y2="35" stroke="#e2e8f0" strokeWidth="2" />
                <line x1="0" y1="75" x2="100" y2="75" stroke="#e2e8f0" strokeWidth="2" />
                
                {/* Active marker pin */}
                <circle cx={longitude} cy={latitude} r="3" fill="#ef4444" className="animate-bounce" />
                <circle cx={longitude} cy={latitude} r="1.5" fill="#ffffff" />
              </svg>
              <div className="absolute bottom-2 left-2 right-2 bg-slate-900/95 text-white py-1 px-2 rounded text-[9px] truncate pointer-events-none">
                📌 {address}
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>Lat: {latitude}% | Lng: {longitude}%</span>
              <span>Tap micro-map to reposition</span>
            </div>
          </div>

        </div>

        {/* Right Side: Form Inputs, AI Assistant, Submit (Columns 3/5) */}
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Issue Title *</label>
              <input
                id="report-title-input"
                type="text"
                required
                placeholder="E.g., Huge pothole on school crossing line"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 bg-slate-50/30"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Detailed Description *</label>
              <textarea
                id="report-desc-input"
                required
                rows={4}
                placeholder="Describe what is wrong, how long it has been like this, and what the immediate hazards are..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 bg-slate-50/30 resize-none"
              />
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Incident Category</label>
              <select
                id="report-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 bg-white"
              >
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

            {/* AI Assistant Analyzer */}
            <div className="border border-emerald-100 bg-emerald-50/30 rounded-xl p-4 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                  Gemini AI Routing Optimizer
                </span>
                
                <button
                  type="button"
                  onClick={triggerAIAnalysis}
                  disabled={isAIAnalyzing || (!title && !description)}
                  className="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer select-none transition-colors"
                >
                  {isAIAnalyzing ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" /> Pre-Analyze & Route
                    </>
                  )}
                </button>
              </div>

              {isAIAnalyzing ? (
                <div className="py-4 flex flex-col items-center justify-center text-center space-y-2">
                  <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs text-slate-500 font-medium">Gemini AI is examining images, voices and log records...</span>
                </div>
              ) : aiAnalysisResult ? (
                <div className="space-y-3 text-xs bg-white p-3 border border-emerald-100 rounded-lg shadow-inner">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 bg-slate-50 rounded">
                      <span className="text-[10px] text-slate-400 font-semibold block">PRIORITY</span>
                      <span className={`font-bold ${
                        aiAnalysisResult.priority === 'Critical' ? 'text-red-600' :
                        aiAnalysisResult.priority === 'High' ? 'text-amber-600' : 'text-slate-700'
                      }`}>{aiAnalysisResult.priority} (Urgency: {aiAnalysisResult.urgencyScore}/10)</span>
                    </div>
                    <div className="p-2 bg-slate-50 rounded">
                      <span className="text-[10px] text-slate-400 font-semibold block">ROUTED DEPARTMENT</span>
                      <span className="font-bold text-slate-700">{aiAnalysisResult.routedDepartment}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">AI SUMMARY</span>
                    <p className="text-slate-600 leading-relaxed italic">"{aiAnalysisResult.summary}"</p>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block mb-1">RECOMMENDED ACTIONS</span>
                    <ul className="space-y-1 pl-1">
                      {aiAnalysisResult.actionSteps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-1.5 text-slate-500">
                          <span className="mt-1 w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Input a title/description or upload media, then click 'Pre-Analyze' to let Gemini auto-detect category, priority, and suggest immediate actions!
                </p>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onNavigateToHome}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-emerald-600 text-white hover:bg-emerald-700 text-sm font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-600/15"
              >
                Submit Report <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </form>
    </div>
  );
}
