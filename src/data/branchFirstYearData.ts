import type {
  BTechBranch,
  ShortTermGoal,
  StudentProfile,
} from '../types';
import { getExplorerProfileById } from '../data/careerExplorerData';
import {
  createCseFirstYearRequiredGoals,
  CSE_TASK_BLUEPRINTS,
  type TaskBlueprint,
} from './cseFirstYearData';

export interface AcademicYearPhase {
  id: string;
  phaseLabel: string;
  windowLabel: string;
  focusAreas: string[];
  outcomeSummary: string;
}

const COMMON_TECH_EVENT_TASK: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'tech-events-prep') || CSE_TASK_BLUEPRINTS[0];
const COMMON_AI_LITERACY_TASK: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'ai-tools-responsible') || CSE_TASK_BLUEPRINTS[0];
const COMMON_APTITUDE_1: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'aptitude-quant-logic') || CSE_TASK_BLUEPRINTS[0];
const COMMON_APTITUDE_2: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'aptitude-verbal-prob') || CSE_TASK_BLUEPRINTS[0];
const COMMON_GIT_1: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'git-basics') || CSE_TASK_BLUEPRINTS[0];
const COMMON_GIT_2: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'git-branches') || CSE_TASK_BLUEPRINTS[0];
const COMMON_C_1: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'c-vars-loops') || CSE_TASK_BLUEPRINTS[0];
const COMMON_C_2: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'c-arrays-strings') || CSE_TASK_BLUEPRINTS[0];
const COMMON_C_3: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'c-pointers-project') || CSE_TASK_BLUEPRINTS[0];
const COMMON_JAVA_1: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'java-oop-intro') || CSE_TASK_BLUEPRINTS[0];
const COMMON_JAVA_2: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'java-collections-project') || CSE_TASK_BLUEPRINTS[0];
const COMMON_REVIEW: TaskBlueprint =
  CSE_TASK_BLUEPRINTS.find((b) => b.key === 'review-catchup') || CSE_TASK_BLUEPRINTS[0];

// ============================================================================
// MECHANICAL ENGINEERING 1ST-YEAR GOALS & TASK BLUEPRINTS
// ============================================================================
function createMechanicalGoals(academicYearEndISO: string): ShortTermGoal[] {
  return [
    {
      id: 'goal-mech-cad',
      title: 'Engineering Graphics & 2D/3D CAD Modeling',
      description:
        'Master orthographic/isometric projections and build clean 2D/3D parts in Fusion 360, Onshape, or AutoCAD with proper dimensions and tolerances.',
      whyItMatters:
        'Engineering drawing is the universal visual language of Mechanical engineers—every bracket, gear, and assembly starts from clear multi-view geometry.',
      category: 'cad_drafting',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Convert simple 3D isometric blocks into first-angle orthographic views cleanly',
        'Model 3 parametric parts (bracket, shaft, spur gear) with constrained sketches',
        'Export dimensioned engineering drawings ready for workshop or 3D printing',
      ],
    },
    {
      id: 'goal-mech-mechanics',
      title: 'Engineering Mechanics & Materials Foundations',
      description:
        'Build solid intuition for free-body diagrams (FBDs), static equilibrium, friction, stress-strain curves, and ferrous/non-ferrous engineering materials.',
      whyItMatters:
        'Statics, dynamics, and materials science power every 2nd-year core course—Strength of Materials, Kinematics, Machine Design, and Thermodynamics.',
      category: 'mechanics_materials',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Draw accurate free-body diagrams and solve 2D equilibrium force equations',
        'Explain elastic vs plastic deformation, yield strength, and factor of safety',
        'Compare mild steel, aluminum alloys, and carbon-fiber composites for real parts',
      ],
    },
    {
      id: 'goal-mech-workshop',
      title: 'Workshop Practice & Hands-On Prototyping',
      description:
        'Connect workshop fundamentals (measurement tools, tolerances, joining, 3D printing) with a small functional prototype like a hydraulic arm or wind-tunnel airfoil.',
      whyItMatters:
        'Real-world mechanical engineers bridge design and manufacturing—knowing how parts are cut, printed, and assembled avoids unmanufacturable CAD.',
      category: 'workshop_prototyping',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 120,
      measurableMilestones: [
        'Read Vernier caliper & micrometer measurements accurately with zero error checks',
        'Build 1 hands-on prototype (hydraulic robotic arm, airfoil test, or 3D-printed gear)',
        'Document bill of materials, dimensions, and test observations cleanly',
      ],
    },
    {
      id: 'goal-mech-coding',
      title: 'C / Python Engineering Problem-Solving',
      description:
        'Use C and beginner Python scripting to solve engineering calculations (unit conversions, beam reactions, thermal efficiency) and build automation confidence.',
      whyItMatters:
        'Modern mechanical roles pair physics with scripting for FEA/CFD automation, sensor data logging, and mechatronics.',
      category: 'c_prog',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 90,
      measurableMilestones: [
        'Write C/Python loops and functions for engineering unit & stress calculators',
        'Plot or tabulate simple test measurements cleanly',
      ],
    },
    {
      id: 'goal-mech-events',
      title: 'Participate in 2–3 Design & Tech Events',
      description:
        'Take part in at least 2 technical events (aiming for 3) across CAD design challenges, SAE/BAJA workshops, robotics clubs, or engineering makeathons.',
      whyItMatters:
        'Joining SAE/robotics workshops and designathons early helps you learn hands-on fabrication and team problem-solving.',
      category: 'tech_events',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      targetCount: 3,
      completedCount: 0,
      measurableMilestones: [
        'Attend Event #1 (CAD workshop or campus SAE/robotics orientation)',
        'Participate in Event #2 (CAD designathon or hands-on build competition)',
        'Target Event #3 to present a prototype or design portfolio',
      ],
    },
    {
      id: 'goal-mech-ai-apt',
      title: 'Engineering Math, Aptitude & Responsible AI Tools',
      description:
        'Strengthen spatial/quantitative reasoning and learn responsible AI usage for checking calculations, summarizing datasheets, and avoiding hallucinated formulas.',
      whyItMatters:
        'Consistent math/aptitude fluency supports GATE/placements while critical AI verification prevents dangerous engineering unit errors.',
      category: 'ai_tools',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Practice engineering ratios, vectors, and spatial visualization puzzles',
        'Verify every AI-assisted formula with SI units and free-body sanity checks',
      ],
    },
  ];
}

