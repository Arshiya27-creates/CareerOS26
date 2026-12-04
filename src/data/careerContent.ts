import type {
  AcademicLevel,
  AchievementDef,
  BTechBranch,
  CareerPathId,
  CareerPathMeta,
  DiscoveryAnswers,
  OpportunityItem,
  RoadmapStage,
  RoadmapTopic,
  TopicStatus,
} from '../types';

export const ACADEMIC_LEVEL_LABELS: Record<AcademicLevel, string> = {
  '12th_mpc': '12th Grade MPC',
  btech_1: 'B.Tech 1st Year',
  btech_2: 'B.Tech 2nd Year',
  btech_3: 'B.Tech 3rd Year',
  btech_4: 'B.Tech 4th Year',
};

export const BTECH_BRANCHES: BTechBranch[] = [
  'CSE',
  'CSM',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'AI & Data Science',
  'IT',
];

export const MPC_INTEREST_OPTIONS = [
  'Computer Science (CSE)',
  'App Development',
  'Artificial Intelligence',
  'IoT & Smart Devices',
  'Robotics & Hardware',
  'Web & Design',
  'Problem Solving & Math',
];

export const BTECH_INTEREST_OPTIONS = [
  'Full Stack Web',
  'AI & Machine Learning',
  'Data Science & Analytics',
  'Cybersecurity',
  'Cloud & DevOps',
  'Mobile App Development',
  'IoT & Embedded Systems',
  'Competitive Coding & DSA',
];

export const BRANCH_INTEREST_OPTIONS: Record<BTechBranch, string[]> = {
  CSE: BTECH_INTEREST_OPTIONS,
  IT: BTECH_INTEREST_OPTIONS,
  CSM: [
    'AI & Machine Learning',
    'Data Science & Analytics',
    'Generative AI & LLMs',
    'Full Stack Web',
    'Backend & APIs',
    'Cloud & MLOps',
    'Competitive Coding & DSA',
    'IoT & Smart Systems',
  ],
  'AI & Data Science': [
    'AI & Machine Learning',
    'Data Science & Analytics',
    'Generative AI & LLMs',
    'Python & Statistical Modeling',
    'Backend & Data Pipelines',
    'Cloud & MLOps',
    'IoT & Smart Systems',
  ],
  Mechanical: [
    'CAD & 3D Product Design',
    'Robotics & Mechatronics',
    'Electric Vehicles & Powertrains',
    'Thermal & Automotive Systems',
    'CNC & Smart Manufacturing',
    'IoT & Embedded Sensors',
    'Engineering Mechanics & Materials',
    'Coding & Simulation (C / Python)',
  ],
  Civil: [
    'Structural Analysis & Design',
    'AutoCAD & Revit BIM',
    'Smart Cities & GIS Mapping',
    'Sustainable Materials & Concrete',
    'Transportation & Surveying',
    'Hydrology & Environmental Engg',
    'Construction Project Planning',
  ],
  ECE: [
    'Embedded Systems & Microcontrollers',
    'VLSI & Digital Chip Design',
    'IoT & Sensor Networks',
    'Robotics & Drones',
    'Signal Processing & Comms',
    'Cybersecurity & Networks',
    'Edge AI & Machine Learning',
  ],
  EEE: [
    'Power Systems & Smart Grids',
    'Electric Vehicles & Battery Tech',
    'Renewable Solar & Wind Energy',
    'Industrial Automation & PLC',
    'Power Electronics & Drives',
    'Embedded Control & IoT',
    'VLSI & Digital Electronics',
  ],
};

export function getBranchInterestOptions(
  level: AcademicLevel,
  branch: BTechBranch | ''
): string[] {
  if (level === '12th_mpc') return MPC_INTEREST_OPTIONS;
  if (branch && BRANCH_INTEREST_OPTIONS[branch]) {
    return BRANCH_INTEREST_OPTIONS[branch];
  }
  return BTECH_INTEREST_OPTIONS;
}

export function getSelectableCareerPathsForBranch(
  level: AcademicLevel,
  branch: BTechBranch | ''
): CareerPathId[] {
  if (level === '12th_mpc') {
    return ['tech_explorer', 'ai_ml', 'app_dev', 'iot_robotics'];
  }
  switch (branch) {
    case 'Mechanical':
      return [
        'undecided',
        'mech_cad_design',
        'mech_robotics_ev',
        'mech_thermal_mfg',
        'iot_robotics',
        'eee_automation',
        'ece_embedded_iot',
      ];
    case 'Civil':
      return ['undecided', 'civil_structural', 'civil_bim_smartcity', 'mech_cad_design'];
    case 'ECE':
      return [
        'undecided',
        'ece_embedded_iot',
        'ece_vlsi',
        'iot_robotics',
        'mech_robotics_ev',
        'eee_automation',
        'ai_ml',
        'cybersecurity',
      ];
    case 'EEE':
      return [
        'undecided',
        'eee_power_ev',
        'eee_automation',
        'ece_embedded_iot',
        'ece_vlsi',
        'iot_robotics',
        'mech_robotics_ev',
      ];
    case 'CSM':
      return [
        'undecided',
        'ai_ml',
        'data_science',
        'full_stack',
        'backend',
        'frontend',
        'cloud_devops',
        'cybersecurity',
        'app_dev',
        'iot_robotics',
      ];
    case 'AI & Data Science':
      return [
        'undecided',
        'ai_ml',
        'data_science',
        'backend',
        'full_stack',
        'cloud_devops',
        'iot_robotics',
      ];
    case 'IT':
      return [
        'undecided',
        'full_stack',
        'frontend',
        'backend',
        'app_dev',
        'cloud_devops',
        'cybersecurity',
        'qa_testing',
        'data_science',
        'ai_ml',
      ];
    case 'CSE':
    default:
      return [
        'undecided',
        'frontend',
        'backend',
        'full_stack',
        'app_dev',
        'data_science',
        'ai_ml',
        'cybersecurity',
        'cloud_devops',
        'qa_testing',
        'iot_robotics',
      ];
  }
}

export const PRIOR_SKILL_OPTIONS = [
  'HTML & CSS basics',
  'Python fundamentals',
  'C / C++ programming',
  'JavaScript / TypeScript',
  'Git & GitHub',
  'SQL & Databases',
  'React / Frontend frameworks',
  'Data Structures & Algorithms',
];

export const CAREER_PATHS: Record<CareerPathId, CareerPathMeta> = {
  undecided: {
    id: 'undecided',
    title: 'Exploring Engineering Career Paths (Undecided)',
    shortTitle: 'Still Exploring',
    tagline:
      'Build rock-solid 1st-year core foundations for your branch while sampling specialized career roles at your own pace.',
    bestForLevels: ['12th_mpc', 'btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'AI & Data Science', 'ECE', 'EEE', 'Mechanical', 'Civil'],
    difficultyLabel: 'Flexible Exploration',
    weeklyHoursHint: '1–2 hrs/study day',
    exampleProjects: [
      '1st-Year Core Foundation Mini-Project',
      'Department Career Exploration Portfolio',
    ],
  },
  tech_explorer: {
    id: 'tech_explorer',
    title: 'Tech & Engineering Explorer',
    shortTitle: 'Tech Explorer',
    tagline:
      'A calm, beginner-friendly tour across CS, AI, Apps, and IoT designed around your 12th MPC or early college schedule.',
    bestForLevels: ['12th_mpc', 'btech_1'],
    relevantBranches: ['CSE', 'CSM', 'AI & Data Science', 'IT', 'ECE'],
    difficultyLabel: 'Beginner Exploration',
    weeklyHoursHint: '2 study days/week · ~30–40 min per session',
    exampleProjects: [
      'Interactive Study Formula Calculator (no complex setup)',
      'Everyday Problem-to-App Storyboard',
    ],
  },
  frontend: {
    id: 'frontend',
    title: 'Software Development — Frontend Engineer',
    shortTitle: 'Frontend Dev',
    tagline:
      'Design and engineer clean, accessible, responsive web interfaces using HTML, CSS, JavaScript, and React.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'AI & Data Science'],
    difficultyLabel: 'UI & Web Product Track',
    weeklyHoursHint: '4–6 hrs/week',
    exampleProjects: [
      'Accessible Personal CSE Portfolio Site',
      'Interactive Study Timetable UI',
    ],
  },
  backend: {
    id: 'backend',
    title: 'Software Development — Backend Engineer',
    shortTitle: 'Backend Dev',
    tagline:
      'Build reliable APIs, business logic, and SQL databases that power software applications behind the scenes.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'AI & Data Science'],
    difficultyLabel: 'Systems & API Track',
    weeklyHoursHint: '4–6 hrs/week',
    exampleProjects: [
      'Student Library Issue & Return REST API',
      'Expense Tracker CLI + SQL Storage',
    ],
  },
  full_stack: {
    id: 'full_stack',
    title: 'Full Stack Web Development',
    shortTitle: 'Full Stack Dev',
    tagline:
      'Build complete web products from clean user interfaces to backend APIs and persistent databases.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'AI & Data Science', 'ECE'],
    difficultyLabel: 'Structured Builder Track',
    weeklyHoursHint: '4–6 hrs/week',
    exampleProjects: [
      'Campus Event & Club Directory API',
      'Student Study Planner with Auth & Persistence',
    ],
  },
  ai_ml: {
    id: 'ai_ml',
    title: 'AI & Machine Learning',
    shortTitle: 'AI / ML',
    tagline:
      'Connect linear algebra, Python, and model evaluation to build thoughtful, responsible intelligent systems.',
    bestForLevels: ['12th_mpc', 'btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSM', 'AI & Data Science', 'CSE', 'IT', 'ECE', 'EEE'],
    difficultyLabel: 'Concept + Applied Track',
    weeklyHoursHint: '4–7 hrs/week',
    exampleProjects: [
      'Student Exam Readiness Classifier',
      'Course Q&A Document Assistant',
    ],
  },
  data_science: {
    id: 'data_science',
    title: 'Data Science & Analytics',
    shortTitle: 'Data Science',
    tagline:
      'Turn messy real-world tables into clear visual stories, statistical insights, and decision models.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSM', 'AI & Data Science', 'CSE', 'IT', 'Mechanical', 'Civil'],
    difficultyLabel: 'Analytical Track',
    weeklyHoursHint: '4–6 hrs/week',
    exampleProjects: [
      'Public Transit Delay Exploratory Notebook',
      'Energy Usage Dashboard in Python + SQL',
    ],
  },
  cybersecurity: {
    id: 'cybersecurity',
    title: 'Cybersecurity & Network Defense',
    shortTitle: 'Cybersecurity',
    tagline:
      'Understand how networks, operating systems, and web apps work—and how defenders protect them.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'ECE'],
    difficultyLabel: 'Systems & Security Track',
    weeklyHoursHint: '4–6 hrs/week',
    exampleProjects: [
      'HTTP Header & TLS Inspector CLI',
      'Web Vulnerability Audit Lab Report',
    ],
  },
  cloud_devops: {
    id: 'cloud_devops',
    title: 'Cloud Computing & DevOps',
    shortTitle: 'Cloud & DevOps',
    tagline:
      'Learn Linux, containers, CI/CD pipelines, and reliable cloud deployments that power modern software.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'ECE', 'EEE'],
    difficultyLabel: 'Infrastructure Track',
    weeklyHoursHint: '4–6 hrs/week',
    exampleProjects: [
      'Dockerized Multi-Service Web App',
      'Automated Test & Deploy GitHub Workflow',
    ],
  },
  qa_testing: {
    id: 'qa_testing',
    title: 'QA & Software Test Automation',
    shortTitle: 'QA & Testing',
    tagline:
      'Protect software reliability by designing systematic edge-case tests and automated browser/API checks.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'ECE'],
    difficultyLabel: 'Quality Engineering Track',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: [
      'Java Boundary-Value Unit Test Suite',
      'Automated Web Form Verification Script',
    ],
  },
  app_dev: {
    id: 'app_dev',
    title: 'Mobile & App Development',
    shortTitle: 'App Development',
    tagline:
      'Craft responsive, tactile mobile applications with clean state management and offline-first UX.',
    bestForLevels: ['12th_mpc', 'btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'ECE'],
    difficultyLabel: 'Product & UI Track',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: [
      'Flashcard Habit Companion App',
      'Campus Bus & Timetable Companion',
    ],
  },
  iot_robotics: {
    id: 'iot_robotics',
    title: 'IoT, Embedded & Robotics',
    shortTitle: 'IoT & Robotics',
    tagline:
      'Bridge physics, circuits, microcontrollers, and software to make sensors and hardware respond intelligently.',
    bestForLevels: ['12th_mpc', 'btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['ECE', 'EEE', 'Mechanical', 'CSE', 'CSM', 'AI & Data Science'],
    difficultyLabel: 'Hardware + Code Track',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: [
      'Smart Desk Light & Temperature Monitor',
      'Line-Following Sensor Logic Simulator',
    ],
  },
  mech_cad_design: {
    id: 'mech_cad_design',
    title: 'Mechanical CAD & Product Design',
    shortTitle: 'CAD & Product Design',
    tagline: 'Model 3D mechanical assemblies, tolerances, and manufacturable prototypes with Fusion 360 or SolidWorks.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Mechanical', 'Civil'],
    difficultyLabel: 'Core Mechanical Design',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['3D-Printable Cooling Stand Assembly', 'Spur Gear Reducer CAD Model'],
  },
  mech_robotics_ev: {
    id: 'mech_robotics_ev',
    title: 'Robotics, Mechatronics & EV Systems',
    shortTitle: 'Robotics & EV Systems',
    tagline: 'Combine linkages, motors, sensors, and embedded logic for robotics clubs, drones, and electric vehicles.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Mechanical', 'ECE', 'EEE'],
    difficultyLabel: 'Mechatronics + Hardware',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['2-Wheel Obstacle Rover Chassis', '3-DOF Servo Robotic Arm'],
  },
  mech_thermal_mfg: {
    id: 'mech_thermal_mfg',
    title: 'Automotive, Thermal & Smart Manufacturing',
    shortTitle: 'Thermal & Manufacturing',
    tagline: 'Optimize thermal cooling, CNC machining workflows, and Industry 4.0 production quality.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Mechanical'],
    difficultyLabel: 'Core Mechanical Systems',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['Heat Sink Cooling Study', 'Workshop Quality Pareto Report'],
  },
  civil_structural: {
    id: 'civil_structural',
    title: 'Structural & Infrastructure Design',
    shortTitle: 'Structural Design',
    tagline: 'Analyze structural loads, draft 2D plans in AutoCAD, and build safe bridges and buildings.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Civil', 'Mechanical'],
    difficultyLabel: 'Core Civil Engineering',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['AutoCAD Study Center Floor Plan', 'Truss Force Calculator'],
  },
  civil_bim_smartcity: {
    id: 'civil_bim_smartcity',
    title: 'BIM, Construction Planning & Smart Cities',
    shortTitle: 'BIM & Smart Cities',
    tagline: 'Coordinate 3D Revit BIM models, QGIS urban maps, and sustainable infrastructure schedules.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Civil'],
    difficultyLabel: 'Digital Civil & BIM',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['Campus Drainage QGIS Map', '3D Eco-Classroom Revit Model'],
  },
  ece_embedded_iot: {
    id: 'ece_embedded_iot',
    title: 'Embedded Systems & IoT Firmware',
    shortTitle: 'Embedded & IoT',
    tagline: 'Write low-level C firmware on microcontrollers to control sensors, motors, and connected hardware.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['ECE', 'EEE', 'Mechanical', 'CSE'],
    difficultyLabel: 'Firmware + Circuits',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['ESP32 Water-Level Controller', 'PWM Fan Firmware in C'],
  },
  ece_vlsi: {
    id: 'ece_vlsi',
    title: 'VLSI & Digital Chip Design',
    shortTitle: 'VLSI & Chip Design',
    tagline: 'Design and verify digital RTL hardware blocks with Boolean logic, Verilog, and testbenches.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['ECE', 'EEE'],
    difficultyLabel: 'Semiconductor & RTL',
    weeklyHoursHint: '4–6 hrs/week',
    exampleProjects: ['4-Bit ALU in Verilog', 'Traffic Controller FSM RTL'],
  },
  eee_power_ev: {
    id: 'eee_power_ev',
    title: 'Power Systems, EV & Renewable Energy',
    shortTitle: 'Power & EV Energy',
    tagline: 'Model solar microgrids, EV charging converters, and resilient electrical energy distribution.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['EEE', 'ECE', 'Mechanical'],
    difficultyLabel: 'Core Power & Clean Energy',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['Rooftop Solar Sizing Tool', 'LTspice Buck Converter Sim'],
  },
  eee_automation: {
    id: 'eee_automation',
    title: 'Industrial Automation & Control Systems',
    shortTitle: 'Automation & Controls',
    tagline: 'Design PLC ladder logic, motor drives, and PID feedback loops for smart industrial equipment.',
    bestForLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['EEE', 'ECE', 'Mechanical'],
    difficultyLabel: 'Controls & PLC Track',
    weeklyHoursHint: '3–5 hrs/week',
    exampleProjects: ['OpenPLC Conveyor Logic', 'PID Temperature Sim Notebook'],
  },
};

