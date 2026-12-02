// =============================================================================
// PORTFOLIO CONFIGURATION & PLACEHOLDER WIREFRAME DATA
// =============================================================================
// Edit this file to swap all wireframe placeholders with your real data.
// Every string formatted as `[PLACEHOLDER: ...]` indicates a slot for your content.
// =============================================================================

export interface ThinkingStepConfig {
  id: string;
  label: string;
  placeholderTag: string;
}

export interface ProjectScreenshotConfig {
  src: string;
  label: string;
}

export interface WorkEntryConfig {
  id: string;
  tabLabel: string;
  shortName?: string;
  dateRange: string;
  company: string;
  role: string;
  caption: string;
  bullets?: string[];
  screenshots?: ProjectScreenshotConfig[];
  techStack?: string[];
  externalUrl?: string;
}

export interface HackathonEntryConfig {
  id: string;
  badgeIcon?: "star" | "trophy" | "medal" | "certificate";
  badgeText?: string;
  date: string;
  title: string;
  award: string;
  organizer: string;
  caption: string;
  imageUrl?: string;
  verificationCode?: string;
  externalLinkText?: string;
  externalUrl?: string;
}

export type CertificateEntryConfig = HackathonEntryConfig;

export interface EducationConfig {
  degree: string;
  school: string;
  year: string;
}

export interface PortfolioConfig {
  meta: {
    title: string;
    description: string;
    author: string;
    themeColor: string;
  };
  intro: {
    avatarUrl?: string;
    avatarInitials: string;
    avatarAlt: string;
    avatarGreetings: string[];
    greeting: string;
    name: string;
    role: string;
    location: string;
    currentPosition: string;
    company: string;
    companyUrl?: string;
    experienceStartYear: string;
    targetAudience: string;
    coreProblem: string;
    deliveredOutcome: string;
    headingText?: string;
    subheadingText?: string;
    paragraphText?: string;
  };
  thinkingSteps: ThinkingStepConfig[];
  workHistory: WorkEntryConfig[];
  hackathons: HackathonEntryConfig[];
  education: EducationConfig;
  liveLayer: {
    initialVisitorCount: number;
    homeLocation: {
      country: string;
      code: string;
      city: string;
      coordinates: [number, number];
    };
    weather: {
      temperature: string;
      condition: string;
    };
    timezone: string;
  };
  contact: {
    email: string;
    linkedIn: string;
    github?: string;
    facebook?: string;
    instagram?: string;
    resumeUrl?: string;
  };
}