const MECHANICAL_TASK_BLUEPRINTS: TaskBlueprint[] = [
  {
    key: 'mech-ortho-cad',
    title: 'Engineering Graphics: Orthographic & Isometric Projections',
    topic: '2D Projections to 3D Mental Visualization',
    domainCategory: 'cad_drafting',
    goalId: 'goal-mech-cad',
    goalLabel: 'CAD & Engineering Graphics',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Pick a simple L-bracket or stepped block and sketch its Front, Top, and Side orthographic views using First-Angle Projection conventions.',
    instructionsExploring:
      'Create a fully constrained 2D sketch and extrude a slotted L-bracket in Fusion 360 or Onshape, then generate a 3-view orthographic drawing sheet with centerlines.',
    learningOutcome:
      'Translate 3D physical shapes accurately into unambiguous 2D engineering views.',
    completionCriterion: 'Sketch or model the 3 orthographic views and pass the CAD check.',
    quiz: [
      {
        id: 'mcad1-q1',
        question: 'In standard First-Angle Projection, where is the Top View placed relative to the Front View?',
        options: [
          'Directly below the Front View',
          'Directly above the Front View',
          'To the far right of the Side View',
          'At a 45-degree diagonal angle',
        ],
        correctIndex: 0,
        explanation: 'In First-Angle Projection (widely used in Indian/ISO engineering drawing), the object sits between observer and plane, placing the Top View below the Front View.',
      },
      {
        id: 'mcad1-q2',
        question: 'Why are geometric constraints (tangent, concentric, equal) preferred over leaving CAD sketches unconstrained?',
        options: [
          'Constrained sketches update predictably without distorting when a key dimension changes',
          'Unconstrained sketches cannot be saved to disk',
          'Constraints automatically double material strength',
          'CAD tools charge extra for unconstrained lines',
        ],
        correctIndex: 0,
        explanation: 'Parametric constraints capture design intent so later dimension edits preserve symmetry and alignment.',
      },
      {
        id: 'mcad1-q3',
        question: 'What do dashed (hidden) lines represent in an orthographic engineering drawing?',
        options: [
          'Internal holes or edges hidden behind visible solid faces',
          'Decorative border lines only',
          'Areas to be painted red',
          'Centerlines of bolts only',
        ],
        correctIndex: 0,
        explanation: 'Hidden lines reveal features behind the front surface such as blind holes, slots, or internal steps.',
      },
    ],
  },
  {
    key: 'mech-3d-gear-cad',
    title: '3D Parametric CAD: Shaft, Fillet & Spur Gear Exercise',
    topic: 'Parametric Features & Stress-Relief Fillets',
    domainCategory: 'cad_drafting',
    goalId: 'goal-mech-cad',
    goalLabel: 'CAD & Engineering Graphics',
    taskType: 'project',
    baseMinutes: 45,
    instructionsBeginner:
      'Model a stepped cylindrical shaft or simple phone stand in Tinkercad/Fusion 360 and add fillets at sharp inside corners.',
    instructionsExploring:
      'Model a 20-tooth parametric spur gear or flanged coupling using circular pattern features and prepare an `.stl` file for 3D printing.',
    learningOutcome:
      'Apply revolve, extrude, circular pattern, and fillet operations cleanly.',
    completionCriterion: 'Complete your 3D part exercise and pass the parametric CAD quiz.',
    quiz: [
      {
        id: 'mcad2-q1',
        question: 'Why do mechanical designers add rounded fillets at sharp internal corners on loaded brackets or shafts?',
        options: [
          'To reduce stress concentration and lower the risk of fatigue cracks',
          'Only to increase total part weight',
          'Because CNC machines cannot cut straight lines',
          'To hide material defects',
        ],
        correctIndex: 0,
        explanation: 'Sharp internal corners concentrate stress dramatically; fillets distribute loads smoothly.',
      },
      {
        id: 'mcad2-q2',
        question: 'Which CAD feature creates a symmetrical cylindrical shaft most cleanly from a half cross-section?',
        options: ['Revolve', 'Loft across 10 squares', 'Mirror text', 'Freehand sculpt'],
        correctIndex: 0,
        explanation: 'Revolving a 2D half-profile around an axis builds stepped shafts, pulleys, and flanges cleanly.',
      },
      {
        id: 'mcad2-q3',
        question: 'Before exporting an `.stl` mesh for 3D printing, what should you double-check?',
        options: [
          'Scale/units (mm vs inches) and wall thickness/clearance for mating parts',
          'Only the desktop background color',
          'Whether the file name has spaces only',
          'Deleting all mounting holes',
        ],
        correctIndex: 0,
        explanation: 'Unit mismatches (inches vs mm) and tight zero-clearance holes are the most common beginner 3D-print failures.',
      },
    ],
  },
  {
    key: 'mech-fbd-equilibrium',
    title: 'Engineering Mechanics: Free-Body Diagrams & Static Equilibrium',
    topic: 'Forces, Moments & Support Reactions',
    domainCategory: 'mechanics_materials',
    goalId: 'goal-mech-mechanics',
    goalLabel: 'Mechanics & Materials',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Draw a Free-Body Diagram (FBD) for a simply supported beam carrying one center load, and compute both vertical support reactions using ΣFy = 0 and ΣM = 0.',
    instructionsExploring:
      'Draw FBDs for a ladder leaning against a rough wall and an inclined ramp block, resolving normal, friction, and gravity components cleanly.',
    learningOutcome:
      'Isolate rigid bodies and balance forces and moments without missing reaction forces.',
    completionCriterion: 'Solve the equilibrium FBD exercise and pass the mechanics check.',
    quiz: [
      {
        id: 'mmech1-q1',
        question: 'What are the three equilibrium equations for a 2D rigid body in a plane?',
        options: [
          'ΣFx = 0, ΣFy = 0, and ΣMz = 0',
          'F = m/a only',
          'ΣFx = 100 and ΣFy = 100',
          'Only ΣMz = 0 is needed for all cases',
        ],
        correctIndex: 0,
        explanation: 'For static equilibrium in 2D, net horizontal force, net vertical force, and net turning moment must all equal zero.',
      },
      {
        id: 'mmech1-q2',
        question: 'How many unknown reaction force components does a 2D pin (hinge) support exert on a beam?',
        options: [
          'Two perpendicular force components (Rx and Ry), no resisting moment',
          'Zero forces',
          'Three forces plus torque',
          'Only vertical force',
        ],
        correctIndex: 0,
        explanation: 'A pin prevents translation in x and y (2 reactions) while allowing free rotation.',
      },
      {
        id: 'mmech1-q3',
        question: 'Why must every Free-Body Diagram clearly show coordinate axes and isolated support reactions?',
        options: [
          'Missing a reaction or flipping a sign leads directly to wrong equilibrium equations',
          'It is only decorative for exam neatness',
          'Supports never carry any load',
          'Friction always points in the direction of motion',
        ],
        correctIndex: 0,
        explanation: 'A complete FBD ensures every force and moment arm is accounted for with consistent signs.',
      },
    ],
  },
  {
    key: 'mech-stress-materials',
    title: 'Materials & Strength: Stress-Strain Curve & Material Selection',
    topic: 'Yield Strength, Ductility & Factor of Safety',
    domainCategory: 'mechanics_materials',
    goalId: 'goal-mech-mechanics',
    goalLabel: 'Mechanics & Materials',
    taskType: 'practice',
    baseMinutes: 40,
    instructionsBeginner:
      'Sketch the stress-strain curve of mild steel, label Elastic Region, Yield Point, and Ultimate Tensile Strength, and calculate tensile stress σ = F/A for a 10 mm rod.',
    instructionsExploring:
      'Compare mild steel, 6061 aluminum, and ABS plastic for a student rover arm considering strength-to-weight ratio and Factor of Safety (FoS).',
    learningOutcome:
      'Distinguish stiffness (Young’s modulus) from strength and brittle vs ductile failure.',
    completionCriterion: 'Label the stress-strain zones and pass the materials quiz.',
    quiz: [
      {
        id: 'mmat1-q1',
        question: 'If a structural bracket experiences stress below its material’s elastic limit and the load is removed, what happens?',
        options: [
          'It returns to its original shape without permanent deformation',
          'It immediately fractures in two pieces',
          'It permanently stretches twice as long',
          'Its density doubles',
        ],
        correctIndex: 0,
        explanation: 'Elastic deformation is reversible; permanent set begins past the yield point.',
      },
      {
        id: 'mmat1-q2',
        question: 'What does Factor of Safety (FoS = Yield Strength / Working Stress) tell a designer?',
        options: [
          'How much safety margin exists above expected operating loads for uncertainty and fatigue',
          'The manufacturing cost in rupees',
          'The paint thickness on steel',
          'The exact date a part will wear out',
        ],
        correctIndex: 0,
        explanation: 'FoS > 1 ensures operating stresses stay safely below failure limits despite load variations.',
      },
      {
        id: 'mmat1-q3',
        question: 'Why is ductile steel often safer than a brittle material of similar peak strength for frames?',
        options: [
          'Ductile materials bend noticeably and absorb energy before fracturing, giving warning signs',
          'Brittle materials are always heavier',
          'Ductile materials have zero stiffness',
          'Steel cannot rust',
        ],
        correctIndex: 0,
        explanation: 'Ductility provides visible yielding and energy absorption rather than sudden catastrophic snap.',
      },
    ],
  },
  {
    key: 'mech-workshop-proto',
    title: 'Workshop & Prototyping: Vernier Calipers, Fits & Hydraulic Arm',
    topic: 'Precision Measurement & Beginner Mechanical Prototype',
    domainCategory: 'workshop_prototyping',
    goalId: 'goal-mech-workshop',
    goalLabel: 'Workshop & Prototyping',
    taskType: 'project',
    baseMinutes: 45,
    instructionsBeginner:
      'Practice reading a Vernier caliper scale (Main Scale + Vernier Division × Least Count 0.02 mm) and plan a low-cost hydraulic syringe robotic arm using cardboard/wood linkages.',
    instructionsExploring:
      'Design a 2-axis hydraulic arm or mini wind-tunnel airfoil test rig, listing clearances (e.g., +0.3 mm pin fit), bill of materials, and test metrics.',
    learningOutcome:
      'Connect measurement precision and Pascal’s law to real physical mechanism prototyping.',
    completionCriterion: 'Complete the measurement + prototype plan and pass the workshop quiz.',
    quiz: [
      {
        id: 'mws1-q1',
        question: 'If a Vernier caliper has Main Scale reading = 24 mm, 15th Vernier division aligned, and Least Count = 0.02 mm (zero error = 0), what is the reading?',
        options: ['24.30 mm', '24.15 mm', '25.50 mm', '24.02 mm'],
        correctIndex: 0,
        explanation: 'Total = 24 mm + (15 × 0.02 mm) = 24.30 mm.',
      },
      {
        id: 'mws1-q2',
        question: 'In a syringe-based hydraulic robotic arm, which physical principle transmits force smoothly through water in tubing?',
        options: [
          'Pascal’s Law (pressure applied to an enclosed incompressible fluid transmits equally)',
          'Ohmic heating',
          'Electromagnetic induction',
          'Radioactive decay',
        ],
        correctIndex: 0,
        explanation: 'Pascal’s Law governs hydraulic cylinders, where different piston areas also multiply force or stroke.',
      },
      {
        id: 'mws1-q3',
        question: 'Why must a 10.00 mm pin be paired with a slightly larger hole (e.g., 10.2 mm) for a freely rotating pivot?',
        options: [
          'To provide clearance fit so the joint rotates smoothly without seizing',
          'To weld the pin permanently',
          'Because 10.00 mm pins expand by 50% at room temperature',
          'So glue cannot touch the joint',
        ],
        correctIndex: 0,
        explanation: 'Clearance fits allow smooth motion and account for manufacturing tolerances.',
      },
    ],
  },
  {
    key: 'mech-c-eng-calc',
    title: 'Engineering Computing: C / Python Unit & Beam Formula Calculator',
    topic: 'Loops, Functions & Engineering Sanity Checks',
    domainCategory: 'c_prog',
    goalId: 'goal-mech-coding',
    goalLabel: 'Engineering Computing',
    taskType: 'practice',
    baseMinutes: 40,
    instructionsBeginner:
      'Write a simple C or Python program that takes Force (N) and Cross-Section Area (mm²), computes Stress in MPa, and warns if stress exceeds a target limit.',
    instructionsExploring:
      'Write a modular C/Python utility tabulating Factor of Safety across 5 candidate diameters (6 mm to 14 mm) for a tensile rod.',
    learningOutcome:
      'Use programming as an everyday mechanical calculation and verification tool.',
    completionCriterion: 'Verify SI unit conversion (`N / mm² = MPa`) and pass the computing quiz.',
    quiz: [
      {
        id: 'mcode1-q1',
        question: 'How many Pascals (N/m²) equal 1 N/mm² (1 Megapascal)?',
        options: [
          '1,000,000 Pa (1 MPa)',
          '100 Pa',
          '1,000 Pa',
          '0.001 Pa',
        ],
        correctIndex: 0,
        explanation: 'Since 1 m² = 10⁶ mm², 1 N/mm² = 10⁶ N/m² = 1 MPa—super handy in stress calculations.',
      },
      {
        id: 'mcode1-q2',
        question: 'In a C program calculating `area = 3.14159 * (d/2) * (d/2);`, what bug happens if `int d = 5;`?',
        options: [
          'Integer division `d/2` evaluates to `2` instead of `2.5` unless you write `d / 2.0` or use `double`',
          'C refuses to multiply decimals',
          '`3.14159` turns into zero',
          'The compiler doubles `d` automatically',
        ],
        correctIndex: 0,
        explanation: 'Always watch integer truncation in engineering formulas (`d / 2.0`).',
      },
      {
        id: 'mcode1-q3',
        question: 'Why are automated scripts valuable when sizing bolts, shafts, or gears?',
        options: [
          'You can sweep multiple diameters/materials cleanly and compare Factor of Safety without repetitive calculator errors',
          'Scripts eliminate the need to know physics formulas',
          'Scripts replace CAD drawings completely',
          'Computers never need units',
        ],
        correctIndex: 0,
        explanation: 'Code automates parametric sweeps while the engineer verifies physics assumptions and units.',
      },
    ],
  },
];

// ============================================================================
// CIVIL ENGINEERING 1ST-YEAR GOALS & TASK BLUEPRINTS
// ============================================================================
function createCivilGoals(academicYearEndISO: string): ShortTermGoal[] {
  return [
    {
      id: 'goal-civil-cad',
      title: 'Engineering Drawing & AutoCAD Civil Drafting',
      description:
        'Build fluency in engineering projections, scale reading, AutoCAD layers, and drafting clean 2D room/site floor plans.',
      whyItMatters:
        'Every building, culvert, and road alignment communicates through scaled CAD drawings with clear layers and dimensions.',
      category: 'cad_drafting',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Draw orthographic projections and scaled sectional views accurately',
        'Draft a clean 1BHK/classroom 2D floor plan using AutoCAD layers (Walls, Doors, Text)',
        'Annotate dimensions, north arrow, and room area schedule properly',
      ],
    },
    {
      id: 'goal-civil-mechanics',
      title: 'Engineering Mechanics & Construction Materials',
      description:
        'Master static equilibrium, truss/beam force intuition, cement/aggregate testing concepts, and sustainable concrete basics.',
      whyItMatters:
        'Structural analysis and concrete technology in 2nd year build directly on equilibrium FBDs and material strength.',
      category: 'mechanics_materials',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Solve support reactions and simple truss member tension/compression',
        'Understand concrete mix ratios, water-cement ratio, and curing importance',
        'Build & load-test a popsicle/toothpick truss bridge model',
      ],
    },
    {
      id: 'goal-civil-surveying',
      title: 'Surveying Fundamentals & Campus Contour Mapping',
      description:
        'Learn surveying basics—bench marks, reduced levels (RL), rise-and-fall leveling, bearings, and basic campus contour sketching.',
      whyItMatters:
        'Accurate site leveling and topography determine drainage, road grades, and foundation depths before construction begins.',
      category: 'surveying_bim',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 120,
      measurableMilestones: [
        'Compute Reduced Levels (RL) cleanly using Height of Instrument and Rise & Fall checks',
        'Understand contour line spacing (steep vs gentle slopes and valleys)',
        'Draft a mini elevation/contour sketch for a campus walkway or ground',
      ],
    },
    {
      id: 'goal-civil-aptitude',
      title: 'Quantitative Estimation, Math & Spreadsheet Fluency',
      description:
        'Practice engineering math, unit conversions (m²/ft², m³/brass), brick/concrete volume estimation, and aptitude reasoning.',
      whyItMatters:
        'Quantity estimation and structural math accuracy prevent costly site shortages and prepare you for GATE/ESE/campus roles.',
      category: 'aptitude',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 90,
      measurableMilestones: [
        'Calculate wall volume, mortar quantity, and concrete batch yields cleanly',
        'Solve weekly geometry, trigonometry, and quantitative aptitude problems',
      ],
    },
    {
      id: 'goal-civil-events',
      title: 'Participate in 2–3 Civil Design & Tech Events',
      description:
        'Take part in at least 2 events (aiming for 3) across popsicle-bridge contests, AutoCAD/BIM workshops, cube-testing competitions, or smart-city hackathons.',
      whyItMatters:
        'Hands-on civil competitions teach real load-path behavior, teamwork, and practical site thinking beyond textbooks.',
      category: 'tech_events',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      targetCount: 3,
      completedCount: 0,
      measurableMilestones: [
        'Attend Event #1 (AutoCAD/BIM workshop or Civil tech talk)',
        'Participate in Event #2 (model bridge or eco-concrete challenge)',
        'Target Event #3 to present a site/CAD mini-project',
      ],
    },
    {
      id: 'goal-civil-ai',
      title: 'Technical Documentation & Responsible AI Literacy',
      description:
        'Use AI responsibly for summarizing IS code concepts, formatting site diaries, and checking estimation spreadsheets—never trusting unverified structural numbers.',
      whyItMatters:
        'Life safety depends on verified standards (like IS 456) and human engineering judgment, never blind AI output.',
      category: 'ai_tools',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Always verify AI-suggested units, concrete grades, and formulas against textbooks/codes',
        'Write concise site-visit or lab-test observation summaries',
      ],
    },
  ];
}