export interface DiscoveryQuestion {
  id: keyof DiscoveryAnswers;
  question: string;
  mpcQuestion?: string;
  options: {
    value: string;
    label: string;
    mpcLabel?: string;
    weights: Partial<Record<CareerPathId, number>>;
  }[];
}

export const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: 'workPreference',
    question: 'Which kind of activity sounds most enjoyable to spend an afternoon on?',
    mpcQuestion: 'If you had one free weekend afternoon, what sounds most fun to explore?',
    options: [
      {
        value: 'interfaces',
        label: 'Designing screens and interactive web or mobile apps people touch',
        mpcLabel: 'Seeing how mobile apps and websites are designed and built',
        weights: { full_stack: 3, app_dev: 3, tech_explorer: 2 },
      },
      {
        value: 'patterns',
        label: 'Finding patterns in data, math, or training smart AI predictions',
        mpcLabel: 'Exploring how AI chatbots, math patterns, and predictions work',
        weights: { ai_ml: 3, data_science: 3, tech_explorer: 2 },
      },
      {
        value: 'hardware',
        label: 'Wiring sensors, microcontrollers, robots, or physical systems',
        mpcLabel: 'Tinkering with robots, smart home sensors, and physics circuits',
        weights: { iot_robotics: 4, tech_explorer: 2 },
      },
      {
        value: 'systems',
        label: 'Securing networks, automating servers, and understanding how the internet runs',
        mpcLabel: 'Understanding how websites stay safe from hackers and stay online',
        weights: { cybersecurity: 3, cloud_devops: 3, tech_explorer: 1 },
      },
    ],
  },
  {
    id: 'problemFocus',
    question: 'What kind of problem motivates you most?',
    options: [
      {
        value: 'everyday_tools',
        label: 'Building helpful tools and products for students or everyday life',
        weights: { full_stack: 3, app_dev: 3, tech_explorer: 2 },
      },
      {
        value: 'intelligence',
        label: 'Making software summarize, classify, or reason over complex information',
        weights: { ai_ml: 3, data_science: 2 },
      },
      {
        value: 'protection',
        label: 'Investigating bugs, vulnerabilities, and keeping digital systems resilient',
        weights: { cybersecurity: 3, cloud_devops: 2 },
      },
      {
        value: 'physical_world',
        label: 'Connecting code to motors, sensors, and real-world environments',
        weights: { iot_robotics: 3, tech_explorer: 2 },
      },
    ],
  },
  {
    id: 'toolCuriosity',
    question: 'Which toolkit would you most like to learn first?',
    options: [
      {
        value: 'web_mobile',
        label: 'TypeScript, React, APIs, or Mobile UI frameworks',
        mpcLabel: 'Beginner web pages & simple app prototypes',
        weights: { full_stack: 3, app_dev: 3, tech_explorer: 2 },
      },
      {
        value: 'python_math',
        label: 'Python, Jupyter notebooks, statistics, and ML libraries',
        mpcLabel: 'Python basics connected to 12th MPC math',
        weights: { ai_ml: 3, data_science: 3, tech_explorer: 2 },
      },
      {
        value: 'linux_cloud',
        label: 'Linux terminal, networking tools, Docker, and cloud consoles',
        mpcLabel: 'How the internet, servers, and digital safety work',
        weights: { cloud_devops: 3, cybersecurity: 3 },
      },
      {
        value: 'arduino_sensors',
        label: 'Arduino / ESP32 boards, C basics, and sensor circuits',
        mpcLabel: 'Simple robotics & sensor simulations',
        weights: { iot_robotics: 4, tech_explorer: 2 },
      },
    ],
  },
];

export interface PathRecommendation {
  pathId: CareerPathId;
  score: number;
  reasons: string[];
}