export const PORTFOLIO_CONFIG: PortfolioConfig = {
  meta: {
    title: "Hans Flores | Web Developer & UI/UX Designer",
    description:
      "Portfolio of Hans Flores — aspiring Web Developer and UI/UX Designer based in the Philippines.",
    author: "Hans Flores",
    themeColor: "#fafaf9",
  },

  intro: {
    avatarUrl: "/avatar.jpg?v=2",
    avatarInitials: "HF",
    avatarAlt: "Hans Flores",
    avatarGreetings: [
      "Thanks for stopping by",
      "Scroll down, there’s a map",
      "Salamat sa pagbisita!",
      "Kumusta! 👋",
    ],
    greeting: "Hi, I’m",
    name: "Hans Flores",
    role: "an aspiring Web Developer and UI/UX Designer",
    location: "the Philippines",
    currentPosition: "4th-year BSIT student",
    company: "Nueva Ecija University of Science and Technology (NEUST)",
    companyUrl: "https://neust.edu.ph",
    experienceStartYear: "2021",
    targetAudience: "brands and individuals",
    coreProblem: "their raw ideas",
    deliveredOutcome: "engaging websites and visual content",
    headingText: "Hi, I’m Hans Flores",
    subheadingText: "an aspiring Web Developer and UI/UX Designer based in the Philippines.",
    paragraphText:
      "Currently, I’m a 4th-year BSIT student at Nueva Ecija University of Science and Technology (NEUST). I’ve been helping brands and individuals turn their raw ideas into engaging websites and visual content.",
  },

  thinkingSteps: [
    {
      id: "step-1",
      label: "Reading the résumé",
      placeholderTag: "[PLACEHOLDER: reading the résumé]",
    },
    {
      id: "step-2",
      label: "Placing the photo",
      placeholderTag: "[PLACEHOLDER: placing the photo]",
    },
    {
      id: "step-3",
      label: "Writing the intro",
      placeholderTag: "[PLACEHOLDER: writing the intro]",
    },
    {
      id: "step-4",
      label: "Checking who’s here",
      placeholderTag: "[PLACEHOLDER: checking who’s here]",
    },
    {
      id: "step-5",
      label: "Mapping where visitors came from",
      placeholderTag: "[PLACEHOLDER: mapping visitors]",
    },
    {
      id: "step-6",
      label: "Adding the finishing touches",
      placeholderTag: "[PLACEHOLDER: finishing touches]",
    },
  ],

  // ---------------------------------------------------------------------------
  // PROJECTS (Horizontal Scroll Track matching reference video)
  // ---------------------------------------------------------------------------
  workHistory: [
    {
      id: "project-1",
      tabLabel: "2026 Linaraya",
      shortName: "Linaraya",
      dateRange: "SEPTEMBER 2026",
      company: "Linaraya: A Cross-platform Web Application for Waste Reporting with Geospatial Mapping and Analysis",
      role: "Capstone Project",
      caption: "A cross-platform web application for waste reporting with geospatial mapping and analysis.",
      bullets: [
        "Analyzed existing waste management processes and identified user needs and system requirements.",
        "Translated identified problems and requirements into functional features such as location-based reporting, hotspot analysis, and administrative monitoring.",
      ],
      screenshots: [
        { src: "/projects/linaraya/01-landing.jpg", label: "Landing Page" },
        { src: "/projects/linaraya/02-community-map.jpg", label: "Barangay Waste & Sanitation Map" },
        { src: "/projects/linaraya/03-auth-login.png", label: "Sign In & Guest Reporting" },
        { src: "/projects/linaraya/04-admin-dashboard.jpg", label: "Admin Operations Dashboard" },
        { src: "/projects/linaraya/05-report-management.jpg", label: "Waste Report Management" },
        { src: "/projects/linaraya/06-gis-monitor.jpg", label: "GIS Monitor & Hotspot Analysis" },
        { src: "/projects/linaraya/07-analytics.jpg", label: "Analytics & Insights" },
      ],
      techStack: ["Next.js", "React", "Geospatial Mapping", "Analytics"],
      externalUrl: "https://example.com/linaraya",
    },
  ],

  // ---------------------------------------------------------------------------
  // CERTIFICATES (Horizontal Track with credential preview cards)
  // ---------------------------------------------------------------------------
  hackathons: [
    {
      id: "cert-1",
      badgeIcon: "certificate",
      badgeText: "VERIFIED",
      date: "SEPTEMBER 2026",
      title: "Information Technology Specialist",
      award: "HTML and CSS",
      organizer: "Certiport · A Pearson VUE Business",
      caption: "has successfully completed the certification requirements for HTML and CSS.",
      imageUrl: "/certificates/html-css-certiport.jpg",
      verificationCode: "nh3B-DwVk",
      externalLinkText: "Verify Credential",
      externalUrl: "https://verify.certiport.com",
    },
  ],

  // ---------------------------------------------------------------------------
  // EDUCATION & CREDENTIALS
  // ---------------------------------------------------------------------------
  education: {
    degree: "Bachelor of Science in Information Technology (BSIT)",
    school: "Nueva Ecija University of Science and Technology (NEUST)",
    year: "4th Year",
  },

  liveLayer: {
    initialVisitorCount: 42,
    homeLocation: {
      country: "Philippines",
      code: "PH",
      city: "Manila",
      coordinates: [78, 55],
    },
    weather: {
      temperature: "28°C",
      condition: "clear",
    },
    timezone: "UTC+8 · Manila, PH",
  },

  contact: {
    email: "floreshans.neust@gmail.com",
    linkedIn: "https://www.linkedin.com/in/flores-hans-92b73925b/",
    github: "https://github.com/hansencoder",
    facebook: "https://www.facebook.com/h4n.zf/",
    instagram: "https://www.instagram.com/dclimuel/",
    resumeUrl: "/resume.pdf",
  },
};