const CIVIL_TASK_BLUEPRINTS: TaskBlueprint[] = [
  {
    key: 'civil-autocad-plan',
    title: 'Civil Drafting: Layers, Scale & 2D Floor Plan Basics',
    topic: 'AutoCAD Layer Discipline & Architectural Symbols',
    domainCategory: 'cad_drafting',
    goalId: 'goal-civil-cad',
    goalLabel: 'AutoCAD & Civil Drafting',
    taskType: 'project',
    baseMinutes: 45,
    instructionsBeginner:
      'Sketch a 4m × 5m study room on grid paper to a 1:50 scale, showing wall thickness, door swing arc, window symbol, and clear exterior dimensions.',
    instructionsExploring:
      'Set up separate AutoCAD layers (`A-WALL`, `A-DOOR`, `A-DIM`, `A-TEXT`), draft a 1-bedroom floor plan with 230 mm exterior walls, and compute carpet area.',
    learningOutcome:
      'Organize scaled civil drawings cleanly with standard architectural conventions.',
    completionCriterion: 'Draft the scaled plan and pass the civil drafting quiz.',
    quiz: [
      {
        id: 'ccad1-q1',
        question: 'On a 1:100 architectural floor plan, a wall drawn 50 mm long on paper represents what actual length?',
        options: ['5 meters (5,000 mm)', '50 centimeters', '500 meters', '0.5 meters'],
        correctIndex: 0,
        explanation: 'At 1:100 scale, 50 mm × 100 = 5,000 mm = 5.0 meters.',
      },
      {
        id: 'ccad1-q2',
        question: 'Why do civil engineers separate walls, plumbing, electrical, and dimensions onto distinct CAD layers?',
        options: [
          'So teams can toggle visibility, print discipline-specific sheets, and edit cleanly without clutter',
          'Because AutoCAD crashes if more than 5 lines share color white',
          'Layers automatically approve municipal permits',
          'Because dimensions must be invisible on paper',
        ],
        correctIndex: 0,
        explanation: 'Layer hygiene lets structural, architectural, and MEP views share one master plan cleanly.',
      },
      {
        id: 'ccad1-q3',
        question: 'What does a quarter-circle arc next to a straight door leaf line indicate on a floor plan?',
        options: [
          'Door swing direction and clearance space needed to open safely',
          'A curved brick wall',
          'Water pipe diameter',
          'Staircase handrail height',
        ],
        correctIndex: 0,
        explanation: 'Door swing arcs confirm doors will not collide with furniture, toilets, or other doors.',
      },
    ],
  },
  {
    key: 'civil-truss-materials',
    title: 'Structures & Concrete: Truss Loads & Water-Cement Ratio',
    topic: 'Triangular Trusses & Concrete Mix Fundamentals',
    domainCategory: 'mechanics_materials',
    goalId: 'goal-civil-mechanics',
    goalLabel: 'Structures & Materials',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Compare why a triangle resists sideways collapse better than a loose rectangle, and learn why adding excess water weakens concrete.',
    instructionsExploring:
      'Sketch a Warren vs Pratt truss bridge for a 40 cm popsicle-stick span test, marking top compression chords and bottom tension chords.',
    learningOutcome:
      'Connect structural geometry and concrete mix water control to real strength.',
    completionCriterion: 'Identify tension vs compression members and pass the materials quiz.',
    quiz: [
      {
        id: 'cmat1-q1',
        question: 'In a simply supported truss bridge loaded downward at mid-span, which chord typically experiences tension?',
        options: [
          'The bottom chord (being pulled apart)',
          'The top chord (being crushed together)',
          'Neither chord carries any force',
          'Only the paint layer',
        ],
        correctIndex: 0,
        explanation: 'Downward bending compresses the top chord and stretches the bottom chord in tension.',
      },
      {
        id: 'cmat1-q2',
        question: 'What happens if workers add too much extra water on site to make concrete easier to pour?',
        options: [
          'Hardened compressive strength drops significantly and porosity/shrinkage cracking increase',
          'Concrete becomes twice as strong overnight',
          'Steel reinforcement turns stainless',
          'Curing is no longer required',
        ],
        correctIndex: 0,
        explanation: 'Higher water-cement ratio leaves microscopic pores after hydration/evaporation, sharply lowering strength (Abrams’ Law).',
      },
      {
        id: 'cmat1-q3',
        question: 'Why is concrete cured with water (ponding/wet burlap) for 7–14 days after pouring?',
        options: [
          'Cement gains strength through chemical hydration, which requires moisture and controlled temperature',
          'To wash away all cement before it hardens',
          'Only to cool down workers’ boots',
          'Because concrete dries out by evaporation to gain strength',
        ],
        correctIndex: 0,
        explanation: 'Concrete hardens by hydration (reaction with water), not drying—losing water too early stops strength gain.',
      },
    ],
  },
  {
    key: 'civil-surveying-leveling',
    title: 'Surveying Basics: Reduced Levels, Rise & Fall & Contours',
    topic: 'Leveling Arithmetic & Topographic Contours',
    domainCategory: 'surveying_bim',
    goalId: 'goal-civil-surveying',
    goalLabel: 'Surveying Fundamentals',
    taskType: 'practice',
    baseMinutes: 40,
    instructionsBeginner:
      'Practice computing Reduced Levels (RL) using Height of Instrument (`HI = BM RL + BS`, `Next RL = HI - FS`) on a 3-point sample traverse.',
    instructionsExploring:
      'Complete a 5-station Rise & Fall leveling table, verify the arithmetic check (`ΣBS - ΣFS = Last RL - First RL`), and sketch contour lines for a hill vs valley.',
    learningOutcome:
      'Prevent elevation errors during site grading and drainage planning.',
    completionCriterion: 'Verify the leveling arithmetic check and pass the surveying quiz.',
    quiz: [
      {
        id: 'csurv1-q1',
        question: 'Given Bench Mark RL = 100.00 m and Backsight (BS) staff reading = 1.50 m, what is the Height of Instrument (HI)?',
        options: ['101.50 m', '98.50 m', '100.00 m', '1.50 m'],
        correctIndex: 0,
        explanation: 'HI = Known RL + Backsight = 100.00 + 1.50 = 101.50 m.',
      },
      {
        id: 'csurv1-q2',
        question: 'If the next Foresight (FS) reading from that same instrument setup (HI = 101.50 m) is 2.10 m, what is that point’s RL?',
        options: ['99.40 m', '103.60 m', '100.60 m', '98.00 m'],
        correctIndex: 0,
        explanation: 'RL = HI - FS = 101.50 - 2.10 = 99.40 m (the ground dipped lower).',
      },
      {
        id: 'csurv1-q3',
        question: 'On a topographic map, what do very closely spaced contour lines represent?',
        options: [
          'A steep ground slope',
          'A completely flat football field',
          'A deep underground pipe',
          'Missing survey points',
        ],
        correctIndex: 0,
        explanation: 'Close contours mean elevation changes rapidly over a short horizontal distance—a steep slope.',
      },
    ],
  },
  {
    key: 'civil-estimation-math',
    title: 'Quantity Estimation: Wall Volume, Concrete & Unit Conversions',
    topic: 'Site Quantities & Engineering Accuracy',
    domainCategory: 'aptitude',
    goalId: 'goal-civil-aptitude',
    goalLabel: 'Estimation & Aptitude',
    taskType: 'practice',
    baseMinutes: 35,
    instructionsBeginner:
      'Calculate the volume of concrete (`L × W × D`) needed for a 4m × 3m × 0.15m slab and practice converting meters to feet (`1 m ≈ 3.281 ft`).',
    instructionsExploring:
      'Estimate brickwork volume for a 5m long, 3m high, 0.23m thick wall minus one 1m × 2m door opening, plus wet-to-dry concrete volume factor (~1.54).',
    learningOutcome:
      'Perform reliable site volume and deduction calculations without unit mistakes.',
    completionCriterion: 'Solve the slab/wall deduction problem and pass the estimation quiz.',
    quiz: [
      {
        id: 'cest1-q1',
        question: 'How many cubic meters of wet concrete are required for a 5 m × 4 m slab that is 0.15 m (150 mm) thick?',
        options: ['3.0 m³', '30.0 m³', '0.3 m³', '20.15 m³'],
        correctIndex: 0,
        explanation: 'Volume = 5 × 4 × 0.15 = 3.0 m³.',
      },
      {
        id: 'cest1-q2',
        question: 'When estimating bricks in a wall with a window opening, what must you remember?',
        options: [
          'Deduct the opening volume (`width × height × wall thickness`) from gross wall volume',
          'Add the window volume twice',
          'Ignore wall thickness completely',
          'Measure height in liters',
        ],
        correctIndex: 0,
        explanation: 'Subtracting door and window openings avoids over-ordering bricks and mortar.',
      },
      {
        id: 'cest1-q3',
        question: 'Why does ordering dry cement, sand, and aggregate require ~1.54× the final wet concrete volume?',
        options: [
          'Fine sand and cement fill voids between coarse aggregates and compact when mixed with water',
          'Half the stones evaporate during mixing',
          'Trucks always lose 54% on the highway',
          '1.54 is the density of water',
        ],
        correctIndex: 0,
        explanation: 'Void filling and compaction shrink loose dry materials into denser wet concrete.',
      },
    ],
  },
];

