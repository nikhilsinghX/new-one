/* ==========================================================================
   HACKWARTS CONFIGURATION — Single source of truth for dates, venue & links
   Values populated from Hackwarts Sponsorship Proposal PDF & PRD v2.0.
   Items not supplied in either document are explicitly marked "TBD".
   ========================================================================== */
window.HW_CONFIG = {
  EVENT_NAME: "Hackwarts",
  TAGLINE: "Where Magic Meets Code",
  ORGANIZER: "HackSphere",
  COLLEGE: "Inderprastha Engineering College (IPEC), Ghaziabad",

  // Dates from Sponsorship Proposal PDF (tentative) — set to null to show "Date to be announced"
  EVENT_START: "2027-02-13T09:00:00+05:30",
  EVENT_END: "2027-02-14T09:00:00+05:30",
  REG_OPEN_DATE: "18 Dec 2026 (Tentative)",
  REG_DEADLINE: "2027-01-30T23:59:00+05:30",
  REG_DEADLINE_LABEL: "30 Jan 2027 (Tentative)",
  ROUND1_RESULT_LABEL: "7 Feb 2027 (Tentative)",
  FINAL_ROUND_LABEL: "13–14 Feb 2027 (Tentative)",

  REG_OPEN: true, // false turns every Register button into "Registration closed"
  TZ: "Asia/Kolkata",

  VENUE: "Inderprastha Engineering College (IPEC)",
  VENUE_SUB: "Ghaziabad (Main Auditorium & Labs)",
  ELIGIBILITY: "Open to all college students",
  ELIGIBILITY_SUB: "Free Registration • Certificates for all",
  MIN_TEAM: 3,
  MAX_TEAM: 5,
  TEAM_LABEL: "3 – 5 Members",
  TEAM_SUB: "Free Entry • Expected 2,000–3,000 students",

  PRIZE_POOL: "₹1.5 Lakh",
  PRIZE_SUB: "Plus Goodies & Participation Certificates",

  // Contact (from Sponsorship Proposal PDF; Discord & Instagram not provided -> TBD)
  CONTACT_NAME: "Nikhil Singh",
  CONTACT_ROLE: "PR & Sponsorship Lead",
  EMAIL: "nikhil07singh07@gmail.com",
  PHONE: "8860325054",
  DISCORD: "",     // TBD — set Discord invite URL when ready
  INSTAGRAM: "",   // TBD — set Instagram URL when ready
  INSTAGRAM_HANDLE: "@hackwarts (TBD)",

  // Core Theme & Preferred Domain (PDF) + Four Houses (Mockup / PRD)
  CORE_THEME: "Open Innovation",
  PREFERRED_DOMAIN: "Web3",
  TRACKS: [
    { id: "innovate", name: "Innovate", house: "green", desc: "Open Innovation for real-world impact" },
    { id: "create",   name: "Create",   house: "burgundy", desc: "Design, Web3 & digital experiences" },
    { id: "automate", name: "Automate", house: "teal", desc: "AI agents, tools & productivity" },
    { id: "beyond",   name: "Beyond",   house: "navy", desc: "Bold ideas & decentralized futures" }
  ],

  // Golden Egg Challenge: set by organizers (string or { title, brief }) once released.
  // While null, the Golden Egg disclosure shows only the official "to be revealed" notice.
  GOLDEN_EGG_CHALLENGE: null,

  // Homepage 3D Volumetric Fog controls (normalized 0–100 artist parameters + height fraction)
  VOLUMETRIC_FOG: {
    density: 99,
    height: 0.34,
    speed: 28,
    goldenLight: 0,
    turbulence: 78,
    cloudSize: 58,
    noiseScale: 64,
    depth: 88,
    ambientLight: 66,
    absorption: 76,
    opacity: 90,
    quality: "auto"
  },

  // Hall of Legends portrait & emblem gallery (add, rename, hide, reorder, or tune motion freely)
  HALL_OF_LEGENDS: {
    categories: [
      {
        id: "patrons",
        title: "The Patrons",
        subtitle: "Sponsors, PR Partners & Supporting Organizations",
        order: 1,
        visible: true,
        direction: "rtl",      // "rtl" (right to left) or "ltr" (left to right)
        speed: 34,             // pixels per second
        frameWidth: 238,       // base frame width in px
        gap: 22,               // spacing between frames in px
        floatIntensity: 4.5,   // subtle vertical floating amplitude in px
        hoverGlow: 1.05        // multiplier for hover frame illumination
      },
      {
        id: "grand-masters",
        title: "The Grand Masters",
        subtitle: "Event Hosts, Faculty Coordinators & Institutional Representatives",
        order: 2,
        visible: true,
        direction: "ltr",
        speed: 28,
        frameWidth: 228,
        gap: 24,
        floatIntensity: 5.5,
        hoverGlow: 1.0
      },
      {
        id: "council",
        title: "The Council",
        subtitle: "Society Heads, Presidents, Vice Presidents & Event Leads",
        order: 3,
        visible: true,
        direction: "rtl",
        speed: 32,
        frameWidth: 228,
        gap: 24,
        floatIntensity: 5.0,
        hoverGlow: 1.05
      },
      {
        id: "architects",
        title: "The Architects",
        subtitle: "Technical Team, Organizing Team & Departmental Leads",
        order: 4,
        visible: true,
        direction: "ltr",
        speed: 30,
        frameWidth: 228,
        gap: 24,
        floatIntensity: 5.0,
        hoverGlow: 1.0
      },
      {
        id: "guardians",
        title: "The Guardians",
        subtitle: "Judges & Mentors",
        order: 5,
        visible: true,
        direction: "rtl",
        speed: 36,
        frameWidth: 228,
        gap: 24,
        floatIntensity: 5.5,
        hoverGlow: 1.05
      }
    ],
    entries: [
      // --- The Patrons (Sponsors — rendered in illuminated emblem frames) ---
      {
        id: "patron-title-2027",
        name: "2027 Title Sponsor (Placeholder)",
        designation: "Official Patron — Awaiting Confirmation",
        category: "patrons",
        organization: "Sponsor Slot Open",
        image: null,
        video: null,
        mode: "emblem",
        description: "Placeholder slot for an official 2027 Hackwarts sponsor logo and recognition brief.",
        profileUrl: "about.html#contact",
        order: 1,
        visible: true,
        placeholder: true
      },
      {
        id: "patron-smaaash",
        name: "SMAAASH",
        designation: "Past HackSphere Partner",
        category: "patrons",
        organization: "Past Event Supporter",
        image: "assets/img/logo-smaaash.webp",
        video: null,
        mode: "emblem",
        description: "Featured past HackSphere partner from previous IPEC campus events.",
        profileUrl: null,
        order: 2,
        visible: true,
        placeholder: false
      },
      {
        id: "patron-azure",
        name: "Microsoft Azure",
        designation: "Past HackSphere Partner",
        category: "patrons",
        organization: "Past Event Supporter",
        image: "assets/img/logo-azure.webp",
        video: null,
        mode: "emblem",
        description: "Featured past HackSphere partner from previous IPEC campus events.",
        profileUrl: null,
        order: 3,
        visible: true,
        placeholder: false
      },
      {
        id: "patron-pw",
        name: "Physics Wallah",
        designation: "Past HackSphere Partner",
        category: "patrons",
        organization: "Past Event Supporter",
        image: "assets/img/logo-pw.webp",
        video: null,
        mode: "emblem",
        description: "Featured past HackSphere partner from previous IPEC campus events.",
        profileUrl: null,
        order: 4,
        visible: true,
        placeholder: false
      },
      {
        id: "patron-perplexity",
        name: "Perplexity",
        designation: "Past HackSphere Partner",
        category: "patrons",
        organization: "Past Event Supporter",
        image: "assets/img/logo-perplexity.webp",
        video: null,
        mode: "emblem",
        description: "Featured past HackSphere partner from previous IPEC campus events.",
        profileUrl: null,
        order: 5,
        visible: true,
        placeholder: false
      },

      // --- The Grand Masters (Faculty Coordinators & Event Hosts) ---
      {
        id: "gm-faculty-coordinator",
        name: "Faculty Coordinator (Placeholder)",
        designation: "Faculty Coordinator — Designation Pending",
        category: "grand-masters",
        organization: "IPEC, Ghaziabad",
        image: null,
        video: null,
        mode: "portrait",
        description: "Placeholder portrait for an official IPEC faculty coordinator supporting Hackwarts 2027.",
        profileUrl: null,
        order: 1,
        visible: true,
        placeholder: true
      },
      {
        id: "gm-event-host",
        name: "Event Host / Patron (Placeholder)",
        designation: "Host & Institutional Lead — Pending",
        category: "grand-masters",
        organization: "IPEC, Ghaziabad",
        image: null,
        video: null,
        mode: "portrait",
        description: "Placeholder portrait awaiting official faculty or host photograph and biography.",
        profileUrl: null,
        order: 2,
        visible: true,
        placeholder: true
      },

      // --- The Council (Society Heads & Event Leads) ---
      {
        id: "council-nikhil-singh",
        name: "Nikhil Singh",
        designation: "PR & Sponsorship Lead",
        category: "council",
        organization: "HackSphere • IPEC",
        image: null,
        video: null,
        mode: "portrait",
        description: "Official PR & Sponsorship contact listed for Hackwarts 2027 (photograph awaiting upload).",
        profileUrl: "about.html#contact",
        order: 1,
        visible: true,
        placeholder: true
      },
      {
        id: "council-society-head",
        name: "Society Head (Placeholder)",
        designation: "Lead Coordinator — Name Pending",
        category: "council",
        organization: "HackSphere • IPEC",
        image: null,
        video: null,
        mode: "portrait",
        description: "Placeholder portrait for HackSphere society head and event lead.",
        profileUrl: null,
        order: 2,
        visible: true,
        placeholder: true
      },

      // --- The Architects (Technical & Organizing Team) ---
      {
        id: "arch-tech-lead",
        name: "Technical Lead (Placeholder)",
        designation: "Platform & Architecture — Name Pending",
        category: "architects",
        organization: "HackSphere Tech Team",
        image: null,
        video: null,
        mode: "portrait",
        description: "Placeholder portrait for the Hackwarts technical & web infrastructure organizer.",
        profileUrl: null,
        order: 1,
        visible: true,
        placeholder: true
      },
      {
        id: "arch-ops-lead",
        name: "Operations Lead (Placeholder)",
        designation: "Event Operations — Name Pending",
        category: "architects",
        organization: "HackSphere Operations",
        image: null,
        video: null,
        mode: "portrait",
        description: "Placeholder portrait for campus logistics, hospitality, and build-floor operations.",
        profileUrl: null,
        order: 2,
        visible: true,
        placeholder: true
      },

      // --- The Guardians (Mentors & Judges) ---
      {
        id: "guardian-judge",
        name: "Industry Judge (Placeholder)",
        designation: "Judging Panel — To Be Announced",
        category: "guardians",
        organization: "Guest Panelist",
        image: null,
        video: null,
        mode: "portrait",
        description: "Placeholder portrait awaiting confirmed Round 2 jury member photograph and bio.",
        profileUrl: null,
        order: 1,
        visible: true,
        placeholder: true
      },
      {
        id: "guardian-mentor",
        name: "Track Mentor (Placeholder)",
        designation: "Hackathon Mentor — To Be Announced",
        category: "guardians",
        organization: "Guest Mentor",
        image: null,
        video: null,
        mode: "portrait",
        description: "Placeholder portrait awaiting confirmed mentor photograph and domain details.",
        profileUrl: null,
        order: 2,
        visible: true,
        placeholder: true
      }
    ]
  },

  // Backend endpoint: set to your API URL accepting POST JSON and returning {"reference":"HW-XXXX"}.
  // While null, registration runs honestly in DEMO mode using browser localStorage.
  API_URL: null
};
