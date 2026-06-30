export type IssueStatus = 'Submitted' | 'Acknowledged' | 'In Progress' | 'Resolved' | 'Rejected';

export type IssueCategory = 'Roads & Potholes' | 'Sanitation & Waste' | 'Streetlights & Power' | 'Water & Sewage' | 'Parks & Public Spaces' | 'Traffic & Signs' | 'Public Safety' | 'Others';

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  latitude: number;
  longitude: number;
  address: string;
  photoUrl?: string;
  voiceUrl?: string;
  voiceTranscript?: string;
  reportedBy: {
    uid: string;
    name: string;
    email: string;
    avatar?: string;
  };
  reportedAt: string; // ISO date string
  updatedAt: string;
  upvotes: number;
  upvotedBy: string[]; // User UIDs
  departmentAssigned?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  timeline: {
    status: IssueStatus;
    notes: string;
    timestamp: string;
    updatedBy: string;
  }[];
  comments: {
    id: string;
    uid: string;
    userName: string;
    userAvatar?: string;
    text: string;
    timestamp: string;
    isOfficial?: boolean;
  }[];
  aiAnalysis?: {
    urgencyScore: number; // 1-10
    actionSteps: string[];
    summary: string;
    routedDepartment: string;
    
    // Extra fields from live pipeline
    severityScore?: number;
    urgency?: string;
    tags?: string[];
    isDuplicate?: boolean;
    duplicateOf?: string | null;
    duplicateSimilarity?: number;
    subCategory?: string;
    visionConfidence?: number;
    safetyHazard?: boolean;
    riskFactors?: string[];
    departmentId?: string;
    departmentName?: string;
    routingReason?: string;
    estimatedDays?: number;
    adjustmentReason?: string;
    predictionConfidence?: number;
  };
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'Citizen' | 'Department' | 'Admin';
  points: number;
  badges: string[];
  department?: string; // If role is Department
  createdAt: string;
}

export interface DepartmentStats {
  id: string;
  name: string;
  activeIssues: number;
  resolvedIssues: number;
  avgResolutionDays: number;
  satisfactionRate: number; // 0-100
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  timestamp: string;
  read: boolean;
}