// ============================================================================
// ECE 1ST-YEAR GOALS & TASK BLUEPRINTS
// ============================================================================
function createEceGoals(academicYearEndISO: string): ShortTermGoal[] {
  return [
    {
      id: 'goal-ece-circuits',
      title: 'Basic Electronics & Circuit Analysis Foundations',
      description:
        'Master Ohm’s Law, KVL/KCL node analysis, resistors/capacitors/diodes/LEDs, and breadboard or Tinkercad circuit simulation.',
      whyItMatters:
        'Every ECE subject—Analog Electronics, VLSI, Signal Processing, and Embedded Hardware—stands on confident circuit laws and measurement intuition.',
      category: 'circuits_electronics',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Compute resistor divider voltages and LED current-limiting resistors cleanly',
        'Simulate and verify DC/diode circuits in Tinkercad Circuits or LTspice',
        'Build a simple solderless breadboard circuit (LED + switch/potentiometer or continuity tester)',
      ],
    },
    {
      id: 'goal-ece-embedded',
      title: 'C Programming & Embedded Logic Foundations',
      description:
        'Build solid C programming fluency (loops, functions, bitwise flags, arrays) tailored toward microcontrollers and hardware control.',
      whyItMatters:
        'C is the primary firmware language for Arduino, STM32, ESP32, and automotive/IoT ECUs.',
      category: 'embedded_c',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Write clean C loops, arrays, and helper functions without syntax errors',
        'Understand binary, hex, and bitwise masks (`&`, `|`, `<<`) for hardware registers',
        'Program a sensor-to-actuator routine on Arduino/Tinkercad simulator',
      ],
    },
    {
      id: 'goal-ece-digital-iot',
      title: 'Digital Logic & Microcontroller Prototyping',
      description:
        'Understand binary/logic gates (AND, OR, XOR, flip-flops) and build 1 beginner sensor prototype (ultrasonic counter or obstacle-avoiding bot).',
      whyItMatters:
        'Digital logic connects directly to 2nd-year Digital Design, Verilog/VLSI, and Microprocessors.',
      category: 'circuits_electronics',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 120,
      measurableMilestones: [
        'Verify truth tables and build basic gate/adder logic cleanly',
        'Interface 1 digital or analog sensor (IR / HC-SR04 / LDR) with an LED or servo',
      ],
    },
    {
      id: 'goal-ece-git',
      title: 'Git & Hardware Project Documentation',
      description:
        'Use Git & GitHub to publish clean circuit diagrams, Arduino/C sketches, pin tables, and lab takeaways.',
      whyItMatters:
        'Recruiters and robotics clubs love seeing documented schematics, pinouts, and working demo notes on GitHub.',
      category: 'git_github',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Publish 2 documented C / Arduino mini-projects with pinout READMEs',
        'Practice clean commits and branching on GitHub',
      ],
    },
    {
      id: 'goal-ece-events',
      title: 'Participate in 2–3 Hardware & Tech Events',
      description:
        'Attend at least 2 technical events (aiming for 3) across robotics workshops, circuit debugging contests, IoT hackathons, or IEEE student sessions.',
      whyItMatters:
        'Hardware workshops give you lab gear access, peer debugging mentors, and hands-on confidence.',
      category: 'tech_events',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      targetCount: 3,
      completedCount: 0,
      measurableMilestones: [
        'Attend Event #1 (Arduino/Embedded workshop or IEEE seminar)',
        'Participate in Event #2 (IoT makeathon or circuit debugging contest)',
        'Target Event #3 to showcase a sensor prototype',
      ],
    },
    {
      id: 'goal-ece-ai-apt',
      title: 'Engineering Math, Aptitude & Responsible AI Tools',
      description:
        'Practice complex numbers/quant aptitude and learn safe AI usage—always checking component ratings, pinouts, and datasheets manually.',
      whyItMatters:
        'AI tools often hallucinate microcontroller pin numbers and voltage tolerances—checking datasheets prevents fried boards.',
      category: 'ai_tools',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Practice weekly quant, binary, and signal-ratio aptitude sets',
        'Cross-check every AI circuit pinout against the official IC datasheet',
      ],
    },
  ];
}

const ECE_TASK_BLUEPRINTS: TaskBlueprint[] = [
  {
    key: 'ece-ohm-kvl-led',
    title: 'Circuits Basics: KVL, Voltage Dividers & LED Current Limiting',
    topic: 'Resistors, Polarity & Safe Breadboard Wiring',
    domainCategory: 'circuits_electronics',
    goalId: 'goal-ece-circuits',
    goalLabel: 'Electronics & Circuits',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Compute the series resistor needed to run a 2V, 15 mA red LED safely from a 5V supply (`R = (5 - 2) / 0.015 = 200 Ω`), and wire it in Tinkercad Circuits.',
    instructionsExploring:
      'Build a 2-resistor voltage divider + diode polarity check circuit in Tinkercad/LTspice and verify node currents with KCL.',
    learningOutcome:
      'Protect LEDs and microcontroller pins by sizing resistors and verifying polarity.',
    completionCriterion: 'Compute LED resistor safely and pass the circuits check.',
    quiz: [
      {
        id: 'ecec1-q1',
        question: 'What happens if you connect a standard red LED directly across a 5V power supply with no series resistor?',
        options: [
          'Excessive current flows once forward voltage (~2V) is exceeded, burning out the LED quickly',
          'It dims gently to half brightness',
          'It generates 5V electricity back into the battery',
          'Nothing—LEDs have infinite internal resistance',
        ],
        correctIndex: 0,
        explanation: 'Above ~2V forward drop, LED current shoots up exponentially unless limited by a series resistor.',
      },
      {
        id: 'ecec1-q2',
        question: 'In a series circuit containing a 9V battery and two resistors (300 Ω and 600 Ω), what is the voltage across the 600 Ω resistor?',
        options: ['6 V', '3 V', '9 V', '4.5 V'],
        correctIndex: 0,
        explanation: 'Voltage divider: Vout = 9 × (600 / (300 + 600)) = 9 × (2/3) = 6 V.',
      },
      {
        id: 'ecec1-q3',
        question: 'On a standard solderless breadboard, how are the 5 holes in an interior terminal row (a–e) connected?',
        options: [
          'Connected electrically to each other under the plastic strip, isolated across the center gap from f–j',
          'Connected all the way across from a to j',
          'Completely disconnected from every other hole',
          'Connected only when heated',
        ],
        correctIndex: 0,
        explanation: 'a–e share a clip and f–j share a separate clip across the center DIP ravine.',
      },
    ],
  },
  {
    key: 'ece-digital-gates',
    title: 'Digital Logic: Binary, Hex & Logic Gates Truth Tables',
    topic: 'Boolean Gates & Bitwise Foundations',
    domainCategory: 'circuits_electronics',
    goalId: 'goal-ece-digital-iot',
    goalLabel: 'Digital Logic & Prototyping',
    taskType: 'practice',
    baseMinutes: 40,
    instructionsBeginner:
      'Convert decimal 13 and 27 into 8-bit binary and hex, then verify truth tables for AND, OR, NOT, NAND, and XOR gates.',
    instructionsExploring:
      'Build a 1-bit Half Adder using XOR (Sum) + AND (Carry) gates and test all 4 input combinations in a logic simulator.',
    learningOutcome:
      'Read binary/hex fluently and combine gates into real arithmetic circuits.',
    completionCriterion: 'Verify Half Adder outputs and pass the digital logic quiz.',
    quiz: [
      {
        id: 'eced1-q1',
        question: 'What is the output of an XOR gate when both inputs are HIGH (`1` and `1`)?',
        options: ['0 (LOW)', '1 (HIGH)', '2', 'Undefined'],
        correctIndex: 0,
        explanation: 'XOR outputs 1 only when inputs differ; identical inputs (`0,0` or `1,1`) produce `0`.',
      },
      {
        id: 'eced1-q2',
        question: 'What is decimal `26` in hexadecimal?',
        options: ['0x1A', '0x26', '0x16', '0xFF'],
        correctIndex: 0,
        explanation: '1 × 16 + 10 (A) = 26, so `0x1A`.',
      },
      {
        id: 'eced1-q3',
        question: 'Why are NAND and NOR called "universal gates" in digital electronics?',
        options: [
          'Every other Boolean function (NOT, AND, OR, XOR) can be constructed using only NAND or only NOR gates',
          'They work without power supplies',
          'They only process analog audio signals',
          'They run at infinite speed',
        ],
        correctIndex: 0,
        explanation: 'Functional completeness makes NAND/NOR fundamental building blocks in CMOS VLSI chips.',
      },
    ],
  },
  {
    key: 'ece-embedded-sensor',
    title: 'Embedded Prototyping: Bitwise C & Ultrasonic Sensor Counter',
    topic: 'GPIO, PWM & Non-Blocking Sensor Logic',
    domainCategory: 'embedded_c',
    goalId: 'goal-ece-embedded',
    goalLabel: 'Embedded C & Sensors',
    taskType: 'project',
    baseMinutes: 45,
    instructionsBeginner:
      'Trace how an ultrasonic sensor (HC-SR04) measures distance using sound pulse echo time, and plan an Arduino Tinkercad smart dustbin or room counter.',
    instructionsExploring:
      'Write a clean Arduino/C sketch reading HC-SR04 echo duration, converting `cm = duration * 0.034 / 2`, and driving a servo/LED with hysteresis so it does not jitter.',
    learningOutcome:
      'Combine C timing logic with real physical sensors and actuators cleanly.',
    completionCriterion: 'Explain sensor echo timing and pass the embedded C quiz.',
    quiz: [
      {
        id: 'ecee1-q1',
        question: 'Why does the ultrasonic distance formula divide total echo time by 2 (`distance = speed * time / 2`)?',
        options: [
          'Because the sound wave travels from sensor to target AND bounces back to the sensor (round trip)',
          'Because sound travels at half speed in air',
          'Because Arduino runs twice as slow',
          'To convert centimeters to kilometers',
        ],
        correctIndex: 0,
        explanation: 'Dividing by 2 gives the one-way distance to the object.',
      },
      {
        id: 'ecee1-q2',
        question: 'In embedded C, what does `(PORTB |= (1 << 3))` accomplish?',
        options: [
          'Sets bit 3 of `PORTB` HIGH without altering the state of the other 7 pins',
          'Clears all pins to 0',
          'Multiplies `PORTB` by 3',
          'Deletes bit 3 permanently',
        ],
        correctIndex: 0,
        explanation: 'Bitwise OR with a shifted mask turns on a single hardware register bit safely.',
      },
      {
        id: 'ecee1-q3',
        question: 'Why should an AI-generated Arduino circuit diagram always be verified against the board datasheet?',
        options: [
          'Pin voltage limits (3.3V vs 5V) and max pin current differ by board—wrong wiring can burn the chip',
          'Datasheets only show company logos',
          'All sensors work identically at 24V',
          'AI tools test physical hardware automatically',
        ],
        correctIndex: 0,
        explanation: 'Checking 3.3V (ESP32) vs 5V (Arduino Uno) logic levels and current caps prevents hardware damage.',
      },
    ],
  },
];