export function computeDiscoveryRecommendations(
  level: AcademicLevel,
  branch: BTechBranch | '',
  interests: string[],
  answers: DiscoveryAnswers
): PathRecommendation[] {
  const scores: Record<CareerPathId, number> = {
    undecided: 0,
    tech_explorer: level === '12th_mpc' ? 4 : 0,
    frontend: 0,
    backend: 0,
    full_stack: 0,
    ai_ml: 0,
    data_science: 0,
    cybersecurity: 0,
    cloud_devops: 0,
    qa_testing: 0,
    app_dev: 0,
    iot_robotics: 0,
    mech_cad_design: 0,
    mech_robotics_ev: 0,
    mech_thermal_mfg: 0,
    civil_structural: 0,
    civil_bim_smartcity: 0,
    ece_embedded_iot: 0,
    ece_vlsi: 0,
    eee_power_ev: 0,
    eee_automation: 0,
  };
  const reasonsMap: Record<CareerPathId, string[]> = {
    undecided: [],
    tech_explorer: level === '12th_mpc' ? ['Designed specifically for a light 12th MPC exploration cadence'] : [],
    frontend: [],
    backend: [],
    full_stack: [],
    ai_ml: [],
    data_science: [],
    cybersecurity: [],
    cloud_devops: [],
    qa_testing: [],
    app_dev: [],
    iot_robotics: [],
    mech_cad_design: [],
    mech_robotics_ev: [],
    mech_thermal_mfg: [],
    civil_structural: [],
    civil_bim_smartcity: [],
    ece_embedded_iot: [],
    ece_vlsi: [],
    eee_power_ev: [],
    eee_automation: [],
  };

  for (const q of DISCOVERY_QUESTIONS) {
    const selected = answers[q.id];
    const opt = q.options.find((o) => o.value === selected);
    if (opt) {
      for (const [pid, weight] of Object.entries(opt.weights)) {
        const key = pid as CareerPathId;
        scores[key] += weight || 0;
        if ((weight || 0) >= 3) {
          reasonsMap[key].push(`Matches your preference: "${(level === '12th_mpc' && opt.mpcLabel) || opt.label}"`);
        }
      }
    }
  }

  for (const interest of interests) {
    const lower = interest.toLowerCase();
    if (lower.includes('ai') || lower.includes('machine')) {
      scores.ai_ml += 2;
      reasonsMap.ai_ml.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('data')) {
      scores.data_science += 2;
      reasonsMap.data_science.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('app') || lower.includes('mobile')) {
      scores.app_dev += 2;
      reasonsMap.app_dev.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('web') || lower.includes('full stack') || lower.includes('computer science')) {
      scores.full_stack += 2;
      scores.tech_explorer += 1;
      reasonsMap.full_stack.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('iot') || lower.includes('robot')) {
      scores.iot_robotics += 2;
      reasonsMap.iot_robotics.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('cyber')) {
      scores.cybersecurity += 2;
      reasonsMap.cybersecurity.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('cloud')) {
      scores.cloud_devops += 2;
      reasonsMap.cloud_devops.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('cad') || lower.includes('design') || lower.includes('product')) {
      scores.mech_cad_design += 2;
      reasonsMap.mech_cad_design.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('ev') || lower.includes('thermal') || lower.includes('manufacturing') || lower.includes('cnc')) {
      scores.mech_thermal_mfg += 2;
      scores.mech_robotics_ev += 1;
      scores.eee_power_ev += 2;
      reasonsMap.mech_thermal_mfg.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('struct') || lower.includes('autocad') || lower.includes('bim') || lower.includes('city') || lower.includes('gis') || lower.includes('concrete')) {
      scores.civil_structural += 2;
      scores.civil_bim_smartcity += 2;
      reasonsMap.civil_structural.push(`Aligns with your interest in ${interest}`);
      reasonsMap.civil_bim_smartcity.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('vlsi') || lower.includes('chip')) {
      scores.ece_vlsi += 3;
      reasonsMap.ece_vlsi.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('embedded') || lower.includes('microcontroller')) {
      scores.ece_embedded_iot += 2;
      reasonsMap.ece_embedded_iot.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('power') || lower.includes('grid') || lower.includes('solar') || lower.includes('renewable')) {
      scores.eee_power_ev += 2;
      reasonsMap.eee_power_ev.push(`Aligns with your interest in ${interest}`);
    }
    if (lower.includes('automation') || lower.includes('plc')) {
      scores.eee_automation += 2;
      reasonsMap.eee_automation.push(`Aligns with your interest in ${interest}`);
    }
  }

  if (branch) {
    (Object.keys(CAREER_PATHS) as CareerPathId[]).forEach((pid) => {
      if (CAREER_PATHS[pid].relevantBranches.includes(branch)) {
        scores[pid] += 1;
        reasonsMap[pid].push(`Connects naturally with your ${branch} coursework`);
      }
    });
  }

  const candidateIds: CareerPathId[] = getSelectableCareerPathsForBranch(level, branch).filter(
    (id) => id !== 'undecided'
  );

  return candidateIds
    .map((pathId) => ({
      pathId,
      score: scores[pathId],
      reasons:
        reasonsMap[pathId].length > 0
          ? reasonsMap[pathId].slice(0, 2)
          : [`Recommended starter option for ${ACADEMIC_LEVEL_LABELS[level]}`],
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function makeTopic(
  id: string,
  title: string,
  description: string,
  estimatedMinutes: number,
  status: TopicStatus,
  subtitles: string[],
  lessonSummary: string,
  keyTakeaways: string[],
  practiceTask: string,
  externalResources: RoadmapTopic['externalResources'],
  quiz: RoadmapTopic['quiz']
): RoadmapTopic {
  return {
    id,
    title,
    description,
    estimatedMinutes,
    status,
    subtopics: subtitles.map((s, idx) => ({
      id: `${id}-sub-${idx + 1}`,
      title: s,
      completed: false,
    })),
    lessonSummary,
    keyTakeaways,
    practiceTask,
    externalResources,
    quiz,
  };
}

export function buildRoadmapForProfile(
  level: AcademicLevel,
  pathId: CareerPathId,
  priorSkills: string[] = []
): RoadmapStage[] {
  const hasPython = priorSkills.some((s) => s.toLowerCase().includes('python'));
  const hasWebBasics = priorSkills.some((s) => s.toLowerCase().includes('html'));

  if (level === '12th_mpc') {
    return [
      {
        id: 'mpc-stage-1',
        title: 'Stage 1: Curiosity & Tech Foundations',
        subtitle: 'Gentle, 2-day-a-week exploration connecting MPC thinking to modern technology',
        order: 1,
        topics: [
          makeTopic(
            'mpc-t1',
            'How Software & CSE Solve Everyday Problems',
            'Understand what Computer Science actually is beyond typing code—algorithms, logic, and real-world apps.',
            25,
            'ready',
            [
              'What happens when you tap an app button',
              'Algorithms as step-by-step recipes',
              'Choosing curiosity without stress during 12th grade',
            ],
            'Computer science is less about memorizing syntax and more about breaking a big problem into clear, repeatable steps—just like solving a structured physics or math problem.',
            [
              'An algorithm is simply a clear sequence of steps to turn an input into an output.',
              'Apps combine an interface (what you see), logic (decisions), and storage (remembering info).',
              'Two relaxed 30-minute sessions a week is plenty while focusing on 12th board exams.',
            ],
            'Write down one daily problem at home or school and sketch 4 simple steps an app could take to help solve it.',
            [
              {
                label: 'CS50: How Computers Think (External YouTube Intro)',
                provider: 'YouTube · CS50 (External Sample Resource)',
                url: 'https://www.youtube.com/results?search_query=CS50+how+computers+think+beginner',
                kind: 'video',
              },
              {
                label: 'Khan Academy: Intro to Algorithms',
                provider: 'Khan Academy (External Sample Resource)',
                url: 'https://www.khanacademy.org/computing/computer-science/algorithms',
                kind: 'article',
              },
            ],
            [
              {
                id: 'mpc-q1-1',
                question: 'In simple terms, what is an algorithm?',
                options: [
                  'A special kind of expensive computer chip',
                  'A clear step-by-step procedure to solve a problem',
                  'Only code written in C++ for competitions',
                  'A type of internet router',
                ],
                correctIndex: 1,
                explanation:
                  'An algorithm is any well-defined sequence of steps—like a recipe or math solution method—that produces an output from an input.',
              },
              {
                id: 'mpc-q1-2',
                question: 'Which three parts make up most everyday apps?',
                options: [
                  'Interface, logic, and data storage',
                  'Only a logo and a battery',
                  'Compiler, motherboard, and printer',
                  'Cables, resistors, and capacitors',
                ],
                correctIndex: 0,
                explanation:
                  'Most apps show an interface on screen, run decision logic, and save data so your work persists.',
              },
            ]
          ),
          makeTopic(
            'mpc-t2',
            'How MPC Math Connects to AI & Machine Learning',
            'See how vectors, probability, and graphs from 12th MPC power recommendations and AI.',
            30,
            'locked',
            [
              'Graphs & slopes as prediction lines',
              'Probability as confidence scores',
              'Where AI helps vs. where humans decide',
            ],
            'If you have ever plotted a straight line y = mx + c in Coordinate Geometry, you have already seen the core idea behind linear regression—one of the foundational building blocks of Machine Learning.',
            [
              'AI models learn patterns from examples instead of hardcoding every rule.',
              'Matrices, vectors, and probability from MPC are the exact language AI uses later in B.Tech.',
              'AI is a tool that assists decisions; it is not magic and still makes mistakes.',
            ],
            'Think of 3 features (like study hours, sleep, and practice tests) and describe how a simple weighted score could predict exam readiness.',
            [
              {
                label: '3Blue1Brown: But what is a Neural Network? (External YouTube)',
                provider: 'YouTube · 3Blue1Brown (External Sample Resource)',
                url: 'https://www.youtube.com/results?search_query=3blue1brown+what+is+a+neural+network',
                kind: 'video',
              },
            ],
            [
              {
                id: 'mpc-q2-1',
                question: 'Which 12th MPC topic directly helps a computer draw a trend line through data?',
                options: [
                  'Coordinate geometry and slopes',
                  'Organic chemistry nomenclature',
                  'Thermodynamic entropy',
                  'Ray optics mirror formulas',
                ],
                correctIndex: 0,
                explanation:
                  'Trend lines and linear regression build directly on coordinate geometry (y = mx + c) and minimizing distance from points.',
              },
              {
                id: 'mpc-q2-2',
                question: 'How does Machine Learning differ from a traditional calculator program?',
                options: [
                  'It learns patterns from example data rather than only fixed formulas',
                  'It does not use mathematics at all',
                  'It only runs without electricity',
                  'It always gives 100% guaranteed answers',
                ],
                correctIndex: 0,
                explanation:
                  'Traditional programs follow fixed rules written by a human; ML models adjust parameters based on example data.',
              },
            ]
          ),
        ],
      },
      {
        id: 'mpc-stage-2',
        title: 'Stage 2: Light Hands-On Tech Tasting',
        subtitle: 'Try small, zero-pressure previews of Apps, IoT, and Robotics',
        order: 2,
        topics: [
          makeTopic(
            'mpc-t3',
            'Inside Mobile & Web Apps: Logic Without Overwhelm',
            'Discover how buttons, variables, and conditions create interactive tools.',
            30,
            'locked',
            [
              'Inputs, variables, and outputs',
              'If-else thinking in everyday apps',
              'Sketching a 2-screen study helper',
            ],
            'Every mobile or web app listens for user actions (like tapping "Next"), updates a piece of stored information (state), and shows a helpful response on screen.',
            [
              'Variables act like labeled boxes holding numbers or text.',
              'Conditions ("if score >= 80") let an app respond differently to each student.',
            ],
            'Sketch on paper a 2-screen Formula Flashcard app for Physics formulas: what appears on Screen 1 and Screen 2?',
            [
              {
                label: 'Code.org / Beginner App Concepts (External YouTube Search)',
                provider: 'YouTube (External Sample Resource)',
                url: 'https://www.youtube.com/results?search_query=how+mobile+apps+work+for+beginners',
                kind: 'video',
              },
            ],
            [
              {
                id: 'mpc-q3-1',
                question: 'What role does a "variable" play inside an app?',
                options: [
                  'It stores a value (like a name or score) that can be used or updated',
                  'It changes the phone screen brightness hardware',
                  'It deletes all saved files automatically',
                  'It replaces the internet connection',
                ],
                correctIndex: 0,
                explanation:
                  'A variable is a named container in memory that holds data such as a student name, quiz score, or timer.',
              },
              {
                id: 'mpc-q3-2',
                question: 'Which logic block lets an app say "Great job!" only when an answer matches?',
                options: ['An if-else condition', 'A font size setting', 'A screen wallpaper', 'A USB cable'],
                correctIndex: 0,
                explanation:
                  'Conditional logic (if/else) checks whether a condition is true and runs the matching response.',
              },
            ]
          ),
          makeTopic(
            'mpc-t4',
            'IoT & Robotics: Physics Meets Smart Sensors',
            'See how temperature, light, and distance sensors connect MPC Physics to robotics.',
            25,
            'locked',
            [
              'Sensors (input) → Controller (brain) → Actuator (action)',
              'Real-world IoT examples in homes and farms',
              'Exploring engineering branches calmly before college',
            ],
            'Robotics and IoT bring your Physics electricity and mechanics concepts to life: a sensor measures the world, a tiny microcontroller decides what to do, and a motor or LED responds.',
            [
              'Every smart device follows Sense → Think → Act.',
              'Branches like ECE, EEE, Mechanical, and CSE all collaborate on robotics.',
            ],
            'Pick one object in your room (fan, lamp, plant pot) and write down what sensor could make it "smart."',
            [
              {
                label: 'What is IoT? Beginner Visual Guide (External YouTube Search)',
                provider: 'YouTube (External Sample Resource)',
                url: 'https://www.youtube.com/results?search_query=what+is+IoT+internet+of+things+beginner+explained',
                kind: 'video',
              },
            ],
            [
              {
                id: 'mpc-q4-1',
                question: 'What is the basic 3-step loop inside an IoT or robotics project?',
                options: [
                  'Sense → Think → Act',
                  'Print → Fold → Mail',
                  'Download → Delete → Restart',
                  'Charge → Unplug → Store',
                ],
                correctIndex: 0,
                explanation:
                  'Sensors gather measurements, a microcontroller runs logic, and actuators (motors, lights, alerts) take action.',
              },
              {
                id: 'mpc-q4-2',
                question: 'Which device turns an electrical signal into physical movement in a robot?',
                options: ['An actuator or motor', 'A spreadsheet', 'A keyboard keycap', 'A browser cookie'],
                correctIndex: 0,
                explanation:
                  'Actuators and motors convert electrical signals into physical motion.',
              },
            ]
          ),
        ],
      },
    ];
  }

  // B.Tech tailored roadmaps (1st, 2nd, 3rd, 4th Year)
  const isAdvancedYear = level === 'btech_2' || level === 'btech_3' || level === 'btech_4';
  const pathMeta = CAREER_PATHS[pathId] || CAREER_PATHS.full_stack;

  const trackSpecificTopics: Partial<Record<CareerPathId, RoadmapStage[]>> & {
    full_stack: RoadmapStage[];
  } = {
    tech_explorer: buildRoadmapForProfile('12th_mpc', 'tech_explorer', priorSkills),
    full_stack: [
      {
        id: 'fs-stage-1',
        title: 'Stage 1: Modern Web & Programming Foundations',
        subtitle: hasWebBasics
          ? 'Brushing past basics into clean semantic layout and JavaScript fluency'
          : 'Core HTML, CSS, JavaScript, and Git habits for building real interfaces',
        order: 1,
        topics: [
          makeTopic(
            'fs-t1',
            'Semantic HTML, Accessible UI & Responsive Layout',
            'Structure clean pages with proper landmarks, keyboard focus, and CSS Grid/Flexbox.',
            40,
            hasWebBasics ? 'in_progress' : 'ready',
            [
              'Semantic landmarks (<main>, <nav>, <section>)',
              'Flexbox vs CSS Grid for responsive screens',
              'Accessible labels and keyboard navigation',
            ],
            'Great full-stack engineers start with clear document structure. Semantic HTML gives screen readers, search engines, and CSS layout predictable structure with less code.',
            [
              'Use <button> for actions and <a> for navigation—never clickable <div> elements.',
              'Pair Flexbox (1D alignment) with Grid (2D page layout) for responsive interfaces.',
            ],
            'Build a 1-page semantic student profile card using <main>, <header>, <section>, and CSS Flexbox/Grid with keyboard-focusable buttons.',
            [
              {
                label: 'MDN: Semantic HTML & Accessibility Guide',
                provider: 'MDN Web Docs (External Sample Resource)',
                url: 'https://developer.mozilla.org/en-US/docs/Learn/Accessibility/HTML',
                kind: 'article',
              },
              {
                label: 'freeCodeCamp: Responsive Web Design Search',
                provider: 'YouTube (External Sample Resource)',
                url: 'https://www.youtube.com/results?search_query=freecodecamp+responsive+web+design+flexbox+grid',
                kind: 'video',
              },
            ],
            [
              {
                id: 'fs-q1-1',
                question: 'Why should interactive UI actions use a <button> instead of a clickable <div>?',
                options: [
                  'Built-in keyboard focus, Enter/Space activation, and screen reader semantics',
                  'Div elements cannot have background colors',
                  'Buttons load images twice as fast',
                  'HTML5 forbids using div inside main',
                ],
                correctIndex: 0,
                explanation:
                  'Native <button> elements provide keyboard support and assistive technology roles automatically.',
              },
              {
                id: 'fs-q1-2',
                question: 'Which CSS layout model is best suited for two-dimensional rows and columns together?',
                options: ['CSS Grid', 'Inline text-align', 'Float left only', 'HTML tables'],
                correctIndex: 0,
                explanation:
                  'CSS Grid manages both rows and columns cleanly at the same time.',
              },
            ]
          ),
          makeTopic(
            'fs-t2',
            'TypeScript, Async Fetch & Component State',
            'Write predictable frontend logic with typed data, fetch calls, and clean React state.',
            50,
            'locked',
            [
              'Async/await and handling loading/error states',
              'Typing API payloads with TypeScript interfaces',
              'Lifting state cleanly between components',
            ],
            'Real web apps spend most of their time requesting data, showing loading or error feedback, and keeping UI state synchronized without surprises.',
            [
              'Always handle loading, empty, and error states—not just the happy path.',
              'TypeScript catches mismatched field names before users ever open the page.',
            ],
            'Write a TypeScript interface for a StudentOpportunity and a small helper function that filters out expired items by date.',
            [
              {
                label: 'TypeScript Handbook: Everyday Types',
                provider: 'TypeScript Docs (External Sample Resource)',
                url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
                kind: 'article',
              },
            ],
            [
              {
                id: 'fs-q2-1',
                question: 'What are the four essential UI states for any async data fetch?',
                options: [
                  'Loading, populated, empty, and error',
                  'Blue, green, red, and yellow',
                  'Header, footer, sidebar, and modal',
                  'Compile, minify, zip, and email',
                ],
                correctIndex: 0,
                explanation:
                  'Handling loading, empty, error, and populated states ensures users never stare at a broken or blank screen.',
              },
              {
                id: 'fs-q2-2',
                question: 'Why use TypeScript interfaces for API responses?',
                options: [
                  'To catch property typos and missing fields at compile time',
                  'To bypass browser CORS rules',
                  'To increase database disk size',
                  'To replace CSS stylesheets',
                ],
                correctIndex: 0,
                explanation:
                  'TypeScript validates data shapes during development so subtle bugs are caught early.',
              },
            ]
          ),
        ],
      },
      {
        id: 'fs-stage-2',
        title: isAdvancedYear
          ? 'Stage 2: APIs, Databases & Portfolio Engineering'
          : 'Stage 2: Backend APIs & First Guided Project',
        subtitle: isAdvancedYear
          ? 'Build production-style REST APIs, persistence, and internship-ready projects'
          : 'Connect a simple Express API to your frontend and ship your first portfolio build',
        order: 2,
        topics: [
          makeTopic(
            'fs-t3',
            'REST APIs, Validation & Express Routing',
            'Design clean endpoints, validate incoming JSON, and return clear HTTP status codes.',
            55,
            'locked',
            [
              'GET vs POST vs PATCH status codes (200, 400, 404, 500)',
              'Validating request payloads safely on the server',
              'Keeping secrets in server environment variables',
            ],
            'A reliable backend validates every input at the door, keeps secrets out of client bundles, and returns clear, predictable JSON errors when something goes wrong.',
            [
              'Return 400 for invalid client input and 502/503 when an external service is unreachable.',
              'Never trust client-only validation for security or sensitive operations.',
            ],
            'Sketch 3 API endpoints for a Campus Study Group app (list groups, create group, join group) with their HTTP methods and payloads.',
            [
              {
                label: 'Express.js Routing Guide',
                provider: 'Express Docs (External Sample Resource)',
                url: 'https://expressjs.com/en/guide/routing.html',
                kind: 'article',
              },
            ],
            [
              {
                id: 'fs-q3-1',
                question: 'Where should third-party API keys live in a full-stack web app?',
                options: [
                  'In server-side environment variables, never shipped to the browser bundle',
                  'Hardcoded in App.tsx for faster access',
                  'Inside index.html meta tags',
                  'In localStorage so every visitor can edit them',
                ],
                correctIndex: 0,
                explanation:
                  'Private API keys must remain on the server where end users cannot inspect or extract them.',
              },
              {
                id: 'fs-q3-2',
                question: 'Which HTTP status code best signals invalid user input in a request body?',
                options: ['400 Bad Request', '200 OK', '301 Moved Permanently', '418 Teapot'],
                correctIndex: 0,
                explanation: 'HTTP 400 informs the client that the submitted request failed validation.',
              },
            ]
          ),
          makeTopic(
            'fs-t4',
            isAdvancedYear
              ? 'Capstone: Full-Stack Campus Tracker with Tests'
              : 'Mini-Project: Interactive Campus Resource Board',
            isAdvancedYear
              ? 'Combine frontend state, backend API routes, and persistent storage into a demo-ready project.'
              : 'Combine UI filters, saved items, and clean architecture into a shareable student project.',
            75,
            'locked',
            [
              'Defining clear user flows and edge cases',
              'Persisting data reliably across refreshes',
              'Writing a crisp README with architecture notes',
            ],
            'Projects stand out in B.Tech interviews when they solve a real student problem cleanly, handle empty/error states gracefully, and include clear documentation.',
            [
              'A small, finished, well-polished app beats a half-finished mega-clone.',
              'Document trade-offs and setup steps clearly for reviewers.',
            ],
            'Outline the data schema and 3 core user journeys for your portfolio project, then build one working vertical slice.',
            [
              {
                label: 'GitHub Docs: Writing Great READMEs',
                provider: 'GitHub Docs (External Sample Resource)',
                url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes',
                kind: 'article',
              },
            ],
            [
              {
                id: 'fs-q4-1',
                question: 'What makes a B.Tech portfolio project strongest during internship reviews?',
                options: [
                  'A focused, working product with clean UX, edge-case handling, and clear README',
                  'Copying 10 unfinished tutorials without running them',
                  'Adding 20 unused libraries to package.json',
                  'Hiding all code and showing only a logo',
                ],
                correctIndex: 0,
                explanation:
                  'Reviewers look for working vertical slices, clean engineering decisions, and thoughtful user experience.',
              },
              {
                id: 'fs-q4-2',
                question: 'What does "vertical slice" mean when building a project?',
                options: [
                  'Building one complete feature end-to-end from UI to data persistence',
                  'Only styling the navbar across 12 pages',
                  'Writing database tables without any interface',
                  'Rotating the screen vertically',
                ],
                correctIndex: 0,
                explanation:
                  'A vertical slice proves your frontend, logic, and storage work together early.',
              },
            ]
          ),
        ],
      },
    ],
    ai_ml: [
      {
        id: 'ai-stage-1',
        title: 'Stage 1: Python, Data & Math Foundations',
        subtitle: hasPython
          ? 'Applying Python & NumPy to vectors, probability, and clean datasets'
          : 'Build intuition for Python data structures, vectors, and exploratory analysis',
        order: 1,
        topics: [
          makeTopic(
            'ai-t1',
            'Python & NumPy Thinking for Machine Learning',
            'Move from basic loops to vectorized arrays, matrices, and fast numerical thinking.',
            40,
            hasPython ? 'in_progress' : 'ready',
            [
              'Lists vs NumPy arrays and vectorization',
              'Dot products and matrix shapes in practice',
              'Cleaning missing values before modeling',
            ],
            'Machine Learning runs on linear algebra under the hood. Thinking in vectors and matrices makes your code both clearer and orders of magnitude faster.',
            [
              'Always check tensor/array shapes first when debugging ML code.',
              'Data quality often matters more than picking a fancier algorithm.',
            ],
            'Take a small 5-row table of student study hours and scores; compute the mean and normalize values between 0 and 1.',
            [
              {
                label: 'NumPy Quickstart Tutorial',
                provider: 'NumPy Docs (External Sample Resource)',
                url: 'https://numpy.org/doc/stable/user/quickstart.html',
                kind: 'article',
              },
              {
                label: '3Blue1Brown: Essence of Linear Algebra',
                provider: 'YouTube (External Sample Resource)',
                url: 'https://www.youtube.com/results?search_query=3blue1brown+essence+of+linear+algebra',
                kind: 'video',
              },
            ],
            [
              {
                id: 'ai-q1-1',
                question: 'Why do ML workflows prefer vectorized NumPy operations over nested Python loops?',
                options: [
                  'They execute fast compiled array math and keep code concise',
                  'Python loops cannot add floating-point numbers',
                  'NumPy removes the need for training data',
                  'Arrays automatically connect to Wi-Fi',
                ],
                correctIndex: 0,
                explanation:
                  'Vectorized operations run optimized C/BLAS routines underneath and express matrix math directly.',
              },
              {
                id: 'ai-q1-2',
                question: 'What is the most common first step before feeding real-world CSV data into a model?',
                options: [
                  'Inspecting shapes, missing values, and outliers',
                  'Multiplying every column by 1,000',
                  'Deleting the test set',
                  'Adding random columns',
                ],
                correctIndex: 0,
                explanation:
                  'Inspecting and cleaning missing or malformed values prevents silent model failures.',
              },
            ]
          ),
          makeTopic(
            'ai-t2',
            'Supervised Learning & Honest Model Evaluation',
            'Understand train/validation/test splits, overfitting, and why accuracy alone can mislead.',
            45,
            'locked',
            [
              'Regression vs Classification problems',
              'Train/test split and preventing data leakage',
              'Precision, recall, and confusion matrices',
            ],
            'Training a model is only half the story—evaluating it honestly on unseen data tells you whether it actually learned general patterns or just memorized the training sheet.',
            [
              'Never evaluate your final model on data it already trained on.',
              'On imbalanced datasets (like 98% normal, 2% fraud), accuracy alone hides errors.',
            ],
            'Explain in 2 sentences why a spam detector with 99% accuracy could still be useless if 99% of emails are not spam.',
            [
              {
                label: 'Google ML Crash Course: Classification & Metrics',
                provider: 'Google Developers (External Sample Resource)',
                url: 'https://developers.google.com/machine-learning/crash-course',
                kind: 'article',
              },
            ],
            [
              {
                id: 'ai-q2-1',
                question: 'What is "overfitting" in machine learning?',
                options: [
                  'Memorizing training noise so performance drops on new unseen data',
                  'Having a dataset that is too clean',
                  'Using a laptop with too much RAM',
                  'Saving a model file to disk',
                ],
                correctIndex: 0,
                explanation:
                  'An overfit model scores high on training examples but fails to generalize to new data.',
              },
              {
                id: 'ai-q2-2',
                question: 'Why do we keep a separate test set untouched during training?',
                options: [
                  'To measure how well the model generalizes to truly unseen inputs',
                  'Because Python cannot load more than one file',
                  'To make training slower intentionally',
                  'To increase overfitting',
                ],
                correctIndex: 0,
                explanation:
                  'A held-out test set gives an unbiased estimate of real-world generalization.',
              },
            ]
          ),
        ],
      },
      {
        id: 'ai-stage-2',
        title: isAdvancedYear
          ? 'Stage 2: Neural Networks, LLM Workflows & Projects'
          : 'Stage 2: Applied ML Mini-Projects',
        subtitle: isAdvancedYear
          ? 'Structured outputs, embeddings, and evaluation pipelines for B.Tech internships'
          : 'Build and evaluate your first interpretable ML notebook project',
        order: 2,
        topics: [
          makeTopic(
            'ai-t3',
            isAdvancedYear
              ? 'Structured LLM Apps, Grounding & Guardrails'
              : 'Decision Trees & Your First Scikit-Learn Classifier',
            isAdvancedYear
              ? 'Learn how schemas, validation, and fallback handling make AI features reliable.'
              : 'Train, inspect, and evaluate a clean baseline classifier on tabular student/public data.',
            55,
            'locked',
            isAdvancedYear
              ? [
                  'JSON schema outputs and runtime validation',
                  'Prompting with context vs hallucination risks',
                  'Designing honest fallbacks when APIs fail',
                ]
              : [
                  'Baseline models before complex architectures',
                  'Feature importance and interpretability',
                  'Documenting model limitations honestly',
                ],
            isAdvancedYear
              ? 'Production AI applications wrap LLM calls with strict input/output validation, transparent uncertainty, and graceful fallback behavior so users stay supported.'
              : 'Starting with a simple, interpretable baseline like Logistic Regression or a Decision Tree teaches you far more than jumping straight to deep networks.',
            [
              'Always validate AI outputs before saving or displaying structured results.',
              'Compare every advanced model against a simple baseline.',
            ],
            isAdvancedYear
              ? 'Design a JSON schema for an AI study quiz generator and list 3 checks to validate the response.'
              : 'List 3 features you would give a baseline model predicting bike rentals by hour of day.',
            [
              {
                label: 'Scikit-Learn User Guide: Supervised Learning',
                provider: 'Scikit-Learn (External Sample Resource)',
                url: 'https://scikit-learn.org/stable/supervised_learning.html',
                kind: 'article',
              },
            ],
            [
              {
                id: 'ai-q3-1',
                question: 'Why start an ML project with a simple baseline model?',
                options: [
                  'It sets a fast benchmark to verify whether complex models actually improve results',
                  'Complex models cannot run on Linux',
                  'Baselines never need data',
                  'It guarantees 100% accuracy',
                ],
                correctIndex: 0,
                explanation:
                  'A simple baseline confirms your data pipeline works and gives an honest benchmark.',
              },
              {
                id: 'ai-q3-2',
                question: 'When using an LLM to generate structured JSON in an app, what should the server do?',
                options: [
                  'Validate the parsed structure and handle malformed responses gracefully',
                  'Trust every output blindly without checks',
                  'Send the API key to the browser for validation',
                  'Skip error handling completely',
                ],
                correctIndex: 0,
                explanation:
                  'Server-side schema validation and safe fallbacks keep the interface reliable.',
              },
            ]
          ),
        ],
      },
    ],
    data_science: [
      {
        id: 'ds-stage-1',
        title: 'Stage 1: SQL, Exploratory Data & Storytelling',
        subtitle: 'Turn raw tables into trustworthy answers and clear charts',
        order: 1,
        topics: [
          makeTopic(
            'ds-t1',
            'SQL Queries, Joins & Aggregations',
            'Filter, group, and combine relational tables cleanly to answer real questions.',
            45,
            'ready',
            [
              'SELECT, WHERE, GROUP BY, HAVING',
              'INNER vs LEFT JOIN without duplicating rows',
              'Checking row counts after joins',
            ],
            'Most real-world data lives in relational databases. Mastering SQL aggregations and joins lets you inspect millions of rows quickly before opening any notebook.',
            [
              'Always check row counts before and after a JOIN to catch accidental duplicates.',
              'Use WHERE before grouping and HAVING to filter grouped summaries.',
            ],
            'Write a SQL query idea to find the top 3 career paths by average quiz score across students.',
            [
              {
                label: 'SQLBolt: Interactive SQL Lessons',
                provider: 'SQLBolt (External Sample Resource)',
                url: 'https://sqlbolt.com/',
                kind: 'practice',
              },
            ],
            [
              {
                id: 'ds-q1-1',
                question: 'What is the difference between WHERE and HAVING in SQL?',
                options: [
                  'WHERE filters rows before grouping; HAVING filters groups after GROUP BY',
                  'HAVING sorts alphabetically; WHERE deletes tables',
                  'They are identical in every query',
                  'WHERE only works on numbers',
                ],
                correctIndex: 0,
                explanation: 'WHERE filters individual rows first, while HAVING filters aggregated groups.',
              },
              {
                id: 'ds-q1-2',
                question: 'Why inspect row counts after a SQL JOIN?',
                options: [
                  'To verify one-to-many matches did not unintentionally inflate sums or averages',
                  'Because SQL deletes half the columns automatically',
                  'To change column fonts',
                  'To speed up CSS rendering',
                ],
                correctIndex: 0,
                explanation: 'Unintended many-to-many joins can silently duplicate rows and skew metrics.',
              },
            ]
          ),
          makeTopic(
            'ds-t2',
            'Exploratory Data Analysis & Honest Visualization',
            'Spot skewed distributions, missingness, and avoid misleading chart axes.',
            45,
            'locked',
            [
              'Mean vs median on skewed numbers',
              'Choosing bar, line, or scatter plots intentionally',
              'Labeling units, sample sizes, and axes clearly',
            ],
            'A chart should illuminate truth, not exaggerate noise. Choosing medians over means for skewed distributions and labeling sample sizes keeps your analysis credible.',
            [
              'Always report units and sample size alongside averages.',
              'Use line charts for trends over time and bar charts for category comparisons.',
            ],
            'Think of a dataset (like hostel Wi-Fi speeds) and explain why median speed might represent students better than mean speed.',
            [
              {
                label: 'Kaggle Learn: Data Visualization',
                provider: 'Kaggle (External Sample Resource)',
                url: 'https://www.kaggle.com/learn/data-visualization',
                kind: 'practice',
              },
            ],
            [
              {
                id: 'ds-q2-1',
                question: 'When is median usually more informative than mean?',
                options: [
                  'When a dataset has strong outliers or skewed values',
                  'When all numbers in the dataset are identical',
                  'When you want to ignore half the columns',
                  'Only for text categories',
                ],
                correctIndex: 0,
                explanation: 'Extreme outliers pull the mean, whereas the median stays centered.',
              },
              {
                id: 'ds-q2-2',
                question: 'Which chart best shows how a metric changes across continuous calendar dates?',
                options: ['A line chart', 'A pie chart', 'A word cloud', 'A Venn diagram'],
                correctIndex: 0,
                explanation: 'Line charts clearly encode continuity and rate of change over time.',
              },
            ]
          ),
        ],
      },
      {
        id: 'ds-stage-2',
        title: 'Stage 2: Statistical Inference & Portfolio Case Study',
        subtitle: 'Hypothesis checks, A/B thinking, and publishing a clean notebook',
        order: 2,
        topics: [
          makeTopic(
            'ds-t3',
            'Correlation vs Causation & Experiment Thinking',
            'Avoid false conclusions when analyzing observational student or product datasets.',
            50,
            'locked',
            [
              'Confounding variables in real datasets',
              'Confidence intervals vs point estimates',
              'Structuring a 1-page data story',
            ],
            'Observing that two metrics move together does not prove one caused the other. Strong data scientists actively look for hidden confounding factors before recommending action.',
            [
              'Correlation shows co-movement; controlled comparison helps test causation.',
              'Present uncertainty honestly alongside your main takeaway.',
            ],
            'Identify one possible confounding variable if a dataset shows students who buy mechanical keyboards get higher coding grades.',
            [
              {
                label: 'Khan Academy: Study Design & Experiments',
                provider: 'Khan Academy (External Sample Resource)',
                url: 'https://www.khanacademy.org/math/statistics-probability/designing-studies',
                kind: 'article',
              },
            ],
            [
              {
                id: 'ds-q3-1',
                question: 'What is a confounding variable?',
                options: [
                  'An unmeasured third factor influencing both observed variables',
                  'A syntax error in Python',
                  'A broken chart legend',
                  'A primary key in SQL',
                ],
                correctIndex: 0,
                explanation: 'Confounders create apparent links between two variables that may not directly cause each other.',
              },
              {
                id: 'ds-q3-2',
                question: 'Why include a confidence interval instead of only one average number?',
                options: [
                  'To show the plausible range and uncertainty of an estimate',
                  'To hide small sample sizes',
                  'To make the table wider',
                  'To avoid labeling axes',
                ],
                correctIndex: 0,
                explanation: 'Confidence intervals communicate precision and sample uncertainty honestly.',
              },
            ]
          ),
        ],
      },
    ],
    cybersecurity: [
      {
        id: 'sec-stage-1',
        title: 'Stage 1: Networking, Linux & Web Security Basics',
        subtitle: 'Understand how packets, TLS, and permissions work before testing defenses',
        order: 1,
        topics: [
          makeTopic(
            'sec-t1',
            'How HTTP, DNS & TLS Protect Data in Transit',
            'Trace what happens from typing a URL to establishing an encrypted HTTPS session.',
            40,
            'ready',
            [
              'DNS lookup and IP routing',
              'Why HTTPS/TLS prevents eavesdropping and tampering',
              'Cookies, SameSite, and session hygiene',
            ],
            'Defensive security starts with deeply understanding normal network behavior. Knowing how DNS resolves names and how TLS verifies server identity explains most modern web defenses.',
            [
              'HTTPS encrypts traffic AND authenticates the server via certificates.',
              'Session tokens belong in HttpOnly cookies or memory—never unprotected URLs.',
            ],
            'Inspect the security lock/certificate info on any public educational website in your browser and note the issuer and protocol.',
            [
              {
                label: 'MDN: Transport Layer Security & Web Security',
                provider: 'MDN Web Docs (External Sample Resource)',
                url: 'https://developer.mozilla.org/en-US/docs/Web/Security',
                kind: 'article',
              },
            ],
            [
              {
                id: 'sec-q1-1',
                question: 'What two main protections does HTTPS (TLS) provide?',
                options: [
                  'Encryption in transit and server identity verification',
                  'Unlimited cloud storage and faster CPU clock',
                  'Automatic password generation for every user',
                  'Eliminating the need for server validation',
                ],
                correctIndex: 0,
                explanation: 'TLS protects data confidentiality/integrity in transit and proves you are talking to the legitimate server.',
              },
              {
                id: 'sec-q1-2',
                question: 'Why should sensitive session cookies use the HttpOnly flag?',
                options: [
                  'To prevent client-side JavaScript from reading the session token during an XSS attack',
                  'To make the cookie visible in URLs',
                  'To disable HTTPS on local networks',
                  'To compress images faster',
                ],
                correctIndex: 0,
                explanation: 'HttpOnly blocks document.cookie access from scripts, reducing token theft risk.',
              },
            ]
          ),
          makeTopic(
            'sec-t2',
            'OWASP Top Risks: Injection, XSS & Access Control',
            'Learn how common web bugs happen and the clean engineering patterns that prevent them.',
            50,
            'locked',
            [
              'Parameterized queries vs string-concatenated SQL',
              'Why frameworks escape HTML by default (preventing XSS)',
              'Server-side authorization checks on every route',
            ],
            'Most high-impact vulnerabilities come from trusting unvalidated input or checking permissions only in the UI. Clean parameterized queries and server-side ownership checks eliminate whole classes of risk.',
            [
              'Hiding a button in React does NOT protect an API route—always enforce checks on the server.',
              'Never concatenate untrusted user text into SQL queries or raw HTML.',
            ],
            'Review a sample login/profile flow and list 2 checks the backend should enforce before returning user data.',
            [
              {
                label: 'OWASP Top 10 Overview',
                provider: 'OWASP (External Sample Resource)',
                url: 'https://owasp.org/www-project-top-ten/',
                kind: 'article',
              },
            ],
            [
              {
                id: 'sec-q2-1',
                question: 'What is the safest way to stop SQL injection in backend queries?',
                options: [
                  'Use parameterized queries / prepared statements',
                  'Hide the input box with CSS',
                  'Only block the word "SELECT" in the frontend',
                  'Store passwords in plain text',
                ],
                correctIndex: 0,
                explanation: 'Parameterized queries separate code structure from user-supplied values.',
              },
              {
                id: 'sec-q2-2',
                question: 'Why must access control checks run on the server even when the UI hides admin buttons?',
                options: [
                  'Anyone can call API endpoints directly with curl or browser devtools',
                  'CSS hides buttons only on mobile',
                  'Servers run faster without authentication',
                  'Browsers delete JavaScript randomly',
                ],
                correctIndex: 0,
                explanation: 'Client UI can always be bypassed; only server-side checks enforce true authorization.',
              },
            ]
          ),
        ],
      },
      {
        id: 'sec-stage-2',
        title: 'Stage 2: Linux Hardening & Ethical Security Labs',
        subtitle: 'Practice safe, legal lab analysis and responsible disclosure mindset',
        order: 2,
        topics: [
          makeTopic(
            'sec-t3',
            'Linux Permissions, Logs & Threat Modeling',
            'Apply least privilege to files, services, and system logs in controlled labs.',
            50,
            'locked',
            [
              'Principle of least privilege (chmod, users, roles)',
              'Reading auth and web server logs for anomalies',
              'Ethical boundaries: authorized labs only',
            ],
            'Good defenders think proactively with threat modeling: what are we protecting, who can reach it, and what happens if a component fails? Always practice security skills strictly in authorized sandboxes.',
            [
              'Grant services only the minimum permissions they need to function.',
              'Only test security against systems you own or have explicit written authorization to test.',
            ],
            'Write a 3-point threat checklist for a student note-taking web app (inputs, secrets, user data).',
            [
              {
                label: 'TryHackMe / Beginner Defensive Paths',
                provider: 'TryHackMe (External Sample Resource)',
                url: 'https://tryhackme.com/',
                kind: 'practice',
              },
            ],
            [
              {
                id: 'sec-q3-1',
                question: 'What does the Principle of Least Privilege mean?',
                options: [
                  'Giving each user or service only the minimum access needed for its job',
                  'Giving every user admin rights for convenience',
                  'Removing all authentication on internal servers',
                  'Sharing one password across a whole team',
                ],
                correctIndex: 0,
                explanation: 'Limiting permissions minimizes damage if an account or process is compromised.',
              },
              {
                id: 'sec-q3-2',
                question: 'Where should students practice penetration or vulnerability testing?',
                options: [
                  'Strictly on authorized sandboxes, local labs, or explicit CTF platforms',
                  'On college or public websites without permission',
                  'On any site found via search',
                  'Inside production company databases',
                ],
                correctIndex: 0,
                explanation: 'Testing without explicit authorization is illegal and harmful; use authorized labs.',
              },
            ]
          ),
        ],
      },
    ],
    cloud_devops: [
      {
        id: 'cld-stage-1',
        title: 'Stage 1: Linux, Git & Containers',
        subtitle: 'Package software consistently so it runs cleanly everywhere',
        order: 1,
        topics: [
          makeTopic(
            'cld-t1',
            'Linux CLI, Processes & Environment Configuration',
            'Navigate directories, inspect running ports, and manage environment variables cleanly.',
            40,
            'ready',
            [
              'Essential shell commands and process inspection',
              'Twelve-factor config via environment variables',
              'Health endpoints and graceful shutdowns',
            ],
            'Cloud engineering starts on the command line. Understanding processes, ports, and environment-based configuration lets you deploy apps predictably across dev and production.',
            [
              'Keep config separate from code using environment variables.',
              'Expose a lightweight health check so orchestrators know when a server is ready.',
            ],
            'List 3 environment variables a web server needs that should differ between your laptop and production.',
            [
              {
                label: 'The Missing Semester of Your CS Education (MIT)',
                provider: 'MIT OpenCourseWare (External Sample Resource)',
                url: 'https://missing.csail.mit.edu/',
                kind: 'article',
              },
            ],
            [
              {
                id: 'cld-q1-1',
                question: 'Why keep configuration like PORT or API URLs in environment variables?',
                options: [
                  'So the same codebase runs across local, staging, and production without code edits',
                  'Because JSON files cannot store strings',
                  'To hide HTML from browsers',
                  'To disable TypeScript checking',
                ],
                correctIndex: 0,
                explanation: 'Environment configuration decouples deployment settings from application source code.',
              },
              {
                id: 'cld-q1-2',
                question: 'What is the purpose of a server health-check endpoint?',
                options: [
                  'Letting load balancers verify the app process is alive and ready for traffic',
                  'Formatting student resumes',
                  'Downloading npm packages in the browser',
                  'Increasing battery life',
                ],
                correctIndex: 0,
                explanation: 'Cloud platforms probe health endpoints before routing user traffic to an instance.',
              },
            ]
          ),
          makeTopic(
            'cld-t2',
            'Docker Containers & Reproducible Builds',
            'Understand images vs containers and why "works on my machine" disappears with Docker.',
            50,
            'locked',
            [
              'Images, layers, and containers explained simply',
              'Writing a clean multi-stage Dockerfile',
              'Never baking secrets into container images',
            ],
            'Containers bundle your app runtime and dependencies into a consistent unit. Knowing how image layers cache and why secrets belong at runtime—not build time—is essential.',
            [
              'Images are immutable templates; containers are running instances.',
              'Order Dockerfile steps from least-frequently changed to most-frequently changed for fast builds.',
            ],
            'Write out the 4 steps a Node/React Dockerfile needs: base image, install dependencies, build, and start command.',
            [
              {
                label: 'Docker Docs: Get Started',
                provider: 'Docker Docs (External Sample Resource)',
                url: 'https://docs.docker.com/get-started/',
                kind: 'article',
              },
            ],
            [
              {
                id: 'cld-q2-1',
                question: 'What is the difference between a Docker image and a container?',
                options: [
                  'An image is a packaged blueprint; a container is a running instance of that image',
                  'A container is only for CSS files',
                  'An image is a PNG screenshot',
                  'There is no difference',
                ],
                correctIndex: 0,
                explanation: 'You build an image once and run one or more isolated containers from it.',
              },
              {
                id: 'cld-q2-2',
                question: 'Why should private API keys never be copied into a Dockerfile with COPY .env?',
                options: [
                  'Anyone with access to the image layers could extract those secrets',
                  'Docker deletes every file starting with a dot',
                  'Environment variables only work on Windows',
                  'It slows down DNS lookups',
                ],
                correctIndex: 0,
                explanation: 'Secrets must be injected at runtime by the hosting platform, never baked into image layers.',
              },
            ]
          ),
        ],
      },
      {
        id: 'cld-stage-2',
        title: 'Stage 2: CI/CD Pipelines & Observability',
        subtitle: 'Automate lint, build, and deployment checks on every commit',
        order: 2,
        topics: [
          makeTopic(
            'cld-t3',
            'CI/CD Automation & Cloud Reliability',
            'Set up automated lint/test workflows and understand logs, metrics, and rollbacks.',
            50,
            'locked',
            [
              'Continuous Integration checks before merge',
              'Structured logs vs guesswork debugging',
              'Rollback safety when a release misbehaves',
            ],
            'Reliable teams automate repetitive verification—type checking, linting, tests, and builds—on every pull request so broken code never surprises users.',
            [
              'Fast CI feedback loops catch broken imports and regressions early.',
              'Good logs include timestamp, route, and error context without leaking user secrets.',
            ],
            'Design a 3-step GitHub Actions pipeline for a TypeScript web app (install, typecheck/test, build).',
            [
              {
                label: 'GitHub Actions Quickstart',
                provider: 'GitHub Docs (External Sample Resource)',
                url: 'https://docs.github.com/en/actions/quickstart',
                kind: 'article',
              },
            ],
            [
              {
                id: 'cld-q3-1',
                question: 'What is the main goal of Continuous Integration (CI)?',
                options: [
                  'Automatically verifying builds and tests whenever code changes are pushed',
                  'Deploying untested code directly to production',
                  'Replacing version control entirely',
                  'Manual file copying over USB',
                ],
                correctIndex: 0,
                explanation: 'CI runs automated checks early so integration errors are caught before release.',
              },
              {
                id: 'cld-q3-2',
                question: 'What should NEVER appear in application server logs?',
                options: [
                  'Passwords, private tokens, or raw API keys',
                  'HTTP status codes',
                  'Route paths',
                  'Startup port numbers',
                ],
                correctIndex: 0,
                explanation: 'Logs are often stored and shared across teams, so credentials must never be logged.',
              },
            ]
          ),
        ],
      },
    ],
    app_dev: [
      {
        id: 'app-stage-1',
        title: 'Stage 1: Mobile UX, Components & State',
        subtitle: 'Design touch-friendly layouts and smooth navigation flows',
        order: 1,
        topics: [
          makeTopic(
            'app-t1',
            'Mobile-First Layouts, Touch Targets & Navigation',
            'Build thumb-friendly interfaces with 44px touch targets and clear screen hierarchies.',
            40,
            'ready',
            [
              'Touch target sizing and spacing',
              'Stack vs Tab navigation patterns',
              'Designing readable cards for small screens',
            ],
            'Mobile apps succeed when the most common actions sit comfortably within thumb reach and never force cramped tapping or horizontal scrolling.',
            [
              'Keep interactive tap targets at least 44×44px.',
              'Limit bottom tabs to 3–5 clear primary destinations.',
            ],
            'Pick your favorite student app and sketch its bottom navigation bar with 4 clear labels.',
            [
              {
                label: 'Material Design: Layout & Navigation Basics',
                provider: 'Material Design (External Sample Resource)',
                url: 'https://m3.material.io/',
                kind: 'article',
              },
            ],
            [
              {
                id: 'app-q1-1',
                question: 'What is the recommended minimum touch target size for comfortable mobile tapping?',
                options: ['At least 44×44 px', '12×12 px', '4×4 px', '200×200 px'],
                correctIndex: 0,
                explanation: 'Targets around 44×44 px prevent accidental mis-taps on touch screens.',
              },
              {
                id: 'app-q1-2',
                question: 'How many top-level items generally fit cleanly in a mobile bottom navigation bar?',
                options: ['3 to 5 concise destinations', '12 to 15 destinations', '1 destination only', '20 icon-only dots'],
                correctIndex: 0,
                explanation: '3–5 labeled destinations keep navigation uncluttered and easy to tap.',
              },
            ]
          ),
          makeTopic(
            'app-t2',
            'Offline-First Persistence & Lists',
            'Keep student data reliable across app restarts and flaky campus Wi-Fi.',
            45,
            'locked',
            [
              'Local storage / SQLite persistence fundamentals',
              'Optimistic UI updates with rollback',
              'Empty states and pull-to-refresh feedback',
            ],
            'Campus Wi-Fi drops often. Apps that save state locally first and validate stored schemas stay fast and never lose a student’s notes.',
            [
              'Always validate saved local data with defaults in case a schema changes.',
              'Give immediate feedback when saving or deleting an item.',
            ],
            'Describe what happens in an offline study flashcard app if stored JSON becomes corrupted.',
            [
              {
                label: 'React Native / Mobile Architecture Guides',
                provider: 'React Native Docs (External Sample Resource)',
                url: 'https://reactnative.dev/docs/getting-started',
                kind: 'article',
              },
            ],
            [
              {
                id: 'app-q2-1',
                question: 'Why version locally persisted app data (e.g. schemaVersion)?',
                options: [
                  'So newer app versions can safely migrate or reset incompatible older data',
                  'To increase phone screen resolution',
                  'To block dark mode',
                  'To force users to re-register every hour',
                ],
                correctIndex: 0,
                explanation: 'Schema versioning prevents crashes when data fields evolve across updates.',
              },
              {
                id: 'app-q2-2',
                question: 'What should a mobile screen show when a list has zero saved items?',
                options: [
                  'A clear empty state explaining what goes there and an action button',
                  'A blank white rectangle',
                  'An infinite spinning loader',
                  'A raw JSON error stack',
                ],
                correctIndex: 0,
                explanation: 'Helpful empty states guide users on their first step rather than leaving them confused.',
              },
            ]
          ),
        ],
      },
      {
        id: 'app-stage-2',
        title: 'Stage 2: APIs, Notifications & App Capstone',
        subtitle: 'Connect real services, gentle reminders, and ship a portfolio mobile app',
        order: 2,
        topics: [
          makeTopic(
            'app-t3',
            'Respectful Reminders & Real-World App Polish',
            'Design permission-aware notifications and accessible form flows.',
            50,
            'locked',
            [
              'Asking for notification permissions in context',
              'Respecting user opt-outs immediately',
              'Testing accessibility with screen readers',
            ],
            'Great apps earn trust by explaining why a reminder helps before asking for browser or OS permission—and working seamlessly even when declined.',
            [
              'Never ask for permissions blindly on first page load.',
              'Always provide full core functionality inside the app if notifications are turned off.',
            ],
            'Write a friendly 1-sentence prompt explaining to a student why enabling deadline alerts is optional.',
            [
              {
                label: 'Web Notifications API Guidelines (MDN)',
                provider: 'MDN Web Docs (External Sample Resource)',
                url: 'https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API',
                kind: 'article',
              },
            ],
            [
              {
                id: 'app-q3-1',
                question: 'When should an app request OS/browser notification permission?',
                options: [
                  'Only after the user explicitly chooses to enable reminders and understands why',
                  'Immediately within 0.1 seconds of opening the site',
                  'Every 5 seconds until they accept',
                  'In secret without telling them',
                ],
                correctIndex: 0,
                explanation: 'Contextual permission requests respect users and avoid immediate denials.',
              },
              {
                id: 'app-q3-2',
                question: 'If a user denies notification permission, what should happen?',
                options: [
                  'The app stays completely usable with in-app reminders and clear status',
                  'Lock the user out of the dashboard',
                  'Crash the settings page',
                  'Claim reminders were sent anyway',
                ],
                correctIndex: 0,
                explanation: 'Apps must degrade gracefully and never fabricate notification delivery.',
              },
            ]
          ),
        ],
      },
    ],
    iot_robotics: [
      {
        id: 'iot-stage-1',
        title: 'Stage 1: Circuits, Microcontrollers & Sensor Logic',
        subtitle: 'Bridge engineering physics with embedded C/Python code',
        order: 1,
        topics: [
          makeTopic(
            'iot-t1',
            'Digital vs Analog Signals, GPIO & PWM',
            'Understand how microcontrollers read sensors and smoothly control motors or LEDs.',
            40,
            'ready',
            [
              'Digital HIGH/LOW vs Analog ADC readings',
              'Pull-up/pull-down resistors so buttons behave reliably',
              'PWM duty cycle for LED dimming and motor speed',
            ],
            'Microcontrollers speak voltage. Digital pins read ON/OFF states, ADCs turn sensor voltages into numbers, and PWM switches rapidly to simulate variable power.',
            [
              'Floating input pins cause random erratic readings—use pull-up or pull-down resistors.',
              'PWM adjusts average power without wasting energy as heat.',
            ],
            'Calculate the average voltage of a 5V PWM signal running at a 40% duty cycle.',
            [
              {
                label: 'Arduino Official Docs: Analog & PWM Basics',
                provider: 'Arduino Docs (External Sample Resource)',
                url: 'https://docs.arduino.cc/learn/microcontrollers/analog-output/',
                kind: 'article',
              },
            ],
            [
              {
                id: 'iot-q1-1',
                question: 'What does a 50% duty cycle on a 5V PWM pin deliver on average?',
                options: ['2.5V average power', '10V average power', '0V always', '50V surge'],
                correctIndex: 0,
                explanation: 'At 50% duty cycle, the signal is HIGH half the time, averaging 2.5V.',
              },
              {
                id: 'iot-q1-2',
                question: 'Why use a pull-up or pull-down resistor on a pushbutton pin?',
                options: [
                  'To prevent the pin from floating and reading random noise when unpressed',
                  'To double the Wi-Fi range',
                  'To replace the microcontroller',
                  'To store JSON files',
                ],
                correctIndex: 0,
                explanation: 'A defined default voltage prevents floating electrical noise.',
              },
            ]
          ),
          makeTopic(
            'iot-t2',
            'Serial Protocols & Telemetry Pipelines',
            'Move sensor readings cleanly from hardware over UART/I2C/MQTT to a dashboard.',
            45,
            'locked',
            [
              'UART, I2C, and SPI: picking the right bus',
              'Sampling rates and debouncing noisy readings',
              'Sending lightweight JSON telemetry over Wi-Fi',
            ],
            'Once a sensor measures temperature or distance, embedded engineers transmit clean, debounced values over serial buses or lightweight messaging protocols like MQTT.',
            [
              'I2C uses just 2 wires (SDA/SCL) to talk to multiple sensors on one bus.',
              'Filter or average noisy readings before triggering alerts.',
            ],
            'Explain why averaging 5 distance readings prevents a robot from braking on a single noisy spike.',
            [
              {
                label: 'Random Nerd Tutorials: ESP32 & Sensor Guides',
                provider: 'Random Nerd Tutorials (External Sample Resource)',
                url: 'https://randomnerdtutorials.com/',
                kind: 'article',
              },
            ],
            [
              {
                id: 'iot-q2-1',
                question: 'How many signal wires (besides power/ground) does I2C need to connect multiple sensors?',
                options: ['2 wires (SDA and SCL)', '16 wires per sensor', '0 wires', '8 coaxial cables'],
                correctIndex: 0,
                explanation: 'I2C uses shared SDA (data) and SCL (clock) lines with unique device addresses.',
              },
              {
                id: 'iot-q2-2',
                question: 'Why smooth or debounce raw sensor readings in robotics?',
                options: [
                  'To avoid false triggers from brief electrical or physical noise',
                  'To make motors spin backwards',
                  'To erase firmware memory',
                  'To increase power consumption',
                ],
                correctIndex: 0,
                explanation: 'Simple moving averages or debounce timers keep actuator responses steady.',
              },
            ]
          ),
        ],
      },
      {
        id: 'iot-stage-2',
        title: 'Stage 2: Closed-Loop Control & Hardware Capstone',
        subtitle: 'Feedback loops, safety limits, and building an interactive prototype',
        order: 2,
        topics: [
          makeTopic(
            'iot-t3',
            'Feedback Control & Fail-Safe Design',
            'Keep robots and smart devices predictable with thresholds, hysteresis, and safe defaults.',
            55,
            'locked',
            [
              'Open-loop vs closed-loop feedback',
              'Hysteresis to stop rapid relay chatter',
              'Fail-safe defaults when a sensor disconnects',
            ],
            'Real hardware interacts with the physical world, so safety comes first. Adding hysteresis prevents a fan from flickering rapidly around 30°C, and fail-safe checks handle disconnected wires calmly.',
            [
              'Hysteresis uses separate ON and OFF thresholds (e.g., turn on at 31°C, off at 29°C).',
              'Always define a safe fallback state if sensor readings go out of bounds.',
            ],
            'Define ON and OFF hysteresis thresholds for an automatic study-lamp brightness controller.',
            [
              {
                label: 'Control Systems Intuition (External YouTube Search)',
                provider: 'YouTube (External Sample Resource)',
                url: 'https://www.youtube.com/results?search_query=closed+loop+control+system+beginner+intuition',
                kind: 'video',
              },
            ],
            [
              {
                id: 'iot-q3-1',
                question: 'Why add hysteresis to a temperature-controlled fan?',
                options: [
                  'To stop the fan from rapidly switching on and off right around the threshold',
                  'To heat up the room faster',
                  'To bypass power supplies',
                  'To disable the temperature sensor',
                ],
                correctIndex: 0,
                explanation: 'A deadband between turn-on and turn-off thresholds eliminates rapid switching.',
              },
              {
                id: 'iot-q3-2',
                question: 'What defines a closed-loop control system?',
                options: [
                  'It continuously measures the output and adjusts actions based on feedback',
                  'It runs for a fixed timer without checking any sensor',
                  'It has no power switch',
                  'It only works indoors',
                ],
                correctIndex: 0,
                explanation: 'Closed-loop systems feed measured outcomes back to refine control.',
              },
            ]
          ),
        ],
      },
    ],
  };

  const mappedPathId: CareerPathId =
    pathId === 'frontend' ||
    pathId === 'backend' ||
    pathId === 'qa_testing' ||
    pathId === 'undecided'
      ? 'full_stack'
      : pathId === 'mech_cad_design' ||
        pathId === 'mech_robotics_ev' ||
        pathId === 'mech_thermal_mfg' ||
        pathId === 'civil_structural' ||
        pathId === 'civil_bim_smartcity' ||
        pathId === 'ece_embedded_iot' ||
        pathId === 'ece_vlsi' ||
        pathId === 'eee_power_ev' ||
        pathId === 'eee_automation'
      ? 'iot_robotics'
      : pathId;

  const stages = trackSpecificTopics[mappedPathId] || trackSpecificTopics.full_stack;
  if (isAdvancedYear && stages[0]?.topics[0]) {
    // Keep structure deterministic while reflecting prior skill readiness
    stages[0].topics[0].status = 'ready';
  }
  return stages;
}

export const SAMPLE_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'opp-cse-c-workshop',
    title: 'First-Year Git, GitHub & Open Source Starter Bootcamp',
    organization: 'National Campus Developers Network (Demo)',
    category: 'workshop',
    eligibilityLevels: ['btech_1', 'btech_2', '12th_mpc'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'AI & Data Science'],
    eligibilityLabel: 'B.Tech 1st–2nd Year (CSE & allied branches)',
    location: 'Online Live Workshop',
    isRemote: true,
    skills: ['Git', 'GitHub', 'Markdown README', 'C / Java'],
    deadlineISO: '2026-12-22',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Register by Dec 22, 2026 · 3-Hour Hands-On Session',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/git-starter-bootcamp',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Sample workshop tailored for 1st-year CSE students covering repositories, branches, pull requests, and publishing C or Java assignments cleanly.',
    sampleLinkUrl: 'https://example.org/careeros-sample/git-starter-bootcamp',
    isDemoData: true,
  },
  {
    id: 'opp-firstyear-hack',
    title: 'Campus Spark Beginner Hackathon 2026',
    organization: 'Inter-University Innovation Cell (Demo)',
    category: 'hackathon',
    eligibilityLevels: ['12th_mpc', 'btech_1', 'btech_2'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'ECE', 'EEE', 'Mechanical', 'Civil'],
    eligibilityLabel: 'B.Tech 1st–2nd Year & 12th MPC Starter Track',
    location: 'Hybrid · Hyderabad & Remote',
    isRemote: true,
    skills: ['Problem Solving', 'GitHub', 'UI / CLI Prototype', 'Teamwork'],
    deadlineISO: '2027-01-10',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Register by Jan 10, 2027 · 24-Hr Beginner Track',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/campus-spark-hackathon',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Beginner-friendly student hackathon with a dedicated first-year C/Java/Web idea track and mentor office hours—counts great toward your 2–3 event goal.',
    sampleLinkUrl: 'https://example.org/careeros-sample/campus-spark-hackathon',
    isDemoData: true,
  },
  {
    id: 'opp-freshers-codeathon',
    title: 'C & Java Foundations Freshman Codeathon',
    organization: 'Collegiate Programming Forum (Demo)',
    category: 'competition',
    eligibilityLevels: ['btech_1'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'ECE'],
    eligibilityLabel: 'B.Tech 1st Year Only (Beginner Division)',
    location: 'Online Contest',
    isRemote: true,
    skills: ['C Programming', 'Java Loops & Arrays', 'Aptitude Logic'],
    deadlineISO: '2027-01-18',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Register by Jan 18, 2027 · 2-Hour Online Round',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/freshman-codeathon',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Designed specifically for first-semester and second-semester undergraduates practicing loops, arrays, strings, and logical reasoning.',
    sampleLinkUrl: 'https://example.org/careeros-sample/freshman-codeathon',
    isDemoData: true,
  },
  {
    id: 'opp-merit-scholar',
    title: 'Future Builders Engineering Merit Scholarship',
    organization: 'OpenSTEM Foundation (Demo)',
    category: 'scholarship',
    eligibilityLevels: ['12th_mpc', 'btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'ECE', 'EEE', 'Mechanical', 'Civil'],
    eligibilityLabel: '12th MPC & B.Tech 1st–4th Year (All Branches)',
    location: 'India · Online Application',
    isRemote: true,
    skills: ['Academic Record', 'Personal Statement', 'STEM Interest'],
    deadlineISO: '2027-01-25',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Deadline Jan 25, 2027',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/future-builders-scholarship',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Sample scholarship listing demonstrating deadline tracking, timezone display, and eligibility filtering across engineering branches.',
    sampleLinkUrl: 'https://example.org/careeros-sample/future-builders-scholarship',
    isDemoData: true,
  },
  {
    id: 'opp-mpc-ignite',
    title: 'Young Innovators STEM & Coding Exploration Weekend',
    organization: 'National Student Tech Initiative (Demo)',
    category: 'workshop',
    eligibilityLevels: ['12th_mpc', 'btech_1'],
    relevantBranches: ['CSE', 'CSM', 'ECE', 'EEE'],
    eligibilityLabel: '12th MPC & B.Tech 1st Year',
    location: 'Online Live Session',
    isRemote: true,
    skills: ['Problem Solving', 'Responsible AI', 'Tech Exploration'],
    deadlineISO: '2026-12-20',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Apply by Dec 20, 2026 · Weekend Workshop',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/young-innovators-weekend',
    lastVerifiedISO: '2026-11-28',
    summary:
      'A gentle, zero-prerequisite weekend showcase introducing 12th MPC and first-year students to how software, AI, and hardware teams collaborate.',
    sampleLinkUrl: 'https://example.org/careeros-sample/young-innovators-weekend',
    isDemoData: true,
  },
  {
    id: 'opp-btech-swe-intern',
    title: 'Summer Software Engineering Product Intern',
    organization: 'CloudWeave Labs (Demo)',
    category: 'internship',
    eligibilityLevels: ['btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'IT'],
    eligibilityLabel: 'B.Tech 2nd–4th Year',
    location: 'Bengaluru · Hybrid',
    isRemote: false,
    skills: ['TypeScript', 'React', 'REST APIs', 'Git'],
    deadlineISO: '2026-12-18',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Apply by Dec 18, 2026 · May–Jul 2027 Cohort',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/cloudweave-swe-intern',
    lastVerifiedISO: '2026-11-28',
    summary:
      '8-week summer product engineering internship focused on building accessible dashboards and backend API integrations.',
    sampleLinkUrl: 'https://example.org/careeros-sample/cloudweave-swe-intern',
    isDemoData: true,
  },
  {
    id: 'opp-btech-ai-intern',
    title: 'Applied AI & Data Research Student Fellowship',
    organization: 'Navis Data Collective (Demo)',
    category: 'internship',
    eligibilityLevels: ['btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['CSE', 'CSM', 'AI & Data Science', 'ECE'],
    eligibilityLabel: 'B.Tech 2nd–4th Year',
    location: 'Remote',
    isRemote: true,
    skills: ['Python', 'NumPy', 'SQL', 'Model Evaluation'],
    deadlineISO: '2027-01-05',
    deadlineTimezone: 'UTC',
    dateRangeLabel: 'Apply by Jan 5, 2027 · 10 Weeks Remote',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/navis-ai-fellowship',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Guided applied ML fellowship analyzing real public datasets and building structured evaluation benchmarks.',
    sampleLinkUrl: 'https://example.org/careeros-sample/navis-ai-fellowship',
    isDemoData: true,
  },
  {
    id: 'opp-iot-challenge',
    title: 'Smart Campus IoT & Sustainability Design Challenge',
    organization: 'Embedded Makers Guild (Demo)',
    category: 'competition',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['ECE', 'EEE', 'Mechanical', 'Civil', 'CSE'],
    eligibilityLabel: 'B.Tech 1st–4th Year (ECE, EEE, Mech, Civil, CSE)',
    location: 'Chennai & Remote',
    isRemote: true,
    skills: ['Sensors', 'ESP32 / Arduino', 'Control Logic'],
    deadlineISO: '2027-02-02',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Submissions close Feb 2, 2027',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/smart-campus-iot',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Design a low-power energy or water-monitoring prototype with sensor simulation or physical hardware.',
    sampleLinkUrl: 'https://example.org/careeros-sample/smart-campus-iot',
    isDemoData: true,
  },
  {
    id: 'opp-cyber-program',
    title: 'Blue Team Essentials Student Cohort',
    organization: 'CivicCyber Academy (Demo)',
    category: 'program',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3'],
    relevantBranches: ['CSE', 'CSM', 'IT', 'ECE'],
    eligibilityLabel: 'B.Tech 1st–3rd Year',
    location: 'Remote',
    isRemote: true,
    skills: ['Networking', 'Linux', 'OWASP Basics'],
    deadlineISO: '2027-01-18',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Apply by Jan 18, 2027 · 6-Week Cohort',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/blue-team-cohort',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Guided defensive security cohort covering HTTP inspection, threat modeling, and safe sandbox hardening.',
    sampleLinkUrl: 'https://example.org/careeros-sample/blue-team-cohort',
    isDemoData: true,
  },
  {
    id: 'opp-mech-cad-challenge',
    title: 'National Student CAD & SolidWorks Product Design Challenge',
    organization: 'Indian Society of Mechanical Makers (Demo)',
    category: 'competition',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Mechanical', 'Civil'],
    eligibilityLabel: 'B.Tech 1st–4th Year (Mechanical & Civil)',
    location: 'Pune & Online Submission',
    isRemote: true,
    skills: ['3D CAD Modeling', 'Fusion 360 / SolidWorks', 'Engineering Drawing'],
    deadlineISO: '2027-01-28',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Submit CAD Assembly by Jan 28, 2027',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/mech-cad-design-challenge',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Beginner and advanced tracks for modeling everyday mechanical assemblies, tolerances, and 3D-printable prototypes.',
    sampleLinkUrl: 'https://example.org/careeros-sample/mech-cad-design-challenge',
    isDemoData: true,
  },
  {
    id: 'opp-mech-baja-ev',
    title: 'BAJA / Formula EV Drivetrain & Chassis Starter Workshop',
    organization: 'Collegiate Mobility Forum (Demo)',
    category: 'workshop',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3'],
    relevantBranches: ['Mechanical', 'EEE', 'ECE'],
    eligibilityLabel: 'B.Tech 1st–3rd Year (Mechanical, EEE, ECE)',
    location: 'Coimbatore & Live Stream',
    isRemote: true,
    skills: ['Vehicle Dynamics', 'CAD Chassis', 'EV Battery & Motor Sizing'],
    deadlineISO: '2027-01-14',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Register by Jan 14, 2027 · Weekend Bootcamp',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/baja-ev-workshop',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Introduces first- and second-year mechanical & electrical students to chassis safety rules, gear ratios, and EV powertrain basics.',
    sampleLinkUrl: 'https://example.org/careeros-sample/baja-ev-workshop',
    isDemoData: true,
  },
  {
    id: 'opp-mech-mfg-intern',
    title: 'Core Mechanical Product Design & Manufacturing Summer Trainee',
    organization: 'Apex Precision Components (Demo)',
    category: 'internship',
    eligibilityLevels: ['btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Mechanical'],
    eligibilityLabel: 'B.Tech 2nd–4th Year (Mechanical)',
    location: 'Chennai / Pune · On-Site',
    isRemote: false,
    skills: ['SolidWorks', 'GD&T', 'CNC Process Basics', 'Material Testing'],
    deadlineISO: '2027-02-10',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Apply by Feb 10, 2027 · 8-Week Plant Trainee',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/apex-mech-trainee',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Hands-on core mechanical trainee program shadowing CAD drafting, fixture design, and manufacturing quality checks.',
    sampleLinkUrl: 'https://example.org/careeros-sample/apex-mech-trainee',
    isDemoData: true,
  },
  {
    id: 'opp-civil-bim-workshop',
    title: 'AutoCAD, BIM & Sustainable Infrastructure Bootcamp',
    organization: 'Young Civil Builders Collective (Demo)',
    category: 'workshop',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Civil'],
    eligibilityLabel: 'B.Tech 1st–4th Year (Civil Engineering)',
    location: 'Online Live Workshop',
    isRemote: true,
    skills: ['AutoCAD 2D', 'Revit BIM', 'Quantity Estimation'],
    deadlineISO: '2027-01-22',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Register by Jan 22, 2027 · 4-Hour Guided Lab',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/civil-bim-bootcamp',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Practical beginner lab walking Civil students through clean 2D drafting standards, BIM 3D clash detection, and green building estimation.',
    sampleLinkUrl: 'https://example.org/careeros-sample/civil-bim-bootcamp',
    isDemoData: true,
  },
  {
    id: 'opp-civil-bridge-comp',
    title: 'National Structural Truss & Bridge Modeling Competition',
    organization: 'Campus Infrastructure League (Demo)',
    category: 'competition',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['Civil', 'Mechanical'],
    eligibilityLabel: 'B.Tech 1st–4th Year (Civil & Mechanical)',
    location: 'Bengaluru & Hybrid Simulation Track',
    isRemote: true,
    skills: ['Statics & Trusses', 'Load Analysis', 'Structural Sketching'],
    deadlineISO: '2027-02-08',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Team Registration by Feb 8, 2027',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/bridge-truss-league',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Student competition testing load-to-weight truss optimization using accessible structural modeling and physical/balsa prototypes.',
    sampleLinkUrl: 'https://example.org/careeros-sample/bridge-truss-league',
    isDemoData: true,
  },
  {
    id: 'opp-ece-vlsi-bootcamp',
    title: 'Digital Logic, Verilog & Embedded Hardware Starter Lab',
    organization: 'Silicon Campus Initiative (Demo)',
    category: 'workshop',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3'],
    relevantBranches: ['ECE', 'EEE', 'CSM'],
    eligibilityLabel: 'B.Tech 1st–3rd Year (ECE, EEE, CSM)',
    location: 'Online Live Lab',
    isRemote: true,
    skills: ['Digital Logic', 'Verilog Basics', 'Embedded C'],
    deadlineISO: '2027-01-19',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Apply by Jan 19, 2027 · Beginner Hardware Track',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/silicon-starter-lab',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Introduces electronics students to browser-based Verilog RTL simulation and microcontroller C interfacing.',
    sampleLinkUrl: 'https://example.org/careeros-sample/silicon-starter-lab',
    isDemoData: true,
  },
  {
    id: 'opp-eee-ev-smartgrid',
    title: 'Renewable Microgrid & EV Power Electronics Hackathon',
    organization: 'CleanGrid Student Alliance (Demo)',
    category: 'hackathon',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3', 'btech_4'],
    relevantBranches: ['EEE', 'ECE', 'Mechanical'],
    eligibilityLabel: 'B.Tech 1st–4th Year (EEE, ECE, Mechanical)',
    location: 'Hybrid · Hyderabad & Remote',
    isRemote: true,
    skills: ['Circuit Simulation', 'Solar / EV Sizing', 'Control Logic'],
    deadlineISO: '2027-02-04',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Register by Feb 4, 2027 · 24-Hr Design Sprint',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/cleangrid-ev-hack',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Build a campus solar microgrid model, EV charger safety simulation, or automated load-balancing concept.',
    sampleLinkUrl: 'https://example.org/careeros-sample/cleangrid-ev-hack',
    isDemoData: true,
  },
  {
    id: 'opp-csm-ml-jam',
    title: 'First-Year Python, Math Intuition & Applied AI Jam',
    organization: 'AI Undergraduate Guild (Demo)',
    category: 'hackathon',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3'],
    relevantBranches: ['CSM', 'AI & Data Science', 'CSE', 'IT'],
    eligibilityLabel: 'B.Tech 1st–3rd Year (CSM, AI & DS, CSE, IT)',
    location: 'Online Live Hackathon',
    isRemote: true,
    skills: ['Python', 'Data Visualization', 'Responsible AI Prompting'],
    deadlineISO: '2027-01-29',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Register by Jan 29, 2027 · Beginner Friendly',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/applied-ai-jam',
    lastVerifiedISO: '2026-11-28',
    summary:
      'Student AI sprint emphasizing honest model evaluation, clean data storytelling, and responsible prompt verification.',
    sampleLinkUrl: 'https://example.org/careeros-sample/applied-ai-jam',
    isDemoData: true,
  },
  {
    id: 'opp-expired-example',
    title: 'Autumn Code Sprint 2026 (Expired Demo Example)',
    organization: 'Campus Tech Society (Demo)',
    category: 'competition',
    eligibilityLevels: ['btech_1', 'btech_2', 'btech_3'],
    relevantBranches: ['CSE', 'CSM', 'IT'],
    eligibilityLabel: 'B.Tech 1st–3rd Year',
    location: 'Remote',
    isRemote: true,
    skills: ['Algorithms', 'C', 'Python'],
    deadlineISO: '2026-10-15',
    deadlineTimezone: 'IST (UTC+5:30)',
    dateRangeLabel: 'Closed Oct 15, 2026',
    sourceLabel: 'Demo Sample Catalog (No live API connected)',
    officialLinkUrl: 'https://example.org/careeros-demo/autumn-sprint',
    lastVerifiedISO: '2026-10-01',
    summary:
      'Past sample event included to demonstrate how CareerOS automatically hides expired deadlines by default.',
    sampleLinkUrl: 'https://example.org/careeros-sample/autumn-sprint',
    isDemoData: true,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_topic',
    title: 'First Milestone Complete',
    description: 'Completed your very first roadmap learning topic.',
    criteriaText: 'Complete 1 topic after finishing its study activity',
    badgeLabel: 'Milestone',
  },
  {
    id: 'quiz_starter',
    title: 'Knowledge Checker',
    description: 'Submitted your first topic quiz with verified scoring.',
    criteriaText: 'Submit 1 topic quiz',
    badgeLabel: 'Quiz',
  },
  {
    id: 'high_scorer',
    title: 'Sharp Recall',
    description: 'Scored 80% or higher on a topic quiz.',
    criteriaText: 'Achieve ≥ 80% on any topic quiz',
    badgeLabel: 'Mastery',
  },
  {
    id: 'stage_finisher',
    title: 'Stage Finisher',
    description: 'Completed every topic inside a full roadmap stage.',
    criteriaText: 'Complete all topics in any roadmap stage',
    badgeLabel: 'Stage',
  },
  {
    id: 'planner_pro',
    title: 'Opportunity Tracker',
    description: 'Bookmarked a sample opportunity to keep track of its deadline.',
    criteriaText: 'Save at least 1 opportunity',
    badgeLabel: 'Planning',
  },
  {
    id: 'steady_learner',
    title: 'Steady Rhythm',
    description: 'Logged learning activity across 3 distinct calendar days.',
    criteriaText: 'Learn on 3 different local calendar dates',
    badgeLabel: 'Habit',
  },
  {
    id: 'mentor_explorer',
    title: 'Curious Questioner',
    description: 'Started a mentoring conversation with CareerOS.',
    criteriaText: 'Send a message to CareerOS Mentor',
    badgeLabel: 'Mentor',
  },
];
