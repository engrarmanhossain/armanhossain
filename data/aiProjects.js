/**
 * AI Expertise & Applied Projects Configuration
 * ---------------------------------------------------------------------------
 * Easily add, edit, reorder, or remove AI project cards below.
 *
 * Schema:
 * {
 *   id: "unique-id",
 *   title: "Project Name",
 *   category: "AI Category",
 *   description: "Short summary of what the project does and the impact.",
 *   tags: ["Tool 1", "Tool 2", "Tool 3"],
 *   liveUrl: "https://...", // Leave empty "" to hide the Live Demo button
 *   repoUrl: "https://..."  // Leave empty "" to hide the Source/Case Study button
 * }
 */
window.aiProjects = [
  {
    id: "electrical-work-tracker",
    title: "Electrical Work Tracker & Asset Dashboard",
    category: "Workflow Automation",
    description: "Real-time industrial electrical work tracking and asset management web dashboard for monitoring power plant tasks, maintenance logs, and equipment status.",
    tags: ["Asset Tracking", "Power Plant Ops", "Dashboard", "Automation"],
    liveUrl: "https://ailppewt.vercel.app/",
    repoUrl: ""
  },
  {
    id: "ekmutho-hashi-dashboard",
    title: "Ekmutho Hashi | Community Charity & Relief Distribution Dashboard",
    category: "Data & Analytics",
    description: "Community charity and relief distribution tracking dashboard streamlining donation transparency, beneficiary records, and regional aid logistics.",
    tags: ["Community Relief", "Analytics", "Dashboard", "Automation"],
    liveUrl: "https://ekmuthohashi.vercel.app/",
    repoUrl: ""
  },
  {
    id: "al-ikhlas-association",
    title: "AL-IKHLAS ASSOCIATION - Real-Time Intelligence Dashboard",
    category: "Data & Analytics",
    description: "Real-time organizational intelligence and operations dashboard delivering live metrics, member coordination, and automated reporting insights.",
    tags: ["Real-Time Analytics", "Intelligence", "Dashboard", "Automation"],
    liveUrl: "https://alikhlasassociation.vercel.app/",
    repoUrl: ""
  },
  {
    id: "talksphere-ai",
    title: "TalkSphere AI - Your English Speaking Partner",
    category: "Generative AI",
    description: "Interactive conversational AI speaking partner providing real-time English fluency practice, pronunciation feedback, and guided dialogue coaching.",
    tags: ["Generative AI", "Voice & NLP", "LLM APIs", "Prompt Engineering"],
    liveUrl: "https://talksphereai.vercel.app/",
    repoUrl: ""
  },
  {
    id: "ai-scada-anomaly",
    title: "Industrial SCADA Anomaly & Load Forecaster",
    category: "Data & Analytics",
    description: "Time-series ML pipeline forecasting 30 MW gas-engine load profiles and flagging thermal/auxiliary anomalies before unplanned downtime.",
    tags: ["Python", "Scikit-Learn", "Power BI", "SCADA Telemetry"],
    liveUrl: "",
    repoUrl: "https://github.com/engrarmanhossain"
  },
  {
    id: "ai-engineering-copilot",
    title: "Engineering Spec & Substation SLD Assistant",
    category: "Generative AI",
    description: "RAG-powered LLM assistant that parses equipment datasheets, IEC standards, and commissioning checklists for rapid field lookup.",
    tags: ["LLM APIs", "Prompt Engineering", "RAG", "Python"],
    liveUrl: "",
    repoUrl: "https://github.com/engrarmanhossain"
  },
  {
    id: "ai-dispatch-automation",
    title: "Automated Fault Alert & Maintenance Workflow",
    category: "Workflow Automation",
    description: "End-to-end event automation routing sensor fault triggers through AI triage summaries to WhatsApp and email dispatch channels.",
    tags: ["Workflow Automation", "Webhooks", "LLM APIs", "IoT"],
    liveUrl: "",
    repoUrl: ""
  },
  {
    id: "ai-bess-optimizer",
    title: "Smart Microgrid & BESS Dispatch Optimizer",
    category: "Data & Analytics",
    description: "Intelligent energy storage sizing and dispatch model minimizing grid-tied microgrid LCOE across solar, biomass, and battery assets.",
    tags: ["Python", "MATLAB", "HOMER Pro", "Optimization"],
    liveUrl: "https://ieeexplore.ieee.org/author/37089320934",
    repoUrl: ""
  },
  {
    id: "ai-research-synthesizer",
    title: "IEEE Literature & Citation Synthesis Agent",
    category: "Generative AI",
    description: "Structured prompt workflow extracting key methodologies, converter topologies, and comparative metrics from peer-reviewed papers.",
    tags: ["Prompt Engineering", "LLM APIs", "Technical Writing"],
    liveUrl: "",
    repoUrl: ""
  },
  {
    id: "ai-qa-reporting",
    title: "Automated Plant QA & Six Sigma Report Generator",
    category: "Workflow Automation",
    description: "Automated Python + Power BI reporting pipeline turning daily plant inspection logs into executive KPI summaries and defect trends.",
    tags: ["Python", "Power BI", "Six Sigma", "Automation"],
    liveUrl: "",
    repoUrl: ""
  }
];