// ============================================================================
// EEE 1ST-YEAR GOALS & TASK BLUEPRINTS
// ============================================================================
function createEeeGoals(academicYearEndISO: string): ShortTermGoal[] {
  return [
    {
      id: 'goal-eee-networks',
      title: 'DC/AC Network Analysis & Circuit Safety',
      description:
        'Master KVL/KCL, Thevenin equivalents, AC sinusoidal RMS vs peak values, impedance/phasors, and lab electrical safety.',
      whyItMatters:
        'Network theory and AC phasor fluency underpin Power Systems, Electrical Machines, and Power Electronics across all 4 years.',
      category: 'circuits_electronics',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Solve multi-loop DC circuits with KVL/KCL and equivalent resistance',
        'Distinguish peak, RMS, active power (kW), reactive power (kVAR), and power factor',
        'Apply proper earthing, fuse/MCB rating, and multimeter safety practices',
      ],
    },
    {
      id: 'goal-eee-machines-power',
      title: 'Transformers, Machines & Renewable Energy Basics',
      description:
        'Understand magnetic flux, transformer turns ratio, DC/induction motor principles, and miniature solar/wind energy systems.',
      whyItMatters:
        'Connects 1st-year Basic Electrical Engineering directly to EV powertrains, solar inverters, and grid engineering.',
      category: 'power_automation',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Explain why transformers work on AC and compute turns/current ratios cleanly',
        'Compare DC motor, BLDC, and AC induction motor roles in industry & EVs',
        'Build 1 beginner prototype (LDR automatic street light or mini solar/energy monitor)',
      ],
    },
    {
      id: 'goal-eee-coding-sim',
      title: 'C Programming, Simulation & Smart Sensor Control',
      description:
        'Learn C fundamentals and basic Tinkercad/MATLAB-style scripting to control relays, read current/voltage sensors, and automate tests.',
      whyItMatters:
        'Modern EEE engineers combine power hardware with embedded C controllers (BMS, solar MPPT, PLC automation).',
      category: 'c_prog',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 120,
      measurableMilestones: [
        'Write C loops and threshold-check logic (`if voltage > limit`) cleanly',
        'Design an overvoltage/undervoltage cutoff or LDR relay control diagram',
      ],
    },
    {
      id: 'goal-eee-aptitude',
      title: 'Engineering Math, Complex Phasors & Aptitude',
      description:
        'Strengthen complex-number arithmetic, differential intuition, unit conversions (kWh, kVA), and quantitative aptitude.',
      whyItMatters:
        'Complex phasors make AC circuit math clean, while consistent aptitude practice prepares you for GATE/PSUs/placements.',
      category: 'aptitude',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 90,
      measurableMilestones: [
        'Convert seamlessly between rectangular (`R + jX`) and polar (`Z∠θ`) impedances',
        'Calculate monthly appliance kWh energy bills and power factor improvements',
      ],
    },
    {
      id: 'goal-eee-events',
      title: 'Participate in 2–3 EV, Energy & Hardware Events',
      description:
        'Join at least 2 technical events (aiming for 3) across EV/power workshops, robotics builds, energy hackathons, or IEEE contests.',
      whyItMatters:
        'Hands-on energy and robotics competitions let you test real motors, batteries, and safety protection safely with mentors.',
      category: 'tech_events',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      targetCount: 3,
      completedCount: 0,
      measurableMilestones: [
        'Attend Event #1 (EV/Solar workshop or Basic Electrical build session)',
        'Participate in Event #2 (Hardware makeathon or IEEE student competition)',
        'Target Event #3 with a working sensor/energy demo',
      ],
    },
    {
      id: 'goal-eee-ai',
      title: 'Technical Documentation & Responsible AI Usage',
      description:
        'Document circuit tests cleanly and verify AI-suggested formulas, wire gauges, and relay ratings against real standards.',
      whyItMatters:
        'Electrical mistakes carry fire and shock hazards—human verification of ratings and isolation is mandatory.',
      category: 'ai_tools',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Log circuit diagrams, fuse ratings, and multimeter observations neatly',
        'Verify every AI electrical suggestion against rated voltage/current limits',
      ],
    },
  ];
}

const EEE_TASK_BLUEPRINTS: TaskBlueprint[] = [
  {
    key: 'eee-ac-power-factor',
    title: 'AC Circuits: RMS Values, Power Factor & Energy Billing',
    topic: 'Active Power (W), Apparent Power (VA) & kWh Calculation',
    domainCategory: 'circuits_electronics',
    goalId: 'goal-eee-networks',
    goalLabel: 'DC/AC Network Analysis',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Learn why 230V AC means RMS (~325V peak), and compute daily energy (kWh) consumed by a 1,500W heater running 2 hours.',
    instructionsExploring:
      'Calculate active power (`P = VI cosφ`), apparent power (`S = VI`), and current draw for a 230V, 2.3 kW motor at 0.8 lagging power factor vs unity power factor.',
    learningOutcome:
      'Relate voltage, current, phase angle, and real power utility billing cleanly.',
    completionCriterion: 'Solve the kWh & power factor exercise and pass the AC quiz.',
    quiz: [
      {
        id: 'eee1-q1',
        question: 'If a 2 kW electrical appliance runs continuously for 3 hours, how much electrical energy (units / kWh) does it consume?',
        options: ['6 kWh (6 units)', '2.3 kWh', '1.5 kWh', '600 kWh'],
        correctIndex: 0,
        explanation: 'Energy = Power (kW) × Time (hours) = 2 × 3 = 6 kWh.',
      },
      {
        id: 'eee1-q2',
        question: 'Why do industrial plants try to correct low lagging power factor (e.g., from 0.65 up toward 0.95)?',
        options: [
          'Low power factor draws higher current for the same useful real power, increasing cable losses and utility penalties',
          'Low power factor reverses motor rotation',
          'Power factor only applies to DC batteries',
          'Higher power factor increases resistance in copper wires',
        ],
        correctIndex: 0,
        explanation: 'Since I = P / (V cosφ), poor power factor wastes line capacity on reactive current.',
      },
      {
        id: 'eee1-q3',
        question: 'In a residential AC outlet labeled 230V RMS, roughly what is the peak sinusoidal voltage?',
        options: ['~325 V (230 × √2)', '115 V', '230 V', '460 V'],
        correctIndex: 0,
        explanation: 'Vpeak = √2 × Vrms ≈ 1.414 × 230 ≈ 325 V.',
      },
    ],
  },
  {
    key: 'eee-transformers-machines',
    title: 'Transformers & Machines: Turns Ratio, Losses & Motor Basics',
    topic: 'Magnetic Coupling & Why Transformers Need AC',
    domainCategory: 'power_automation',
    goalId: 'goal-eee-machines-power',
    goalLabel: 'Machines & Power',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Calculate secondary voltage for an ideal transformer (`V1/V2 = N1/N2`) stepping 230V down to 12V, and explain why DC cannot power a transformer.',
    instructionsExploring:
      'Compare core (hysteresis + eddy current) vs copper (`I²R`) losses in transformers and contrast DC, BLDC, and 3-phase induction motors.',
    learningOutcome:
      'Understand electromagnetic induction limits and real machine efficiency.',
    completionCriterion: 'Compute transformer ratios and pass the machines quiz.',
    quiz: [
      {
        id: 'eeem1-q1',
        question: 'Why does an ideal transformer fail to transfer steady power when connected to a pure constant DC battery?',
        options: [
          'Steady DC produces constant magnetic flux (dΦ/dt = 0), so no voltage is induced in the secondary winding—and high DC current can overheat the primary',
          'Copper wires block DC electricity',
          'Transformers only work above 10,000 Hz',
          'Iron cores repel DC currents',
        ],
        correctIndex: 0,
        explanation: 'Faraday’s Law requires changing magnetic flux (dΦ/dt) to induce EMF.',
      },
      {
        id: 'eeem1-q2',
        question: 'If an ideal step-down transformer steps voltage from 240V down to 24V (10:1), what happens to secondary current for a resistive load?',
        options: [
          'Secondary current can be up to 10× primary current (power in ≈ power out)',
          'Secondary current drops 10× lower than primary',
          'Secondary current is always 0 A',
          'Frequency multiplies by 10',
        ],
        correctIndex: 0,
        explanation: 'Because V1·I1 ≈ V2·I2, stepping voltage down 10× steps current capability up 10×.',
      },
      {
        id: 'eeem1-q3',
        question: 'Why are transformer iron cores built from thin insulated steel laminations instead of one solid iron block?',
        options: [
          'To break up circulating eddy-current loops and reduce core heat losses',
          'To make the transformer louder',
          'To increase weight by 50%',
          'To allow water cooling inside the core',
        ],
        correctIndex: 0,
        explanation: 'Thin insulated laminations increase resistance along eddy-current paths, cutting core heating.',
      },
    ],
  },
  {
    key: 'eee-ldr-protection',
    title: 'Hardware Control: LDR Street Light & Overvoltage Safety Logic',
    topic: 'Sensors, Relay Isolation & Circuit Protection',
    domainCategory: 'power_automation',
    goalId: 'goal-eee-machines-power',
    goalLabel: 'Smart Power Prototype',
    taskType: 'project',
    baseMinutes: 45,
    instructionsBeginner:
      'Design a Tinkercad automatic night light using an LDR (Light Dependent Resistor) voltage divider + comparator/transistor switching an LED safely.',
    instructionsExploring:
      'Plan a low-voltage prototype of an overvoltage/undervoltage relay cutoff monitor with hysteresis (turning off above 250V-scaled threshold and using proper opto-isolation).',
    learningOutcome:
      'Separate low-voltage control logic safely from higher-power relay loads.',
    completionCriterion: 'Explain LDR divider behavior + isolation safety and pass the quiz.',
    quiz: [
      {
        id: 'eeep1-q1',
        question: 'How does an LDR (Light Dependent Resistor) respond as ambient daylight falls into darkness?',
        options: [
          'Its electrical resistance increases sharply in darkness and drops in bright light',
          'Its resistance becomes negative',
          'It generates 230V AC at night',
          'Its capacitance doubles in sunlight',
        ],
        correctIndex: 0,
        explanation: 'More photons release charge carriers in CdS semiconductor, lowering resistance in light.',
      },
      {
        id: 'eeep1-q2',
        question: 'Why do microcontroller circuits use a relay module (with flyback diode) or optocoupler rather than wiring a 230V AC bulb directly to an Arduino pin?',
        options: [
          'Microcontroller pins handle only 3.3V–5V at milliamps; relays isolate dangerous mains voltage and carry high load current safely',
          'Arduino pins only turn on during daytime',
          '230V AC bulbs do not need switches',
          'Optocouplers increase mains voltage to 1000V',
        ],
        correctIndex: 0,
        explanation: 'Galvanic isolation protects both the student and delicate silicon logic from lethal/destructive voltages.',
      },
      {
        id: 'eeep1-q3',
        question: 'What is the purpose of a fuse or MCB placed in series with the live (phase) wire?',
        options: [
          'To break the circuit automatically during short circuits or sustained overcurrent before wiring catches fire',
          'To boost voltage during brownouts',
          'To convert AC into DC',
          'To lower resistance permanently',
        ],
        correctIndex: 0,
        explanation: 'Overcurrent protection protects insulation, equipment, and human safety.',
      },
    ],
  },
];

