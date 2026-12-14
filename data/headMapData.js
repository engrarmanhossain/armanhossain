/**
 * Knowledge Network (Head Map) Structured Dataset
 * Easily editable nodes, domains, and cross-domain links.
 */
window.headMapData = {
  center: {
    id: 'arman-hossain',
    label: 'Arman Hossain',
    type: 'center',
    color: '#EF4444',
    expertise: 5,
    description: 'Assistant Engineer, Power Plant & High-Voltage Systems | B.Sc. EEE'
  },

  domains: [
    {
      id: 'power-engineering',
      label: 'Power & Engineering',
      color: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.35)',
      angle: -Math.PI / 2,
      description: 'Core industrial power generation, high-voltage substations, automation, and plant safety.'
    },
    {
      id: 'design-tools',
      label: 'Design & Technical Tools',
      color: '#3B82F6',
      glow: 'rgba(59, 130, 246, 0.35)',
      angle: -Math.PI / 6,
      description: 'CAD schematics, BIM MEP/structural modeling, power simulation, and operational analytics.'
    },
    {
      id: 'academic-research',
      label: 'Academic & Research',
      color: '#10B981',
      glow: 'rgba(16, 185, 129, 0.35)',
      angle: Math.PI / 6,
      description: 'Undergraduate engineering foundation, lab instruction, peer-reviewed publications, and IEB record.'
    },
    {
      id: 'global-goals',
      label: "Global Goals & Master's",
      color: '#A855F7',
      glow: 'rgba(168, 85, 247, 0.35)',
      angle: Math.PI / 2,
      description: 'International graduate research roadmap in high-voltage engineering and GIS insulation.'
    },
    {
      id: 'ai-web',
      label: 'AI & Web Projects',
      color: '#06B6D4',
      glow: 'rgba(6, 182, 212, 0.35)',
      angle: (5 * Math.PI) / 6,
      description: 'AI-assisted web applications, interactive engineering dashboards, and studio motion storytelling.'
    },
    {
      id: 'community-leadership',
      label: 'Community & Leadership',
      color: '#F43F5E',
      glow: 'rgba(244, 63, 94, 0.35)',
      angle: -(5 * Math.PI) / 6,
      description: 'Grassroots volunteer leadership, transparent aid operations, and community finance tracking.'
    }
  ],

  nodes: [
    // Domain 1: Power & Engineering
    {
      id: 'gas-power-plants',
      label: 'Gas Power Plants',
      domain: 'power-engineering',
      nodeType: 'skill',
      expertise: 5,
      description: '3+ years commissioning and maintaining megawatt-scale gas power plants at Akij Ispat Limited.'
    },
    {
      id: 'ht-lt-substations',
      label: 'HT/LT Substations',
      domain: 'power-engineering',
      nodeType: 'skill',
      expertise: 5,
      description: 'Diagnostics, operation, and maintenance of high-tension and low-tension substations.'
    },
    {
      id: 'scada-plc-hmi',
      label: 'SCADA / PLC / HMI',
      domain: 'power-engineering',
      nodeType: 'skill',
      expertise: 5,
      description: 'SCADA-based diagnostics, automation, and fault monitoring for high-voltage substations.'
    },
    {
      id: 'hv-safety-loto',
      label: 'HV Safety & LOTO/PTW',
      domain: 'power-engineering',
      nodeType: 'skill',
      expertise: 4,
      description: 'Risk Assessments, SWMS, SWP, Arc Flash analysis, Permit-to-Work, and Electrical Isolation Certificates.'
    },
    {
      id: 'rolling-mill-instrumentation',
      label: 'Rolling Mill Instrumentation',
      domain: 'power-engineering',
      nodeType: 'skill',
      expertise: 4,
      description: 'Industrial electrical instrumentation and control systems for steel rolling mills.'
    },
    {
      id: 'hvac-duct-sizing',
      label: 'HVAC Duct & Load Sizing',
      domain: 'power-engineering',
      nodeType: 'skill',
      expertise: 3,
      description: 'Supply/return diffuser sizing, CFM, duct sizing, and AHU BTU calculations.'
    },

    // Domain 2: Design & Technical Tools
    {
      id: 'electrical-autocad',
      label: 'Electrical AutoCAD',
      domain: 'design-tools',
      nodeType: 'skill',
      expertise: 5,
      description: 'Electrical schematics, single-line diagrams, and industrial layouts.'
    },
    {
      id: 'revit-2026',
      label: 'Revit 2026 (MEP & Structural)',
      domain: 'design-tools',
      nodeType: 'skill',
      expertise: 4,
      description: 'Underground electrical conduit layouts, HVAC ducting, and substation steel gantry modeling.'
    },
    {
      id: 'matlab-simulink',
      label: 'MATLAB / Simulink',
      domain: 'design-tools',
      nodeType: 'skill',
      expertise: 4,
      description: 'Power system modeling, simulation, and engineering analysis.'
    },
    {
      id: 'power-bi',
      label: 'Power BI',
      domain: 'design-tools',
      nodeType: 'skill',
      expertise: 3,
      description: 'Operational analytics and interactive engineering dashboards.'
    },

    // Domain 3: Academic & Research
    {
      id: 'bsc-eee-iiuc',
      label: 'B.Sc. in EEE (IIUC)',
      domain: 'academic-research',
      nodeType: 'skill',
      expertise: 5,
      description: 'Bachelor of Science in Electrical & Electronic Engineering (CGPA 3.648).'
    },
    {
      id: 'machine-lab-ta',
      label: 'Electrical Machine Lab TA',
      domain: 'academic-research',
      nodeType: 'skill',
      expertise: 4,
      description: 'Former Teaching Assistant in the Electrical Machine Lab at IIUC.'
    },
    {
      id: 'ajse-2024-thesis',
      label: 'AJSE 2024 Thesis',
      domain: 'academic-research',
      nodeType: 'project',
      expertise: 4,
      description: 'Published: "A Techno-Economic Evaluation of Rice Straw-Based Power Generation in Bangladesh."'
    },
    {
      id: 'ieee-ecce-2025',
      label: 'IEEE ECCE 2025 Paper',
      domain: 'academic-research',
      nodeType: 'project',
      expertise: 4,
      description: 'Co-authored: "Design an IoT System for Monitoring, Fault Detection, and Controller Development in Street Lighting."'
    },
    {
      id: 'ieb-membership',
      label: 'IEB Membership',
      domain: 'academic-research',
      nodeType: 'skill',
      expertise: 4,
      description: 'Documented engineering competency and experience record for the Institution of Engineers, Bangladesh.'
    },

    // Domain 4: Global Goals & Master's
    {
      id: 'masters-abroad-2028',
      label: "Master's Abroad (2028 Intake)",
      domain: 'global-goals',
      nodeType: 'gap',
      expertise: 3,
      description: 'Pursuing graduate research admission in Japan, Finland, Germany, and the USA.'
    },
    {
      id: 'hv-gis-research',
      label: 'HV & GIS Research',
      domain: 'global-goals',
      nodeType: 'gap',
      expertise: 3,
      description: 'Targeting high-voltage engineering, electrical insulation, and Gas-Insulated Switchgear (GIS) research.'
    },
    {
      id: 'pte-academic-prep',
      label: 'PTE Academic Prep',
      domain: 'global-goals',
      nodeType: 'gap',
      expertise: 2,
      description: 'Preparing for PTE Academic for international graduate admissions.'
    },

    // Domain 5: AI & Web Projects
    {
      id: 'antigravity-dashboards',
      label: 'Antigravity Dashboards',
      domain: 'ai-web',
      nodeType: 'project',
      expertise: 4,
      description: 'Building custom web dashboards, interactive tools, and portfolio modules with AI workflows.'
    },
    {
      id: 'google-flow-animations',
      label: 'Google Flow Animations',
      domain: 'ai-web',
      nodeType: 'project',
      expertise: 4,
      description: 'Sequential studio-aesthetic background animations for web storytelling.'
    },
    {
      id: 'portfolio-website',
      label: 'Portfolio Website',
      domain: 'ai-web',
      nodeType: 'project',
      expertise: 4,
      description: 'Personal engineering and AI expertise showcase.'
    },

    // Domain 6: Community & Leadership
    {
      id: 'ekmutho-hashi',
      label: 'Ekmutho Hashi (Co-Lead)',
      domain: 'community-leadership',
      nodeType: 'skill',
      expertise: 5,
      description: 'Co-leading a community volunteer initiative organizing member contributions and seasonal aid drives.'
    },
    {
      id: 'charity-finance-dashboard',
      label: 'Charity Finance Dashboard',
      domain: 'community-leadership',
      nodeType: 'project',
      expertise: 4,
      description: 'Custom tracking system for donors, expenses, inventory, and beneficiaries.'
    }
  ],

  crossLinks: [
    { source: 'ht-lt-substations', target: 'revit-2026' },
    { source: 'ht-lt-substations', target: 'hv-gis-research' },
    { source: 'scada-plc-hmi', target: 'ieee-ecce-2025' },
    { source: 'gas-power-plants', target: 'ajse-2024-thesis' },
    { source: 'gas-power-plants', target: 'ieb-membership' },
    { source: 'hvac-duct-sizing', target: 'revit-2026' },
    { source: 'antigravity-dashboards', target: 'charity-finance-dashboard' },
    { source: 'antigravity-dashboards', target: 'portfolio-website' },
    { source: 'google-flow-animations', target: 'portfolio-website' },
    { source: 'ekmutho-hashi', target: 'charity-finance-dashboard' },
    { source: 'bsc-eee-iiuc', target: 'masters-abroad-2028' },
    { source: 'ieee-ecce-2025', target: 'masters-abroad-2028' }
  ]
};
