import { CivicIssue, UserProfile, DepartmentStats } from './types';

export const INITIAL_USERS: UserProfile[] = [
  {
    uid: "citizen_sarah",
    name: "Sarah Jenkins",
    email: "sarah.j@civicpulse.org",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    role: "Citizen",
    points: 450,
    badges: ["Pothole Patrol", "Green Guardian", "Active Voice", "Top Contributor"],
    createdAt: "2026-01-15T08:30:00Z"
  },
  {
    uid: "citizen_alex",
    name: "Alex Rivera",
    email: "alex.rivera@gmail.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    role: "Citizen",
    points: 280,
    badges: ["Light Keeper", "Clean Streets Squad"],
    createdAt: "2026-02-10T14:20:00Z"
  },
  {
    uid: "citizen_priya",
    name: "Priya Patel",
    email: "priya.patel@outlook.com",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
    role: "Citizen",
    points: 150,
    badges: ["Parks Protector"],
    createdAt: "2026-03-01T11:15:00Z"
  },
  {
    uid: "dept_roads",
    name: "Chief Marcus Vance",
    email: "marcus.vance@citygov.org",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    role: "Department",
    department: "Municipal Roads Department",
    points: 0,
    badges: [],
    createdAt: "2026-01-01T09:00:00Z"
  },
  {
    uid: "dept_sanitation",
    name: "Officer Elena Rostova",
    email: "elena.r@citygov.org",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150",
    role: "Department",
    department: "Sanitation & Environmental Services",
    points: 0,
    badges: [],
    createdAt: "2026-01-01T09:00:00Z"
  },
  {
    uid: "admin_evelyn",
    name: "Director Evelyn Carter",
    email: "evelyn.carter@citygov.org",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    role: "Admin",
    points: 0,
    badges: [],
    createdAt: "2026-01-01T09:00:00Z"
  }
];

export const INITIAL_DEPARTMENTS: DepartmentStats[] = [
  {
    id: "roads",
    name: "Municipal Roads Department",
    activeIssues: 12,
    resolvedIssues: 148,
    avgResolutionDays: 4.2,
    satisfactionRate: 88
  },
  {
    id: "sanitation",
    name: "Sanitation & Environmental Services",
    activeIssues: 8,
    resolvedIssues: 215,
    avgResolutionDays: 1.8,
    satisfactionRate: 94
  },
  {
    id: "power",
    name: "City Power & Electrical Grid",
    activeIssues: 5,
    resolvedIssues: 92,
    avgResolutionDays: 2.5,
    satisfactionRate: 85
  },
  {
    id: "water",
    name: "Water Board & Sewage Department",
    activeIssues: 14,
    resolvedIssues: 110,
    avgResolutionDays: 5.1,
    satisfactionRate: 79
  },
  {
    id: "parks",
    name: "Parks and Recreation Office",
    activeIssues: 3,
    resolvedIssues: 76,
    avgResolutionDays: 3.8,
    satisfactionRate: 91
  },
  {
    id: "traffic",
    name: "Transit and Traffic Management",
    activeIssues: 7,
    resolvedIssues: 124,
    avgResolutionDays: 2.9,
    satisfactionRate: 89
  },
  {
    id: "safety",
    name: "Community Safety & Code Enforcement",
    activeIssues: 4,
    resolvedIssues: 54,
    avgResolutionDays: 3.1,
    satisfactionRate: 92
  }
];