// ============================================================================
// CSM (AI & ML) & AI & DATA SCIENCE 1ST-YEAR GOALS & BLUEPRINTS
// ============================================================================
function createAiBranchGoals(
  branch: 'CSM' | 'AI & Data Science',
  academicYearEndISO: string
): ShortTermGoal[] {
  const isCsm = branch === 'CSM';
  return [
    {
      id: 'goal-ai-c',
      title: 'C Programming & Problem-Solving Foundations',
      description:
        'Build strong 1st-year proficiency in C (loops, arrays, strings, pointers, modular functions) as your core systems and logic foundation.',
      whyItMatters:
        'C is the standard 1st-year engineering language and explains how memory, arrays, and fast numerical kernels work under Python ML libraries.',
      category: 'c_prog',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Solve 25+ beginner C exercises on loops, arrays, and functions',
        'Build 1 modular C CLI project cleanly without syntax errors',
      ],
    },
    {
      id: 'goal-ai-python',
      title: isCsm
        ? 'Python, NumPy & Beginner ML Data Workflow'
        : 'Python, Data Cleaning & Exploratory Analysis',
      description:
        'Learn Python basics (lists, dicts, functions), clean messy tabular datasets, understand train/test splits, and build 1 beginner prediction or classifier notebook.',
      whyItMatters:
        'Python is the primary everyday language for AI/ML experiments, data preprocessing, and visualizations.',
      category: 'python_ml',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Write clean Python functions using lists, dictionaries, and file/CSV reading',
        'Explain missing-value handling and why train/test splitting prevents overfitting',
        'Build 1 beginner project (e.g., exam score predictor or spam text classifier)',
      ],
    },
    {
      id: 'goal-ai-git',
      title: 'Git & GitHub Portfolio Publishing',
      description:
        'Master Git commits, `.gitignore` (excluding huge raw datasets), branching, and clear READMEs for C and Python notebooks.',
      whyItMatters:
        'Publishing reproducible code and clean READMEs sets your portfolio apart for AI/DS internships and hackathons.',
      category: 'git_github',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Push C exercises and Python notebooks cleanly on GitHub',
        'Practice feature branches and descriptive commit histories',
      ],
    },
    {
      id: 'goal-ai-math-apt',
      title: 'Linear Algebra, Probability & Aptitude Intuition',
      description:
        'Connect 1st-year matrices, vectors, probability, and quantitative aptitude directly to how ML models score predictions.',
      whyItMatters:
        'Vectors, dot products, probability, and gradients form the true engine behind neural networks and analytics.',
      category: 'aptitude',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 90,
      measurableMilestones: [
        'Connect vectors/dot products and linear equations (`y = mx + c`) to regression',
        'Practice conditional probability, ratios, and logical puzzles weekly',
      ],
    },
    {
      id: 'goal-ai-events',
      title: 'Participate in 2–3 AI / Tech Events',
      description:
        'Attend at least 2 technical events (aiming for 3) across AI jams, Kaggle/data workshops, hackathons, or coding contests.',
      whyItMatters:
        'Team events teach how to scope an AI problem cleanly and demo working solutions without overfitting.',
      category: 'tech_events',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      targetCount: 3,
      completedCount: 0,
      measurableMilestones: [
        'Attend Event #1 (Python/ML workshop or campus codeathon)',
        'Participate in Event #2 (AI/Data hackathon or Kaggle jam)',
        'Target Event #3 to present a clean mini-project',
      ],
    },
    {
      id: 'goal-ai-ethics',
      title: 'Responsible AI, Bias & Verification Literacy',
      description:
        'Learn structured prompting, data privacy, dataset bias checks, and hallucination detection before trusting any AI output.',
      whyItMatters:
        'As an AI specialist, you are responsible for fair datasets, leakage-free evaluation, and verifiable outputs.',
      category: 'ai_tools',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Spot data leakage, class imbalance, and AI hallucination examples',
        'Verify generated code and enforce zero-secret prompt hygiene',
      ],
    },
  ];
}

const AI_PYTHON_TASK_BLUEPRINTS: TaskBlueprint[] = [
  {
    key: 'py-data-structures',
    title: 'Python Basics: Lists, Dictionaries & Clean Functions',
    topic: 'Python Syntax & Tabular Data Mental Model',
    domainCategory: 'python_ml',
    goalId: 'goal-ai-python',
    goalLabel: 'Python & Data Foundations',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Write a Python function taking a list of student marks dicts (`{"name": "A", "score": 82}`), skipping `None` values safely, and returning the class average.',
    instructionsExploring:
      'Parse a messy list of student attendance rows in Python (handling duplicates, missing scores, and whitespace) and output summary stats per branch.',
    learningOutcome:
      'Handle real-world missing/messy values cleanly in Python before modeling.',
    completionCriterion: 'Handle missing data safely and pass the Python data quiz.',
    quiz: [
      {
        id: 'py1-q1',
        question: 'In Python, why is a dictionary (`dict`) faster and cleaner than scanning a long list when looking up student scores by roll number?',
        options: [
          'Dictionaries map unique keys (roll numbers) directly to values via hashing in near-constant time',
          'Lists cannot store numbers in Python',
          'Dictionaries automatically sort alphabetically on every read',
          'Lists only hold 10 elements',
        ],
        correctIndex: 0,
        explanation: 'Hash-table lookup (`scores["CS01"]`) avoids scanning every element one by one.',
      },
      {
        id: 'py1-q2',
        question: 'When calculating an average attendance percentage from a CSV where some rows have blank (`None`/`NaN`) entries, what happens if you silently replace blanks with `0` without checking?',
        options: [
          'Missing records falsely pull down the true average instead of being treated as unknown/imputed carefully',
          'Python refuses to divide by 100',
          'The average doubles automatically',
          'Blank cells improve accuracy',
        ],
        correctIndex: 0,
        explanation: 'Treating missing data as zero biases metrics; inspect why data is missing first.',
      },
      {
        id: 'py1-q3',
        question: 'Why should `.gitignore` in an AI/Data repo exclude huge raw `.csv` or `.zip` datasets and virtual environments (`venv/`)?',
        options: [
          'Large binaries bloat Git history and slow clones; keep code, small sample schemas, and a `requirements.txt` instead',
          'GitHub deletes Python files if CSVs are missing',
          '`.gitignore` trains ML models faster',
          'Only Java files belong on GitHub',
        ],
        correctIndex: 0,
        explanation: 'Track reproducible scripts, notebooks, and dependency specs rather than gigabytes of raw data.',
      },
    ],
  },
  {
    key: 'py-ml-eval',
    title: 'ML Intuition: Linear Models, Train/Test Split & Overfitting',
    topic: 'Generalization vs Memorization & Math Intuition',
    domainCategory: 'python_ml',
    goalId: 'goal-ai-python',
    goalLabel: 'ML Evaluation Basics',
    taskType: 'project',
    baseMinutes: 45,
    instructionsBeginner:
      'Trace a simple linear predictor (`predicted_score = m * study_hours + c`) and explain why testing a model on its own training rows gives fake high accuracy.',
    instructionsExploring:
      'Design a beginner House Price or Spam Classifier workflow: list 4 clean input features, split 80/20 train/test before scaling, and identify 1 possible data leakage trap.',
    learningOutcome:
      'Avoid the #1 beginner ML bug—evaluating on memorized training data or leaking test stats.',
    completionCriterion: 'Explain train/test leakage prevention and pass the ML eval quiz.',
    quiz: [
      {
        id: 'py2-q1',
        question: 'A student’s ML classifier gets 99% accuracy on training examples and 52% on unseen test examples. What is happening?',
        options: [
          'Overfitting—the model memorized noise in training data instead of learning general patterns',
          'Underfitting—the model needs fewer features',
          'Perfect production readiness',
          'The CPU ran out of RAM during testing',
        ],
        correctIndex: 0,
        explanation: 'A huge gap between high training score and poor unseen test score is classic overfitting.',
      },
      {
        id: 'py2-q2',
        question: 'Suppose 98% of emails in a dataset are normal and 2% are spam. If a "dumb" model predicts "normal" for EVERY email, what is its accuracy—and why is accuracy misleading?',
        options: [
          '98% accuracy while catching 0% of spam—so precision/recall and class balance checks matter',
          '2% accuracy, which is always ideal',
          '50% accuracy automatically',
          'Accuracy is the only metric ever needed',
        ],
        correctIndex: 0,
        explanation: 'On imbalanced classes, raw accuracy hides complete failure on the rare target class.',
      },
      {
        id: 'py2-q3',
        question: 'Why must feature scaling (mean/std normalization) be fit ONLY on the training set before transforming the test set?',
        options: [
          'Fitting on the whole dataset leaks test-set distribution information into training (data leakage)',
          'Test sets do not contain numbers',
          'Training sets cannot be scaled',
          'Normalization deletes negative numbers',
        ],
        correctIndex: 0,
        explanation: 'Keeping test data strictly unseen during preprocessing guarantees honest evaluation.',
      },
    ],
  },
];

// ============================================================================
// IT 1ST-YEAR GOALS (parallels CSE + Web/Networking emphasis)
// ============================================================================
function createItGoals(academicYearEndISO: string): ShortTermGoal[] {
  const base = createCseFirstYearRequiredGoals(academicYearEndISO);
  return base.map((g) => {
    if (g.id === 'goal-cse-c') {
      return {
        ...g,
        id: 'goal-it-c',
        whyItMatters:
          'C builds core memory, array, and problem-solving intuition shared across IT systems, databases, and networks.',
      };
    }
    if (g.id === 'goal-cse-java') {
      return {
        ...g,
        id: 'goal-it-java',
        title: 'Java, OOP & Web Foundations (HTML/CSS/JS)',
        whyItMatters:
          'IT careers combine object-oriented backend Java with clean web interfaces and REST API literacy.',
      };
    }
    return g;
  });
}

// ============================================================================
// PUBLIC API FOR ALL-BRANCH SUPPORT
// ============================================================================
export function createBranchSuggestedGoals(
  branch: BTechBranch | '',
  academicYearEndISO: string,
  startDateISO?: string
): ShortTermGoal[] {
  let base: ShortTermGoal[] = [];
  switch (branch) {
    case 'CSE':
      base = createCseFirstYearRequiredGoals(academicYearEndISO);
      break;
    case 'IT':
      base = createItGoals(academicYearEndISO);
      break;
    case 'CSM':
      base = createAiBranchGoals('CSM', academicYearEndISO);
      break;
    case 'AI & Data Science':
      base = createAiBranchGoals('AI & Data Science', academicYearEndISO);
      break;
    case 'Mechanical':
      base = createMechanicalGoals(academicYearEndISO);
      break;
    case 'Civil':
      base = createCivilGoals(academicYearEndISO);
      break;
    case 'ECE':
      base = createEceGoals(academicYearEndISO);
      break;
    case 'EEE':
      base = createEeeGoals(academicYearEndISO);
      break;
    default:
      base = [];
      break;
  }
  return base.map((g) => ({
    ...g,
    isRequired: false,
    isSuggested: true,
    startDateISO: g.startDateISO || startDateISO,
    durationValue: g.durationValue || 6,
    durationUnit: g.durationUnit || 'months',
  }));
}

export function createBranchRequiredGoals(
  branch: BTechBranch | '',
  academicYearEndISO: string
): ShortTermGoal[] {
  return createBranchSuggestedGoals(branch, academicYearEndISO);
}

export function getBranchTaskRotation(
  branch: BTechBranch,
  pathBlueprint: TaskBlueprint,
  customBlueprints: TaskBlueprint[]
): TaskBlueprint[] {
  const mechMap = new Map(MECHANICAL_TASK_BLUEPRINTS.map((b) => [b.key, b]));
  const civilMap = new Map(CIVIL_TASK_BLUEPRINTS.map((b) => [b.key, b]));
  const eceMap = new Map(ECE_TASK_BLUEPRINTS.map((b) => [b.key, b]));
  const eeeMap = new Map(EEE_TASK_BLUEPRINTS.map((b) => [b.key, b]));
  const aiPyMap = new Map(AI_PYTHON_TASK_BLUEPRINTS.map((b) => [b.key, b]));

  let list: TaskBlueprint[];
  switch (branch) {
    case 'Mechanical':
      list = [
        mechMap.get('mech-ortho-cad')!,
        mechMap.get('mech-fbd-equilibrium')!,
        { ...COMMON_APTITUDE_1, goalId: 'goal-mech-ai-apt' },
        mechMap.get('mech-workshop-proto')!,
        mechMap.get('mech-stress-materials')!,
        mechMap.get('mech-c-eng-calc')!,
        pathBlueprint,
        { ...COMMON_TECH_EVENT_TASK, goalId: 'goal-mech-events', title: 'Technical Events Prep: SAE / CAD Challenge Pitch & Demo' },
        mechMap.get('mech-3d-gear-cad')!,
        { ...COMMON_AI_LITERACY_TASK, goalId: 'goal-mech-ai-apt', title: 'Responsible AI for Engineers: Formula & Unit Verification' },
        { ...COMMON_REVIEW, goalId: 'goal-mech-cad' },
        ...customBlueprints,
      ];
      break;
    case 'Civil':
      list = [
        civilMap.get('civil-autocad-plan')!,
        civilMap.get('civil-truss-materials')!,
        civilMap.get('civil-surveying-leveling')!,
        civilMap.get('civil-estimation-math')!,
        pathBlueprint,
        { ...COMMON_TECH_EVENT_TASK, goalId: 'goal-civil-events', title: 'Technical Events Prep: Bridge Contest & BIM Workshop Plan' },
        { ...COMMON_APTITUDE_1, goalId: 'goal-civil-aptitude' },
        { ...COMMON_AI_LITERACY_TASK, goalId: 'goal-civil-ai', title: 'Responsible AI in Civil: Checking Codes, Loads & Units' },
        { ...COMMON_REVIEW, goalId: 'goal-civil-cad' },
        ...customBlueprints,
      ];
      break;
    case 'ECE':
      list = [
        eceMap.get('ece-ohm-kvl-led')!,
        { ...COMMON_C_1, goalId: 'goal-ece-embedded', title: 'C Programming for ECE: Types, Loops & Hardware Logic' },
        eceMap.get('ece-digital-gates')!,
        { ...COMMON_GIT_1, goalId: 'goal-ece-git' },
        eceMap.get('ece-embedded-sensor')!,
        pathBlueprint,
        { ...COMMON_TECH_EVENT_TASK, goalId: 'goal-ece-events', title: 'Technical Events Prep: Hardware Makeathon & Circuit Demo' },
        { ...COMMON_APTITUDE_1, goalId: 'goal-ece-ai-apt' },
        { ...COMMON_AI_LITERACY_TASK, goalId: 'goal-ece-ai-apt', title: 'Responsible AI for ECE: Datasheet & Pinout Verification' },
        { ...COMMON_REVIEW, goalId: 'goal-ece-circuits' },
        ...customBlueprints,
      ];
      break;
    case 'EEE':
      list = [
        eeeMap.get('eee-ac-power-factor')!,
        { ...COMMON_C_1, goalId: 'goal-eee-coding-sim', title: 'C Logic for EEE: Loops & Threshold Monitoring' },
        eeeMap.get('eee-transformers-machines')!,
        { ...COMMON_APTITUDE_1, goalId: 'goal-eee-aptitude' },
        eeeMap.get('eee-ldr-protection')!,
        pathBlueprint,
        { ...COMMON_TECH_EVENT_TASK, goalId: 'goal-eee-events', title: 'Technical Events Prep: EV / Energy Hackathon Readiness' },
        { ...COMMON_AI_LITERACY_TASK, goalId: 'goal-eee-ai', title: 'Responsible AI for EEE: Verifying Ratings & Safety Limits' },
        { ...COMMON_REVIEW, goalId: 'goal-eee-networks' },
        ...customBlueprints,
      ];
      break;
    case 'CSM':
    case 'AI & Data Science':
      list = [
        { ...COMMON_C_1, goalId: 'goal-ai-c' },
        aiPyMap.get('py-data-structures')!,
        { ...COMMON_GIT_1, goalId: 'goal-ai-git' },
        { ...COMMON_APTITUDE_1, goalId: 'goal-ai-math-apt' },
        aiPyMap.get('py-ml-eval')!,
        { ...COMMON_C_2, goalId: 'goal-ai-c' },
        pathBlueprint,
        { ...COMMON_TECH_EVENT_TASK, goalId: 'goal-ai-events' },
        { ...COMMON_GIT_2, goalId: 'goal-ai-git' },
        { ...COMMON_AI_LITERACY_TASK, goalId: 'goal-ai-ethics' },
        { ...COMMON_APTITUDE_2, goalId: 'goal-ai-math-apt' },
        { ...COMMON_REVIEW, goalId: 'goal-ai-c' },
        ...customBlueprints,
      ];
      break;
    case 'IT':
      list = [
        { ...COMMON_C_1, goalId: 'goal-it-c' },
        COMMON_GIT_1,
        COMMON_APTITUDE_1,
        { ...COMMON_JAVA_1, goalId: 'goal-it-java' },
        COMMON_AI_LITERACY_TASK,
        { ...COMMON_C_2, goalId: 'goal-it-c' },
        pathBlueprint,
        COMMON_TECH_EVENT_TASK,
        COMMON_GIT_2,
        COMMON_REVIEW,
        { ...COMMON_JAVA_2, goalId: 'goal-it-java' },
        COMMON_APTITUDE_2,
        ...customBlueprints,
      ];
      break;
    case 'CSE':
    default:
      list = [
        COMMON_C_1,
        COMMON_GIT_1,
        COMMON_APTITUDE_1,
        COMMON_JAVA_1,
        COMMON_AI_LITERACY_TASK,
        COMMON_C_2,
        pathBlueprint,
        COMMON_TECH_EVENT_TASK,
        COMMON_GIT_2,
        COMMON_REVIEW,
        COMMON_JAVA_2,
        COMMON_APTITUDE_2,
        COMMON_C_3,
        pathBlueprint,
        ...customBlueprints,
      ];
      break;
  }

  return list.filter(Boolean);
}

export function getAllBranchTaskBlueprints(): TaskBlueprint[] {
  return [
    ...CSE_TASK_BLUEPRINTS,
    ...MECHANICAL_TASK_BLUEPRINTS,
    ...CIVIL_TASK_BLUEPRINTS,
    ...ECE_TASK_BLUEPRINTS,
    ...EEE_TASK_BLUEPRINTS,
    ...AI_PYTHON_TASK_BLUEPRINTS,
  ];
}

export function getBranchSelfRatingSkills(
  branch: BTechBranch | ''
): { key: string; label: string }[] {
  switch (branch) {
    case 'Mechanical':
      return [
        { key: 'cad_drafting', label: 'Engineering Drawing & CAD' },
        { key: 'mechanics_materials', label: 'Mechanics & Materials' },
        { key: 'workshop_prototyping', label: 'Workshop & Prototyping' },
        { key: 'c_prog', label: 'C / Python Calculations' },
        { key: 'ai_tools', label: 'Aptitude & AI Literacy' },
      ];
    case 'Civil':
      return [
        { key: 'cad_drafting', label: 'Engineering Drawing & AutoCAD' },
        { key: 'mechanics_materials', label: 'Mechanics & Concrete' },
        { key: 'surveying_bim', label: 'Surveying & Leveling' },
        { key: 'aptitude', label: 'Quantity Math & Estimation' },
        { key: 'ai_tools', label: 'Documentation & AI Literacy' },
      ];
    case 'ECE':
      return [
        { key: 'circuits_electronics', label: 'Basic Electronics & KVL/KCL' },
        { key: 'embedded_c', label: 'C / Embedded Logic' },
        { key: 'digital_logic', label: 'Digital Gates & Arduino' },
        { key: 'git_github', label: 'Git & Documentation' },
        { key: 'ai_tools', label: 'Math & Responsible AI' },
      ];
    case 'EEE':
      return [
        { key: 'circuits_electronics', label: 'DC/AC Networks & Safety' },
        { key: 'power_automation', label: 'Transformers & Machines' },
        { key: 'c_prog', label: 'C & Sensor Control' },
        { key: 'aptitude', label: 'Phasor Math & Aptitude' },
        { key: 'ai_tools', label: 'Docs & Responsible AI' },
      ];
    case 'CSM':
    case 'AI & Data Science':
      return [
        { key: 'c_prog', label: 'C Programming Basics' },
        { key: 'python_ml', label: 'Python & Data Handling' },
        { key: 'git_github', label: 'Git & GitHub' },
        { key: 'aptitude', label: 'Linear Algebra / Probability' },
        { key: 'ai_tools', label: 'Responsible AI & Evaluation' },
      ];
    default:
      return [
        { key: 'c_prog', label: 'C Programming' },
        { key: 'java', label: 'Java Fundamentals' },
        { key: 'git_github', label: 'Git & GitHub' },
        { key: 'aptitude', label: 'Aptitude & Reasoning' },
        { key: 'ai_tools', label: 'Responsible AI Tools' },
      ];
  }
}