export const INITIAL_ISSUES: CivicIssue[] = [
  {
    id: "issue_1",
    title: "Crater-sized pothole on Oak Avenue crossing",
    description: "There is a massive pothole in the middle of Oak Avenue near the school. It forces cars to swerve into the oncoming lane to avoid it, which is incredibly dangerous during morning drop-off hours.",
    category: "Roads & Potholes",
    status: "In Progress",
    latitude: 35, // Simulated map percentage for rendering
    longitude: 40,
    address: "412 Oak Avenue, Heights Neighborhood",
    photoUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600",
    reportedBy: {
      uid: "citizen_sarah",
      name: "Sarah Jenkins",
      email: "sarah.j@civicpulse.org",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
    },
    reportedAt: "2026-06-21T09:15:00Z",
    updatedAt: "2026-06-22T14:30:00Z",
    upvotes: 42,
    upvotedBy: ["citizen_alex", "citizen_priya"],
    departmentAssigned: "Municipal Roads Department",
    priority: "Critical",
    timeline: [
      {
        status: "Submitted",
        notes: "Issue reported by citizen. AI auto-prioritization set to Critical due to school zone safety.",
        timestamp: "2026-06-21T09:15:00Z",
        updatedBy: "CivicPulse AI Routing"
      },
      {
        status: "Acknowledged",
        notes: "Roads Department has acknowledged the issue and added it to the urgent repair queue.",
        timestamp: "2026-06-21T11:45:00Z",
        updatedBy: "Chief Marcus Vance"
      },
      {
        status: "In Progress",
        notes: "A patch team has been dispatched and scheduled for a temporary cold-mix patch tomorrow morning.",
        timestamp: "2026-06-22T14:30:00Z",
        updatedBy: "Chief Marcus Vance"
      }
    ],
    comments: [
      {
        id: "c1",
        uid: "citizen_alex",
        userName: "Alex Rivera",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        text: "My car hit this yesterday, almost popped my tire! Needs immediate fixing.",
        timestamp: "2026-06-21T10:00:00Z"
      },
      {
        id: "c2",
        uid: "dept_roads",
        userName: "Chief Marcus Vance",
        userAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
        text: "We have assigned Patch Crew 3 to resolve this. Thank you for notifying us. It is prioritized because of school traffic.",
        timestamp: "2026-06-22T14:30:00Z",
        isOfficial: true
      }
    ],
    aiAnalysis: {
      urgencyScore: 9,
      actionSteps: [
        "Deploy temporary high-visibility warning cones.",
        "Perform a temporary cold-patch fill to secure immediate traffic flow.",
        "Schedule standard mill-and-pave repair during the next road-maintenance window."
      ],
      summary: "High-danger pothole in a high-traffic residential and school zone. Demands immediate traffic safety measures and direct paving crew allocation.",
      routedDepartment: "Municipal Roads Department"
    }
  },
  {
    id: "issue_2",
    title: "Overflowing garbage bin behind Main Street Plaza",
    description: "The large public dumpster behind Main Street commercial block has been overflowing for 3 days. It is attracting stray dogs, feral cats, and flies. There is a strong foul smell spreading to adjacent cafés.",
    category: "Sanitation & Waste",
    status: "Submitted",
    latitude: 55,
    longitude: 32,
    address: "88 Main Street (Alleyway), Downtown",
    photoUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600",
    reportedBy: {
      uid: "citizen_alex",
      name: "Alex Rivera",
      email: "alex.rivera@gmail.com",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
    },
    reportedAt: "2026-06-24T18:20:00Z",
    updatedAt: "2026-06-24T18:20:00Z",
    upvotes: 18,
    upvotedBy: ["citizen_sarah"],
    departmentAssigned: "Sanitation & Environmental Services",
    priority: "High",
    timeline: [
      {
        status: "Submitted",
        notes: "Issue logged. AI categorized as Sanitation and routed to waste disposal team.",
        timestamp: "2026-06-24T18:20:00Z",
        updatedBy: "CivicPulse AI Routing"
      }
    ],
    comments: [
      {
        id: "c3",
        uid: "citizen_priya",
        userName: "Priya Patel",
        userAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
        text: "The smell is terrible. We can barely sit on our balconies nearby.",
        timestamp: "2026-06-24T19:30:00Z"
      }
    ],
    aiAnalysis: {
      urgencyScore: 7,
      actionSteps: [
        "Dispatch special waste collection truck to clear the overflow.",
        "Clean and sanitize the surrounding asphalt with pressurised hot-water wash.",
        "Review pickup frequency for Main Street commercial dumpster."
      ],
      summary: "Commercial waste pileup creating secondary health and business impact. High urgency due to pest risk and proximity to food establishments.",
      routedDepartment: "Sanitation & Environmental Services"
    }
  },
  {
    id: "issue_3",
    title: "Broken streetlights on Elm Street corridor",
    description: "Four consecutive street lamps are completely dark on Elm Street between 12th and 14th Avenue. It's pitch black at night, making residents feel extremely unsafe walking home from the transit station.",
    category: "Streetlights & Power",
    status: "Resolved",
    latitude: 25,
    longitude: 70,
    address: "Elm St & 13th Ave, East District",
    photoUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600",
    reportedBy: {
      uid: "citizen_priya",
      name: "Priya Patel",
      email: "priya.patel@outlook.com",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
    },
    reportedAt: "2026-06-18T21:40:00Z",
    updatedAt: "2026-06-20T10:15:00Z",
    upvotes: 31,
    upvotedBy: ["citizen_sarah", "citizen_alex"],
    departmentAssigned: "City Power & Electrical Grid",
    priority: "High",
    timeline: [
      {
        status: "Submitted",
        notes: "Issue reported. Routed to Electrical Division.",
        timestamp: "2026-06-18T21:40:00Z",
        updatedBy: "CivicPulse AI Routing"
      },
      {
        status: "Acknowledged",
        notes: "Assigned bulb replacement and wiring inspection to Crew B.",
        timestamp: "2026-06-19T08:30:00Z",
        updatedBy: "City Power Dispatcher"
      },
      {
        status: "In Progress",
        notes: "Technicians are inspecting the local node box. Bulb failure detected along with a tripped circuit breaker.",
        timestamp: "2026-06-19T20:10:00Z",
        updatedBy: "City Power Crew B"
      },
      {
        status: "Resolved",
        notes: "Replaced 4 LED fixture assemblies and reset the branch breaker. All lamps are fully operational now.",
        timestamp: "2026-06-20T10:15:00Z",
        updatedBy: "City Power Dispatcher"
      }
    ],
    comments: [
      {
        id: "c4",
        uid: "citizen_priya",
        userName: "Priya Patel",
        userAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
        text: "Amazing speed! Walked home tonight and everything is beautifully lit up. Thank you City Power!",
        timestamp: "2026-06-20T21:30:00Z"
      }
    ],
    aiAnalysis: {
      urgencyScore: 7,
      actionSteps: [
        "Conduct voltage tests on the power junction box.",
        "Replace dead fixtures with heavy-duty energy-efficient municipal LEDs.",
        "Update safety log to note restored visibility in transit path."
      ],
      summary: "Darkened public walkway adjacent to a transit station. Increases crime and fall risk for commuters.",
      routedDepartment: "City Power & Electrical Grid"
    }
  },
  {
    id: "issue_4",
    title: "Water main rupture causing flooding",
    description: "There is water bubbling out of the pavement joint on West Street, forming a large stream that is flooding the parking bays and starting to encroach on shop doors.",
    category: "Water & Sewage",
    status: "Acknowledged",
    latitude: 72,
    longitude: 55,
    address: "95 West Street, West Industrial",
    photoUrl: "https://images.unsplash.com/photo-1542013936693-8848e574047a?w=600",
    reportedBy: {
      uid: "citizen_sarah",
      name: "Sarah Jenkins",
      email: "sarah.j@civicpulse.org",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
    },
    reportedAt: "2026-06-25T01:10:00Z",
    updatedAt: "2026-06-25T03:30:00Z",
    upvotes: 25,
    upvotedBy: ["citizen_priya"],
    departmentAssigned: "Water Board & Sewage Department",
    priority: "Critical",
    timeline: [
      {
        status: "Submitted",
        notes: "Issue reported. Routed to Water Operations.",
        timestamp: "2026-06-25T01:10:00Z",
        updatedBy: "CivicPulse AI Routing"
      },
      {
        status: "Acknowledged",
        notes: "Water Board emergency response team has been alerted. Utility lines are being mapped for immediate shutoff.",
        timestamp: "2026-06-25T03:30:00Z",
        updatedBy: "Water Operations Control"
      }
    ],
    comments: [],
    aiAnalysis: {
      urgencyScore: 9,
      actionSteps: [
        "Locate and close the main isolation valve on West Street line.",
        "Notify local shop owners of temporary service disruption.",
        "Excavate pavement to repair the ruptured joint."
      ],
      summary: "Active water main leakage causing localized flooding. Demands immediate shutoff and structural repair to prevent road erosion.",
      routedDepartment: "Water Board & Sewage Department"
    }
  }
];