export function getBranchHorizonPhases(
  profile: StudentProfile,
  goals: ShortTermGoal[]
): AcademicYearPhase[] {
  const explorerPath =
    !profile.longTermGoalUndecided && profile.selectedPathId !== 'undecided'
      ? getExplorerProfileById(profile.selectedPathId)
      : undefined;
  const customTitles = goals.filter((g) => !g.isSuggested).map((g) => g.title);
  const yearEnd = profile.academicYearEndISO || 'End of Year';

  switch (profile.branch) {
    case 'Mechanical':
      return [
        {
          id: 'm-p1',
          phaseLabel: 'Phase 1 · Drawing, Projections & FBD Fundamentals',
          windowLabel: 'Months 1–2',
          focusAreas: [
            'Orthographic & Isometric Projections + First CAD Parts',
            'Free-Body Diagrams & 2D Static Equilibrium',
            'SI Unit Discipline & Responsible AI Formula Checks',
          ],
          outcomeSummary:
            'Read and sketch engineering drawings accurately and set up clean equilibrium calculations.',
        },
        {
          id: 'm-p2',
          phaseLabel: 'Phase 2 · Parametric 3D CAD, Materials & First Event',
          windowLabel: 'Months 3–4',
          focusAreas: [
            '3D Parametric Modeling (Brackets, Shafts, Gears) in Fusion 360 / Onshape',
            'Stress-Strain Curves, Factor of Safety & Material Comparison',
            'Attend Event #1 (SAE/BAJA Orientation or Campus CAD Workshop)',
          ],
          outcomeSummary:
            'Model stress-relieved 3D parts and connect workshop theory to real engineering clubs.',
        },
        {
          id: 'm-p3',
          phaseLabel: 'Phase 3 · Workshop Prototyping & Engineering Computing',
          windowLabel: 'Months 5–6',
          focusAreas: [
            'Hands-On Mini-Prototype (Hydraulic Arm, Airfoil Rig, or 3D-Printed Gear)',
            'C / Python Scripts for Stress & Sizing Checks',
            explorerPath
              ? `${explorerPath.shortTitle}: ${explorerPath.firstYearMilestones[0]}`
              : 'Compare CAD, EV/Robotics & Manufacturing Tracks in Career Explorer',
          ],
          outcomeSummary:
            'Ship a physical or CAD-verified prototype alongside clean calculation scripts.',
        },
        {
          id: 'm-p4',
          phaseLabel: 'Phase 4 · Design Portfolio & Event Completion',
          windowLabel: `Through ${yearEnd}`,
          focusAreas: [
            'Complete Technical Events #2 & #3 (CAD Designathon / Robotics Build)',
            'Aptitude Spatial & Quantitative Drills',
            customTitles.length > 0
              ? `Custom Goal Focus: ${customTitles.slice(0, 2).join(', ')}`
              : explorerPath
              ? `${explorerPath.shortTitle} Beginner Design Portfolio`
              : 'Published CAD & Prototype Portfolio Sheet',
          ],
          outcomeSummary:
            'Finish 1st year with solid CAD drawings, mechanics fluency, a physical/3D prototype, and 2–3 events.',
        },
      ];
    case 'Civil':
      return [
        {
          id: 'cv-p1',
          phaseLabel: 'Phase 1 · Scale, Projections & Mechanics Foundations',
          windowLabel: 'Months 1–2',
          focusAreas: [
            'Orthographic Projections & Scaled 2D Architectural Symbols',
            '2D Equilibrium & Support Reactions for Beams',
            'Unit Conversions & Estimation Arithmetic',
          ],
          outcomeSummary: 'Build accuracy with scaled engineering drawings and equilibrium checks.',
        },
        {
          id: 'cv-p2',
          phaseLabel: 'Phase 2 · AutoCAD Floor Plans & Concrete Science',
          windowLabel: 'Months 3–4',
          focusAreas: [
            'AutoCAD Layer Discipline (`A-WALL`, `A-DIM`) & 1BHK Floor Plan',
            'Water-Cement Ratio, Curing & Truss Tension/Compression',
            'Attend Event #1 (AutoCAD / BIM Workshop)',
          ],
          outcomeSummary: 'Draft clean multi-layer plans and understand concrete durability.',
        },
        {
          id: 'cv-p3',
          phaseLabel: 'Phase 3 · Surveying, Contours & Model Bridge',
          windowLabel: 'Months 5–6',
          focusAreas: [
            'Reduced Levels (HI & Rise/Fall) + Topographic Contours',
            'Build & Load-Test a Truss Bridge or Porous Eco-Concrete Sample',
            explorerPath
              ? `${explorerPath.shortTitle}: ${explorerPath.firstYearMilestones[0]}`
              : 'Explore Structural vs BIM & Smart City Careers',
          ],
          outcomeSummary: 'Bridge classroom surveying and materials into tangible load testing.',
        },
        {
          id: 'cv-p4',
          phaseLabel: 'Phase 4 · Estimation Mastery & Civil Competitions',
          windowLabel: `Through ${yearEnd}`,
          focusAreas: [
            'Complete Events #2 & #3 (Bridge Contest / Civil Designathon)',
            'Concrete, Brick & Slab Deduction Estimation Drills',
            customTitles.length > 0
              ? `Custom Goal: ${customTitles[0]}`
              : 'Documented CAD + Surveying Portfolio',
          ],
          outcomeSummary:
            'Enter 2nd year ready for Structural Analysis, Geotechnical Labs, and BIM tools.',
        },
      ];
    case 'ECE':
      return [
        {
          id: 'ec-p1',
          phaseLabel: 'Phase 1 · Circuits, Breadboards & C Logic',
          windowLabel: 'Months 1–2',
          focusAreas: [
            'Ohm’s Law, KVL/KCL, Voltage Dividers & Safe LED Resistor Sizing',
            'C Variables, Loops & Functions',
            'Simulate First Circuits in Tinkercad / LTspice',
          ],
          outcomeSummary: 'Build confidence analyzing DC circuits and writing error-free C code.',
        },
        {
          id: 'ec-p2',
          phaseLabel: 'Phase 2 · Digital Gates, Bitwise C & First Event',
          windowLabel: 'Months 3–4',
          focusAreas: [
            'Binary, Hex, Truth Tables & Half-Adder Logic Gates',
            'Bitwise Masks (`&`, `|`, `<<`) & GitHub Lab Documentation',
            'Attend Event #1 (Arduino / IEEE Hardware Workshop)',
          ],
          outcomeSummary: 'Connect digital hardware gates directly with C bit-level thinking.',
        },
        {
          id: 'ec-p3',
          phaseLabel: 'Phase 3 · Sensor & Actuator Prototyping',
          windowLabel: 'Months 5–6',
          focusAreas: [
            'Build 1 Working Prototype (Ultrasonic Counter or Obstacle-Avoiding Bot)',
            'Datasheet & 3.3V/5V Logic-Level Verification Habits',
            explorerPath
              ? `${explorerPath.shortTitle}: ${explorerPath.firstYearMilestones[0]}`
              : 'Compare Embedded/IoT vs VLSI Chip Design in Career Explorer',
          ],
          outcomeSummary: 'Deliver a working sensor-to-actuator build documented cleanly on GitHub.',
        },
        {
          id: 'ec-p4',
          phaseLabel: 'Phase 4 · Makeathons & Engineering Math Readiness',
          windowLabel: `Through ${yearEnd}`,
          focusAreas: [
            'Complete Events #2 & #3 (IoT Makeathon / Circuit Debugging)',
            'Transforms/Complex Math & Quantitative Aptitude Practice',
            customTitles.length > 0
              ? `Custom Goal: ${customTitles[0]}`
              : 'Publish 2 Hardware + C Repos on GitHub',
          ],
          outcomeSummary:
            'Finish 1st year with real breadboard/Arduino experience and strong embedded C roots.',
        },
      ];
    case 'EEE':
      return [
        {
          id: 'ee-p1',
          phaseLabel: 'Phase 1 · DC/AC Networks & Electrical Safety',
          windowLabel: 'Months 1–2',
          focusAreas: [
            'KVL/KCL, RMS vs Peak AC Voltage & kWh Billing',
            'C Loops & Threshold Monitoring Basics',
            'Earthing, Fuse/MCB Selection & Lab Safety',
          ],
          outcomeSummary: 'Master core circuit safety and AC power math cleanly.',
        },
        {
          id: 'ee-p2',
          phaseLabel: 'Phase 2 · Transformers, Power Factor & First Event',
          windowLabel: 'Months 3–4',
          focusAreas: [
            'Transformer Turns Ratios, Core Laminations & Why AC Matters',
            'Complex Impedance & Power Factor Intuition',
            'Attend Event #1 (EV / Solar Energy Workshop)',
          ],
          outcomeSummary: 'Understand how real transformers, motors, and grid power behave.',
        },
        {
          id: 'ee-p3',
          phaseLabel: 'Phase 3 · Smart Sensor & Relay Control Prototype',
          windowLabel: 'Months 5–6',
          focusAreas: [
            'LDR Night Controller or Low-Voltage Overvoltage Safety Prototype',
            'Relay & Optocoupler Isolation Habits',
            explorerPath
              ? `${explorerPath.shortTitle}: ${explorerPath.firstYearMilestones[0]}`
              : 'Compare EV Powertrains vs Industrial Automation in Career Explorer',
          ],
          outcomeSummary: 'Combine microcontroller sensing safely with relay-switched loads.',
        },
        {
          id: 'ee-p4',
          phaseLabel: 'Phase 4 · Energy Contests & Phasor Mastery',
          windowLabel: `Through ${yearEnd}`,
          focusAreas: [
            'Complete Events #2 & #3 (Energy Hackathon / Robotics Build)',
            'Aptitude & Phasor Arithmetic Drills',
            customTitles.length > 0
              ? `Custom Goal: ${customTitles[0]}`
              : 'Documented Electrical Lab & Prototype Portfolio',
          ],
          outcomeSummary: 'Enter 2nd year ready for Electrical Machines, Power Systems, and Control.',
        },
      ];
    case 'CSM':
    case 'AI & Data Science':
      return [
        {
          id: 'ai-p1',
          phaseLabel: 'Phase 1 · C Foundations, Python & Git Hygiene',
          windowLabel: 'Months 1–2',
          focusAreas: [
            'C Control Flow, Arrays & Functions',
            'Python Lists, Dicts & Missing-Value Handling',
            'Git Commits & `.gitignore` Discipline',
          ],
          outcomeSummary: 'Build dual fluency in systems C and data-ready Python.',
        },
        {
          id: 'ai-p2',
          phaseLabel: 'Phase 2 · Linear Algebra Intuition & First AI Event',
          windowLabel: 'Months 3–4',
          focusAreas: [
            'Probability, Vectors & Linear Regression Intuition',
            'Train/Test Split & Overfitting Prevention',
            'Attend Event #1 (Python/ML Workshop or Codeathon)',
          ],
          outcomeSummary: 'Understand how models generalize without blindly trusting accuracy.',
        },
        {
          id: 'ai-p3',
          phaseLabel: 'Phase 3 · First Prediction Mini-Project & GitHub',
          windowLabel: 'Months 5–6',
          focusAreas: [
            'Ship 1 Beginner Project (Score Predictor or Spam Classifier)',
            'GitHub Feature Branching & Clean Model READMEs',
            explorerPath
              ? `${explorerPath.shortTitle}: ${explorerPath.firstYearMilestones[0]}`
              : 'Compare AI/ML vs Data Analytics Tracks',
          ],
          outcomeSummary: 'Publish a reproducible beginner data/ML repo with honest evaluation.',
        },
        {
          id: 'ai-p4',
          phaseLabel: 'Phase 4 · Responsible AI, Aptitude & Hackathons',
          windowLabel: `Through ${yearEnd}`,
          focusAreas: [
            'Complete Events #2 & #3 (AI Jam / Hackathon)',
            'Data Leakage, Bias & Prompt Verification Drills',
            customTitles.length > 0
              ? `Custom Goal: ${customTitles[0]}`
              : 'Published C + Python Portfolio on GitHub',
          ],
          outcomeSummary: 'Finish 1st year ready for Data Structures, Statistics, and Applied ML.',
        },
      ];
    case 'CSE':
    case 'IT':
    default:
      return [
        {
          id: 'phase-1',
          phaseLabel: 'Phase 1 · Foundations & Workflow',
          windowLabel: 'Months 1–2',
          focusAreas: [
            'C Syntax, Loops, Arrays & Strings',
            'Git Basics & First GitHub Repo',
            'Quantitative Aptitude Basics & AI Prompt Safety',
          ],
          outcomeSummary:
            'Build comfortable problem-solving habits in C and save every exercise cleanly on GitHub.',
        },
        {
          id: 'phase-2',
          phaseLabel: 'Phase 2 · Deepening Logic & First Events',
          windowLabel: 'Months 3–4',
          focusAreas: [
            'C Pointers, Structs & Menu-Driven CLI Project',
            'Java Classes, Objects & Encapsulation',
            'Attend Technical Event #1 (Workshop / Codeathon)',
          ],
          outcomeSummary:
            'Ship a modular C mini-project, transition into Java OOP, and complete your first live event.',
        },
        {
          id: 'phase-3',
          phaseLabel: 'Phase 3 · Applied Java, Branching & Path Milestones',
          windowLabel: 'Months 5–6',
          focusAreas: [
            'Java Collections (`ArrayList`, `HashMap`) & Mini-Project',
            'Git Branching, Pull Requests & Project READMEs',
            explorerPath
              ? `${explorerPath.shortTitle}: ${explorerPath.firstYearMilestones[0]}`
              : 'Career Explorer Deep-Dive across 2–3 software roles',
          ],
          outcomeSummary:
            'Connect first-year fundamentals to real software engineering workflows and your career path.',
        },
        {
          id: 'phase-4',
          phaseLabel: 'Phase 4 · Capstone, Aptitude Fluency & Event Goal',
          windowLabel: `Through ${yearEnd}`,
          focusAreas: [
            'Complete Technical Events #2 & #3 (Hackathon / Contest)',
            'Aptitude Quant + Logic + Verbal Mixed Drills',
            ...(customTitles.length > 0
              ? [`Custom Goal Focus: ${customTitles.slice(0, 2).join(', ')}`]
              : [
                  explorerPath
                    ? `${explorerPath.shortTitle} Beginner Portfolio Piece`
                    : 'Beginner Capstone Project Published on GitHub',
                ]),
          ],
          outcomeSummary:
            'Finish 1st year with demonstrable C & Java projects, active GitHub repos, 2–3 technical events, and confident direction.',
        },
      ];
  }
}
