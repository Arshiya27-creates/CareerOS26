import type {
  BTechBranch,
  CareerPathId,
  GoalDomainCategory,
  QuizQuestion,
  ShortTermGoal,
  StudyTaskType,
} from '../types';

export interface DepartmentConfig {
  id: BTechBranch;
  displayName: string;
  shortLabel: string;
  fullFirstYearPlanSupported: boolean;
  summary: string;
  pendingNotice?: string;
  recommendedNextSteps: string[];
}

export const DEPARTMENT_CONFIGS: Record<BTechBranch, DepartmentConfig> = {
  CSE: {
    id: 'CSE',
    displayName: 'Computer Science & Engineering (CSE)',
    shortLabel: 'CSE',
    fullFirstYearPlanSupported: true,
    summary:
      'Full CSE 1st-Year Foundation Plan: C programming, Java, Git & GitHub, technical events (2–3 target), aptitude, responsible AI usage, and Career Explorer milestones.',
    recommendedNextSteps: [
      'Adopt or customize the suggested CSE 1st-year starter goals (C, Java, Git, events, aptitude, AI) with your own timeline.',
      'Explore CSE career paths in Career Explorer and pick a tentative long-term direction.',
    ],
  },
  CSM: {
    id: 'CSM',
    displayName: 'CSE — Artificial Intelligence & Machine Learning (CSM)',
    shortLabel: 'CSM',
    fullFirstYearPlanSupported: true,
    summary:
      'Full CSM 1st-Year Plan: C fundamentals, Python & NumPy data workflows, linear algebra/probability intuition, Git & GitHub, 2–3 AI/tech events, and responsible AI evaluation.',
    recommendedNextSteps: [
      'Build dual fluency in C logic and clean Python data workflows at 1–2 hours/day.',
      'Compare AI/ML and Data Analytics paths in Career Explorer and join beginner AI jams.',
    ],
  },
  ECE: {
    id: 'ECE',
    displayName: 'Electronics & Communication Engineering (ECE)',
    shortLabel: 'ECE',
    fullFirstYearPlanSupported: true,
    summary:
      'Full ECE 1st-Year Plan: Basic Electronics (KVL/KCL, LEDs, diodes), C & bitwise embedded logic, Digital Logic & Arduino sensors, Git documentation, and 2–3 hardware events.',
    recommendedNextSteps: [
      'Pair DC/digital simulation in Tinkercad with beginner C & bitwise register practice.',
      'Explore Embedded Systems/IoT and VLSI Chip Design in Career Explorer.',
    ],
  },
  EEE: {
    id: 'EEE',
    displayName: 'Electrical & Electronics Engineering (EEE)',
    shortLabel: 'EEE',
    fullFirstYearPlanSupported: true,
    summary:
      'Full EEE 1st-Year Plan: DC/AC networks & power factor, transformers & motors, C & relay-safe sensor prototyping, phasor math/aptitude, and 2–3 EV/energy events.',
    recommendedNextSteps: [
      'Master AC RMS/power factor, transformer ratios, and relay isolation safety calmly.',
      'Compare EV Power Systems and Industrial Automation tracks in Career Explorer.',
    ],
  },
  Mechanical: {
    id: 'Mechanical',
    displayName: 'Mechanical Engineering',
    shortLabel: 'Mechanical',
    fullFirstYearPlanSupported: true,
    summary:
      'Full Mechanical 1st-Year Plan: Engineering Graphics & 2D/3D CAD (Fusion 360/Onshape), Engineering Mechanics (FBDs) & Materials, Workshop Prototyping, C/Python unit calculators, and 2–3 design/SAE events.',
    recommendedNextSteps: [
      'Practice orthographic projections, 3D CAD fillets/gears, and clean Free-Body Diagrams.',
      'Explore CAD Product Design, Robotics/EV, and Smart Manufacturing in Career Explorer.',
    ],
  },
  Civil: {
    id: 'Civil',
    displayName: 'Civil Engineering',
    shortLabel: 'Civil',
    fullFirstYearPlanSupported: true,
    summary:
      'Full Civil 1st-Year Plan: Engineering Drawing & AutoCAD layers, Truss/Concrete Mechanics, Surveying & Contour Leveling, Quantity Estimation math, and 2–3 bridge/BIM events.',
    recommendedNextSteps: [
      'Build clean AutoCAD floor-plan layering, leveling checks, and concrete/truss intuition.',
      'Compare Structural Design and BIM/Smart City tracks inside Career Explorer.',
    ],
  },
  'AI & Data Science': {
    id: 'AI & Data Science',
    displayName: 'AI & Data Science',
    shortLabel: 'AI & DS',
    fullFirstYearPlanSupported: true,
    summary:
      'Full AI & DS 1st-Year Plan: C logic, Python data cleaning & ML evaluation, probability/linear algebra, Git & GitHub, 2–3 data/AI events, and responsible AI ethics.',
    recommendedNextSteps: [
      'Practice messy-CSV cleaning, leakage-free train/test splits, and GitHub notebooks.',
      'Compare AI/ML and Data Science paths inside Career Explorer.',
    ],
  },
  IT: {
    id: 'IT',
    displayName: 'Information Technology (IT)',
    shortLabel: 'IT',
    fullFirstYearPlanSupported: true,
    summary:
      'Full IT 1st-Year Plan: C programming, Java OOP & web foundations, Git & GitHub publishing, 2–3 hackathons/workshops, quantitative aptitude, and responsible AI usage.',
    recommendedNextSteps: [
      'Build clean C & Java console projects and publish every milestone to GitHub.',
      'Explore Full-Stack, Cloud/DevOps, and Cybersecurity in Career Explorer.',
    ],
  },
};

export const PRIMARY_BTECH_DEPARTMENTS: BTechBranch[] = [
  'CSE',
  'CSM',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
];

export function createCseFirstYearRequiredGoals(academicYearEndISO: string): ShortTermGoal[] {
  return [
    {
      id: 'goal-cse-c',
      title: 'C Programming Fundamentals & Problem-Solving',
      description:
        'Build strong, demonstrable proficiency in C programming through core syntax, pointers, arrays, strings, problem-solving exercises, and small CLI projects.',
      whyItMatters:
        'C is the first systems language in BTech CSE—it teaches you how memory, loops, and functions actually work inside the computer so every later language makes sense.',
      category: 'c_prog',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 180,
      measurableMilestones: [
        'Write clean loops, functions, and pattern/logic programs without syntax errors',
        'Solve 30+ beginner C problems covering arrays, strings, and pointers',
        'Build and test a small menu-driven C CLI project (e.g., student gradebook)',
      ],
    },
    {
      id: 'goal-cse-java',
      title: 'Java & Object-Oriented Foundations',
      description:
        'Learn Java as a high-level programming language—moving from control flow and methods to classes, OOP principles, collections, and a beginner project.',
      whyItMatters:
        'Java introduces clean Object-Oriented design used across enterprise backends, Android foundations, and technical interviews.',
      category: 'java',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 150,
      measurableMilestones: [
        'Master Java data types, control flow, arrays, and methods',
        'Design classes, objects, constructors, and basic inheritance cleanly',
        'Complete a small console Java project with file or collection storage',
      ],
    },
    {
      id: 'goal-cse-git',
      title: 'Git & GitHub Portfolio Publishing',
      description:
        'Learn version control fundamentals: initializing repositories, meaningful commits, branching, merging, resolving simple conflicts, and publishing clean READMEs.',
      whyItMatters:
        'Almost every hackathon, internship, and software team collaborates on GitHub—having clean published repositories proves you can ship real work.',
      category: 'git_github',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'high',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Create a GitHub profile and push your first C or Java practice repository',
        'Practice branching, pull requests, and writing clear README files',
        'Publish at least 2 mini-projects with clean commit history',
      ],
    },
    {
      id: 'goal-cse-events',
      title: 'Participate in 2–3 Technical Events',
      description:
        'Take part in at least 2 technical events (aiming for 3) across college hackathons, codeathons, coding contests, or hands-on workshops before year-end.',
      whyItMatters:
        'Events help you meet peers, build under a friendly deadline, discover what excites you, and break out of passive classroom-only learning.',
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
        'Attend Event #1 (beginner workshop or campus codeathon)',
        'Participate in Event #2 (collaborative hackathon or coding contest)',
        'Target Event #3 to reflect on teamwork and showcase a prototype',
      ],
    },
    {
      id: 'goal-cse-aptitude',
      title: 'Aptitude Practice (Quant, Logic & Verbal)',
      description:
        'Build steady reasoning fluency through bite-sized weekly practice in quantitative math, logical puzzles, and clear verbal comprehension.',
      whyItMatters:
        'Logical and quantitative thinking strengthens algorithm reasoning and prepares you gradually for scholarship tests and campus placements without last-minute cramming.',
      category: 'aptitude',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 90,
      measurableMilestones: [
        'Practice ratios, percentages, number systems, and time-speed basics',
        'Solve weekly pattern, sequence, and syllogism logical puzzles',
        'Practice concise technical reading comprehension & structured explanation',
      ],
    },
    {
      id: 'goal-cse-ai',
      title: 'Effective & Responsible AI Tool Literacy',
      description:
        'Learn to use AI assistants responsibly—writing clear context-rich prompts, verifying code/outputs line-by-line, protecting private data, and recognizing hallucinations.',
      whyItMatters:
        'Great engineers use AI to accelerate understanding rather than blindly copy-pasting code they cannot debug or explain in a viva or interview.',
      category: 'ai_tools',
      isRequired: false,
      isSuggested: true,
      durationValue: 6,
      durationUnit: 'months',
      targetDateISO: academicYearEndISO,
      priority: 'medium',
      estimatedWeeklyMinutes: 60,
      measurableMilestones: [
        'Practice structured prompting (role, constraints, test cases, step-by-step)',
        'Trace and verify AI-generated C/Java snippets before running them',
        'Apply privacy rules (never paste passwords, keys, or personal data)',
      ],
    },
  ];
}

export interface TaskBlueprint {
  key: string;
  title: string;
  topic: string;
  domainCategory: GoalDomainCategory;
  goalId: string;
  goalLabel: string;
  taskType: StudyTaskType;
  baseMinutes: number;
  instructionsBeginner: string;
  instructionsExploring: string;
  learningOutcome: string;
  completionCriterion: string;
  quiz: QuizQuestion[];
}

export const CSE_TASK_BLUEPRINTS: TaskBlueprint[] = [
  {
    key: 'c-vars-loops',
    title: 'C Basics: Variables, Types & Loop Patterns',
    topic: 'C Control Flow & Dry-Run Tracing',
    domainCategory: 'c_prog',
    goalId: 'goal-cse-c',
    goalLabel: 'C Programming',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Review int, float, char format specifiers (%d, %f, %c), then hand-trace a `for` loop and write a program printing a number triangle and sum of N numbers.',
    instructionsExploring:
      'Compare `for`, `while`, and `do-while` boundary conditions; write a prime-check and digit-reversal utility in C with clear edge-case handling for 0 and negatives.',
    learningOutcome:
      'Understand how C stores typed values and executes loop conditions step by step.',
    completionCriterion: 'Trace loop iterations cleanly and pass the 3-question C basics check.',
    quiz: [
      {
        id: 'c1-q1',
        question: 'In C, what happens if you perform integer division `5 / 2` and store it in an `int`?',
        options: [
          'It evaluates to 2 (the fractional part is truncated)',
          'It rounds up to 3 automatically',
          'It produces 2.5 inside an int',
          'It causes a compile-time syntax error',
        ],
        correctIndex: 0,
        explanation: 'Integer division in C truncates toward zero, so `5 / 2` evaluates to `2`.',
      },
      {
        id: 'c1-q2',
        question: 'Which format specifier is used with `printf` to print a single character `char` in C?',
        options: ['%c', '%s', '%d', '%f'],
        correctIndex: 0,
        explanation: '`%c` prints a single character, while `%s` expects a null-terminated string.',
      },
      {
        id: 'c1-q3',
        question: 'When is a `do-while` loop guaranteed to differ from a `while` loop?',
        options: [
          'When the condition is initially false, `do-while` still runs its body once',
          'A `do-while` loop cannot use an integer counter',
          'A `while` loop always runs at least once',
          'They behave identically in every possible case',
        ],
        correctIndex: 0,
        explanation: '`do-while` checks the loop condition after the first pass, ensuring at least one execution.',
      },
    ],
  },
  {
    key: 'c-arrays-strings',
    title: 'C Practice: Arrays, Strings & Boundary Safety',
    topic: 'C Arrays & Null-Terminated Strings',
    domainCategory: 'c_prog',
    goalId: 'goal-cse-c',
    goalLabel: 'C Programming',
    taskType: 'practice',
    baseMinutes: 45,
    instructionsBeginner:
      'Write a C program to find the largest element in an array of 5 marks, and trace why C strings end with `\\0`.',
    instructionsExploring:
      'Implement manual string length and palindrome check in C without `<string.h>`, verifying array index bounds (`0` to `n-1`).',
    learningOutcome:
      'Avoid off-by-one bugs and understand contiguous memory indexing in C.',
    completionCriterion: 'Complete the array/string dry-run and pass the C arrays quiz.',
    quiz: [
      {
        id: 'c2-q1',
        question: 'What is the valid index range for a C array declared as `int scores[6];`?',
        options: ['0 to 5', '1 to 6', '0 to 6', '-1 to 5'],
        correctIndex: 0,
        explanation: 'C arrays use zero-based indexing, so 6 elements live at indices 0 through 5.',
      },
      {
        id: 'c2-q2',
        question: 'How much array size is needed to safely store the C string `"CSE"`?',
        options: [
          'At least 4 bytes (3 characters + the `\\0` null terminator)',
          'Exactly 3 bytes',
          '1 byte',
          '10 bytes minimum',
        ],
        correctIndex: 0,
        explanation: 'Every C string needs one extra byte for the terminating `\\0` character.',
      },
      {
        id: 'c2-q3',
        question: 'Why is accessing `arr[6]` on `int arr[6]` dangerous in C?',
        options: [
          'C does not perform automatic bounds checking, leading to undefined behavior',
          'C automatically expands the array size at runtime',
          'The compiler converts it into index 0',
          'It always prints zero safely',
        ],
        correctIndex: 0,
        explanation: 'Out-of-bounds access causes undefined behavior or corrupts neighboring memory.',
      },
    ],
  },
  {
    key: 'c-pointers-project',
    title: 'C Mini-Project: Functions, Pointers & Student Gradebook',
    topic: 'C Pointers, Functions & Modular Code',
    domainCategory: 'c_prog',
    goalId: 'goal-cse-c',
    goalLabel: 'C Programming',
    taskType: 'project',
    baseMinutes: 50,
    instructionsBeginner:
      'Trace how `&x` gives a variable address and `*p` reads/updates it via a `swap(&a, &b)` function, then start a menu-driven student marks CLI.',
    instructionsExploring:
      'Modularize a menu-driven C Student Gradebook using `struct` + pointer parameters so functions update records cleanly without global variables.',
    learningOutcome:
      'Demystify pointers (`&` and `*`) and organize small C projects into reusable functions.',
    completionCriterion: 'Explain pass-by-value vs pointer parameter and pass the C pointers quiz.',
    quiz: [
      {
        id: 'c3-q1',
        question: 'What does the `&` operator return when placed before a variable `num` in C (`&num`)?',
        options: [
          'The memory address where `num` is stored',
          'The square root of `num`',
          'A copy of `num` doubled',
          'A boolean true/false flag',
        ],
        correctIndex: 0,
        explanation: '`&` is the address-of operator, returning the memory location of a variable.',
      },
      {
        id: 'c3-q2',
        question: 'Why must a `swap` function in C take pointer parameters (`int *a, int *b`)?',
        options: [
          'Because regular arguments are passed by value (copies), so modifying them would not affect the caller’s variables',
          'Because C forbids `int` parameters in helper functions',
          'Because pointers run twice as fast on integers',
          'Because `void` functions cannot access local variables',
        ],
        correctIndex: 0,
        explanation: 'Pass-by-value copies arguments; passing addresses lets the function update the original variables.',
      },
      {
        id: 'c3-q3',
        question: 'Before dereferencing a pointer `int *ptr`, what is a good defensive habit?',
        options: [
          'Ensure `ptr` is initialized and not `NULL`',
          'Cast it to `float` first',
          'Add 100 to its address',
          'Declare it inside `printf`',
        ],
        correctIndex: 0,
        explanation: 'Dereferencing an uninitialized or `NULL` pointer causes crashes (segmentation faults).',
      },
    ],
  },
  {
    key: 'git-basics',
    title: 'Git & GitHub: Init, Add, Commit & Meaningful History',
    topic: 'Version Control & First Repository',
    domainCategory: 'git_github',
    goalId: 'goal-cse-git',
    goalLabel: 'Git & GitHub',
    taskType: 'learn',
    baseMinutes: 35,
    instructionsBeginner:
      'Practice the 3-stage flow (Working Folder → `git add` Staging → `git commit -m`) and create a clean `README.md` explaining what your first C program does.',
    instructionsExploring:
      'Initialize a repo with `.gitignore` (excluding compiled `.exe`/`a.out` binaries), stage selectively, and push to GitHub with descriptive commits.',
    learningOutcome:
      'Track code changes safely instead of saving folders named `final_v2_real`.',
    completionCriterion: 'Explain working directory vs staging vs commit and pass the Git basics quiz.',
    quiz: [
      {
        id: 'git1-q1',
        question: 'What is the purpose of `git add <file>` before running `git commit`?',
        options: [
          'It moves changes into the staging area so you choose exactly what goes into the next snapshot',
          'It immediately uploads your code to GitHub',
          'It deletes untracked files automatically',
          'It compiles C and Java programs',
        ],
        correctIndex: 0,
        explanation: '`git add` stages selected changes before `git commit` records the snapshot locally.',
      },
      {
        id: 'git1-q2',
        question: 'Why should `.gitignore` exclude compiled outputs like `*.out` or `*.class`?',
        options: [
          'Compiled binaries change on every build and crowd the repository; source code should be tracked instead',
          'GitHub deletes repositories that have folders',
          '`.gitignore` encrypts your password',
          'Without `.gitignore`, Git cannot create branches',
        ],
        correctIndex: 0,
        explanation: 'Tracking source code while ignoring machine-generated build artifacts keeps repos clean.',
      },
      {
        id: 'git1-q3',
        question: 'Which commit message is clearest for teammates and future employers?',
        options: [
          '"Add array bounds validation to student gradebook CLI"',
          '"asdf"',
          '"changes"',
          '"fix stuff"',
        ],
        correctIndex: 0,
        explanation: 'Clear, specific commit messages explain what changed and why.',
      },
    ],
  },
  {
    key: 'git-branches',
    title: 'GitHub Workflow: Branches, Pull Requests & READMEs',
    topic: 'Branching & Publishing Student Projects',
    domainCategory: 'git_github',
    goalId: 'goal-cse-git',
    goalLabel: 'Git & GitHub',
    taskType: 'practice',
    baseMinutes: 35,
    instructionsBeginner:
      'Learn why developers create a feature branch (`git checkout -b feature-help`) instead of editing `main` directly during team hackathons.',
    instructionsExploring:
      'Create a feature branch, make 2 commits, merge or open a Pull Request on GitHub, and structure your project README (Goal, How to Run, Screenshots).',
    learningOutcome:
      'Collaborate safely with classmates without overwriting each other’s code.',
    completionCriterion: 'Understand branch isolation and Pull Requests, and pass the Git workflow quiz.',
    quiz: [
      {
        id: 'git2-q1',
        question: 'Why create a new branch before experimenting with a risky feature?',
        options: [
          'It keeps `main` working and stable while you test changes in isolation',
          'It doubles your GitHub storage quota',
          'Git forbids committing more than 3 times on `main`',
          'Branches automatically fix compiler errors',
        ],
        correctIndex: 0,
        explanation: 'Branching lets you build and test features independently without breaking `main`.',
      },
      {
        id: 'git2-q2',
        question: 'What is a Pull Request (PR) on GitHub primarily used for?',
        options: [
          'Proposing branch changes for review and discussion before merging into another branch',
          'Downloading code without an internet connection',
          'Resetting your laptop operating system',
          'Paying for cloud servers',
        ],
        correctIndex: 0,
        explanation: 'A PR invites review, automated checks, and discussion before merging.',
      },
      {
        id: 'git2-q3',
        question: 'What belongs in a strong beginner project `README.md`?',
        options: [
          'What the project does, tech used, and clear steps to compile/run it',
          'Your personal database passwords and API keys',
          'Only a single blank line',
          'All compiled binary machine code pasted as text',
        ],
        correctIndex: 0,
        explanation: 'A great README helps anyone understand and run your project in under two minutes.',
      },
    ],
  },
  {
    key: 'java-oop-intro',
    title: 'Java Foundations: JVM, Classes & Objects Mental Model',
    topic: 'From C Procedures to Java Objects',
    domainCategory: 'java',
    goalId: 'goal-cse-java',
    goalLabel: 'Java Fundamentals',
    taskType: 'learn',
    baseMinutes: 45,
    instructionsBeginner:
      'Understand how `javac` compiles `.java` into bytecode for the JVM, and build your first `Student` class with two fields and a `displayInfo()` method.',
    instructionsExploring:
      'Design a `BankAccount` or `Course` class in Java with constructors, `private` fields, getters/setters, and input validation.',
    learningOutcome:
      'Grasp classes as blueprints and objects as real instances with state + behavior.',
    completionCriterion: 'Distinguish class vs object and pass the Java OOP basics quiz.',
    quiz: [
      {
        id: 'java1-q1',
        question: 'How does Java achieve "Write Once, Run Anywhere" across Windows, macOS, and Linux?',
        options: [
          'Java compiles to platform-independent bytecode that runs on each OS’s Java Virtual Machine (JVM)',
          'Java runs only inside web browsers',
          'Java skips compilation completely',
          'Java converts every file into C header files first',
        ],
        correctIndex: 0,
        explanation: 'Bytecode runs consistently on any machine with a compatible JVM.',
      },
      {
        id: 'java1-q2',
        question: 'In Java OOP, what is the relationship between a Class and an Object?',
        options: [
          'A class is the blueprint/template; an object is a concrete instance created from it with `new`',
          'An object is compiled before any class exists',
          'They are different names for loops',
          'A class can only hold integers, never methods',
        ],
        correctIndex: 0,
        explanation: 'Classes define structure and behavior; objects are individual instances in memory.',
      },
      {
        id: 'java1-q3',
        question: 'Why mark class fields `private` and expose controlled methods (encapsulation)?',
        options: [
          'To protect internal state from invalid direct changes (like negative balances)',
          'To hide code from the compiler',
          'To prevent `main()` from running',
          'To avoid writing constructors',
        ],
        correctIndex: 0,
        explanation: 'Encapsulation enforces validation and keeps internal data consistent.',
      },
    ],
  },
  {
    key: 'java-collections-project',
    title: 'Java Practice: ArrayList, Inheritance & Mini-Project',
    topic: 'Collections, Polymorphism & Practical Exercises',
    domainCategory: 'java',
    goalId: 'goal-cse-java',
    goalLabel: 'Java Fundamentals',
    taskType: 'project',
    baseMinutes: 50,
    instructionsBeginner:
      'Compare fixed Java arrays with `ArrayList<String>` and build a mini Task List console app that adds, lists, and marks tasks done.',
    instructionsExploring:
      'Use an `ArrayList` of custom objects + `HashMap` lookup in a console Campus Event Tracker, handling invalid menu inputs with `try/catch`.',
    learningOutcome:
      'Use resizable collections and safe exception handling in practical Java mini-projects.',
    completionCriterion: 'Build the collection-backed exercise and pass the Java practice quiz.',
    quiz: [
      {
        id: 'java2-q1',
        question: 'When is `ArrayList<String>` usually more convenient than a fixed `String[]` array in Java?',
        options: [
          'When you don’t know in advance how many items the user will add or remove',
          'When you want the size locked permanently at compile time',
          'When storing primitive `int` directly without wrapper types',
          'When you want to disable loops',
        ],
        correctIndex: 0,
        explanation: '`ArrayList` resizes dynamically as elements are added or removed.',
      },
      {
        id: 'java2-q2',
        question: 'What happens if you compare two Java `String` contents with `==` instead of `.equals()`?',
        options: [
          '`==` checks whether they point to the same object reference in memory, not whether their characters match',
          '`==` always returns true for strings of the same length',
          '`.equals()` causes a compile error on Strings',
          'There is no difference in Java',
        ],
        correctIndex: 0,
        explanation: 'Always use `.equals()` to compare `String` text content reliably in Java.',
      },
      {
        id: 'java2-q3',
        question: 'Why use a `try / catch` block around `Scanner` numeric input in a menu app?',
        options: [
          'To handle invalid text like `"abc"` gracefully instead of crashing the program',
          'To speed up CPU clock speed',
          'To automatically push code to GitHub',
          'To delete local files',
        ],
        correctIndex: 0,
        explanation: 'Catching `InputMismatchException` or `NumberFormatException` lets you re-prompt calmly.',
      },
    ],
  },
  {
    key: 'aptitude-quant-logic',
    title: 'Aptitude Sprint: Ratios, Percentages & Logical Patterns',
    topic: 'Quantitative & Logical Reasoning Warmup',
    domainCategory: 'aptitude',
    goalId: 'goal-cse-aptitude',
    goalLabel: 'Aptitude Practice',
    taskType: 'practice',
    baseMinutes: 35,
    instructionsBeginner:
      'Solve 6 untimed accuracy-first problems on percentages, averages, and number series—writing down your 2-step method for each.',
    instructionsExploring:
      'Solve 10 timed questions mixing time-work ratios, permutations basics, and syllogism deductions; review every wrong assumption.',
    learningOutcome:
      'Build calm analytical accuracy across quantitative ratios and logical deduction.',
    completionCriterion: 'Solve the practice set and pass the aptitude check-in quiz.',
    quiz: [
      {
        id: 'apt1-q1',
        question: 'If a laptop price increases by 20% from ₹40,000 and then gets a 10% discount on the new price, what is the final price?',
        options: ['₹43,200', '₹44,000', '₹42,000', '₹40,000'],
        correctIndex: 0,
        explanation: '40,000 + 20% = 48,000. 10% off 48,000 = 48,000 - 4,800 = ₹43,200.',
      },
      {
        id: 'apt1-q2',
        question: 'Find the next number in the pattern: 3, 7, 15, 31, 63, ?',
        options: ['127', '126', '95', '125'],
        correctIndex: 0,
        explanation: 'Each term doubles the previous term and adds 1 (`63 × 2 + 1 = 127`).',
      },
      {
        id: 'apt1-q3',
        question: 'Two study partners take 6 hours together to build a module. If Partner A works twice as fast as Partner B, how long would Partner A take alone?',
        options: ['9 hours', '12 hours', '18 hours', '4 hours'],
        correctIndex: 0,
        explanation: 'Combined rate = 1/6 = 2x + x = 3x, so x = 1/18 and Partner A’s rate is 2x = 1/9 (9 hours).',
      },
    ],
  },
  {
    key: 'aptitude-verbal-prob',
    title: 'Aptitude Practice: Probability & Technical Verbal Clarity',
    topic: 'Counting, Probability & Logical Reading',
    domainCategory: 'aptitude',
    goalId: 'goal-cse-aptitude',
    goalLabel: 'Aptitude Practice',
    taskType: 'practice',
    baseMinutes: 35,
    instructionsBeginner:
      'Practice basic coin/dice sample spaces and read one short technical paragraph, summarizing its main claim and assumption in 2 sentences.',
    instructionsExploring:
      'Solve conditional probability word problems and identify logical fallacies or unsupported claims in short technical passages.',
    learningOutcome:
      'Connect probability intuition to computing and sharpen clear technical reading.',
    completionCriterion: 'Complete the reasoning drills and pass the quiz.',
    quiz: [
      {
        id: 'apt2-q1',
        question: 'You pick one quiz card randomly from 4 C cards and 6 Java cards. What is the probability it is a C card?',
        options: ['2/5 (40%)', '4/6 (66%)', '1/4 (25%)', '1/10 (10%)'],
        correctIndex: 0,
        explanation: '4 favorable out of 10 total = 4/10 = 2/5 = 40%.',
      },
      {
        id: 'apt2-q2',
        question: 'Statement: "All compiled C programs run on a CPU. My script runs on a CPU." What validly follows?',
        options: [
          'Nothing guarantees the script is a compiled C program (other languages also run on CPUs)',
          'The script must be written in C',
          'No Python program can run on a CPU',
          'C programs never use memory',
        ],
        correctIndex: 0,
        explanation: 'Affirming the consequent is a classic logical error; Python or Java also run on CPUs.',
      },
      {
        id: 'apt2-q3',
        question: 'Why does clear verbal comprehension matter in coding interviews and exams?',
        options: [
          'Problem statements often hide edge constraints in a single sentence—misreading wastes whole solutions',
          'Compilers check English grammar inside comments',
          'It replaces the need for test cases',
          'It is only useful for marketing teams',
        ],
        correctIndex: 0,
        explanation: 'Spotting subtle constraints early saves debugging time and prevents wrong assumptions.',
      },
    ],
  },
  {
    key: 'ai-tools-responsible',
    title: 'AI Tools Literacy: Structured Prompting & Output Verification',
    topic: 'Effective Prompting, Privacy & Hallucination Checks',
    domainCategory: 'ai_tools',
    goalId: 'goal-cse-ai',
    goalLabel: 'Responsible AI Tools',
    taskType: 'learn',
    baseMinutes: 35,
    instructionsBeginner:
      'Ask an AI tool to explain a `for` loop using a real-world analogy, then trace a small snippet by hand to spot any bugs or unclear assumptions.',
    instructionsExploring:
      'Compare a vague prompt ("write C sort") vs a structured prompt (constraints, memory limits, test cases), and build a 4-point checklist for verifying AI code & privacy.',
    learningOutcome:
      'Use AI as a study multiplier while staying accountable for correctness and privacy.',
    completionCriterion: 'Practice structured prompting + code verification and pass the AI literacy quiz.',
    quiz: [
      {
        id: 'ai1-q1',
        question: 'What is the biggest risk of pasting AI-generated C/Java code directly into your assignment without tracing it?',
        options: [
          'It may contain subtle logic bugs, deprecated APIs, or edge-case failures you cannot explain or debug',
          'The code automatically deletes your Git history',
          'AI code cannot compile on Windows',
          'Compilers charge money for AI-generated syntax',
        ],
        correctIndex: 0,
        explanation: 'AI models predict plausible text—you must verify logic, edge cases, and understand every line.',
      },
      {
        id: 'ai1-q2',
        question: 'Which item should NEVER be pasted into a public AI chat prompt?',
        options: [
          'API keys, database passwords, Aadhaar/ID numbers, or private teammate data',
          'A generic sorting algorithm question',
          'An explanation request about `printf` formatting',
          'A request for Java OOP practice ideas',
        ],
        correctIndex: 0,
        explanation: 'Never share secrets, credentials, or sensitive personal information in AI prompts.',
      },
      {
        id: 'ai1-q3',
        question: 'Which prompt gives the clearest, most verifiable help when debugging?',
        options: [
          '"Here is my 15-line C function, my input `[3, 1, 2]`, expected output `3`, and actual output `1`. Help me trace why line 8 misses index 0."',
          '"my code broken fix fast"',
          '"Write a 2000 line enterprise app with zero details"',
          '"Guess what error my laptop showed"',
        ],
        correctIndex: 0,
        explanation: 'Providing minimal code, expected output, and actual behavior leads to accurate learning.',
      },
    ],
  },
  {
    key: 'tech-events-prep',
    title: 'Technical Events Prep: Hackathon Pitch, Team Roles & Demo Checklist',
    topic: 'Preparing for Your 2–3 First-Year Tech Events',
    domainCategory: 'tech_events',
    goalId: 'goal-cse-events',
    goalLabel: 'Technical Events (2–3 Target)',
    taskType: 'event',
    baseMinutes: 40,
    instructionsBeginner:
      'Browse Beginner Workshops / Hackathons in Opportunities, pick 1 upcoming event to target, and draft a 3-sentence project pitch + team role list.',
    instructionsExploring:
      'Design a realistic 24-hour beginner hackathon scope (1 core working feature + clean README + 2-minute demo) and log any attended event in Progress.',
    learningOutcome:
      'Feel confident walking into your first workshop, codeathon, or hackathon without imposter syndrome.',
    completionCriterion: 'Complete your event readiness plan and pass the tech-events prep quiz.',
    quiz: [
      {
        id: 'ev1-q1',
        question: 'What is the smartest project strategy for a 1st-year student at a 24-hour beginner hackathon?',
        options: [
          'Pick one small, clear user problem and finish a working demo rather than starting 10 unfinished features',
          'Spend 20 hours setting up complex tools and leave nothing working at demo time',
          'Wait until senior year to attend any event',
          'Skip explaining the problem and show raw configuration files',
        ],
        correctIndex: 0,
        explanation: 'A focused, working prototype that clearly solves one problem beats half-built complexity every time.',
      },
      {
        id: 'ev1-q2',
        question: 'Why does CareerOS recommend targeting 2–3 technical events in 1st year?',
        options: [
          'To practice teamwork, learn from mentors/peers, and build real-world confidence early',
          'Because attending one event guarantees a full-time job',
          'Because classroom exams do not matter',
          'To replace all Git & C fundamentals',
        ],
        correctIndex: 0,
        explanation: 'Events accelerate peer learning, communication, and practical problem framing.',
      },
      {
        id: 'ev1-q3',
        question: 'Right after attending a workshop or codeathon, what helps lock in the benefit?',
        options: [
          'Push your notes/prototype to GitHub and write a 2-sentence takeaway of what you learned',
          'Delete all project files immediately',
          'Never talk to your teammates again',
          'Avoid reading documentation afterward',
        ],
        correctIndex: 0,
        explanation: 'Documenting takeaways and committing starter code turns one weekend into lasting proof of growth.',
      },
    ],
  },
  {
    key: 'review-catchup',
    title: 'Weekly Review & Gentle Catch-Up Buffer',
    topic: 'Consolidate Notes, Fix Weak Quiz Concepts & Git Push',
    domainCategory: 'c_prog',
    goalId: 'goal-cse-c',
    goalLabel: 'Core Review & Buffer',
    taskType: 'review',
    baseMinutes: 35,
    instructionsBeginner:
      'Re-read notes from any task this week that felt rushed, re-run 1 small C or Java exercise without looking at notes, and push your folder to GitHub.',
    instructionsExploring:
      'Revisit any quiz concept below 80%, refactor one messy function for readability, and tidy up your week’s commits.',
    learningOutcome:
      'Turn short-term exposure into lasting confidence without piling up backlog stress.',
    completionCriterion: 'Review one past concept cleanly and pass the reflection check.',
    quiz: [
      {
        id: 'rev1-q1',
        question: 'Why are built-in review & catch-up sessions essential in a full-year study timetable?',
        options: [
          'Spacing out recall strengthens memory and keeps college exam weeks from derailing your progress',
          'They exist only to make the calendar look longer',
          'Reviewing old notes erases new progress',
          'Software engineers never refactor or review old code',
        ],
        correctIndex: 0,
        explanation: 'Spaced repetition and buffer days keep learning sustainable across an entire academic year.',
      },
      {
        id: 'rev1-q2',
        question: 'When revisiting a program you wrote last week, what is the best sign you truly understood it?',
        options: [
          'You can trace what each function does and modify one behavior without breaking the rest',
          'You memorized the line numbers without knowing what the code computes',
          'The code only works when nobody changes the input',
          'You deleted all comments so it looks shorter',
        ],
        correctIndex: 0,
        explanation: 'Being able to explain and safely modify code proves genuine understanding.',
      },
      {
        id: 'rev1-q3',
        question: 'If you miss a study day due to college exams or family commitments, what is the healthiest response?',
        options: [
          'Rebalance upcoming tasks calmly and resume with one manageable session today',
          'Try to cram 8 hours in one night and burn out',
          'Quit the entire roadmap',
          'Skip fundamentals permanently',
        ],
        correctIndex: 0,
        explanation: 'Steady recovery beats guilt or burnout—every small step rebuilds momentum.',
      },
    ],
  },
];

export function getCareerPathMilestoneBlueprint(pathId: CareerPathId): TaskBlueprint {
  switch (pathId) {
    case 'frontend':
    case 'full_stack':
      return {
        key: `path-${pathId}`,
        title: 'Career Milestone: Semantic HTML, CSS Layout & DevTools',
        topic: 'Frontend & Web Building Blocks',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel: pathId === 'frontend' ? 'Frontend Track' : 'Full-Stack Track',
        taskType: 'project',
        baseMinutes: 45,
        instructionsBeginner:
          'Inspect a favorite website using Browser DevTools (F12) and build a clean 1-page semantic HTML profile with `<header>`, `<main>`, and CSS Flexbox.',
        instructionsExploring:
          'Build a responsive 2-column student card layout with CSS Grid/Flexbox and push it to GitHub Pages or a clean repository.',
        learningOutcome:
          'Connect your Career Explorer web goal into hands-on 1st-year visual building blocks.',
        completionCriterion: 'Understand semantic tags + box model and pass the web milestone quiz.',
        quiz: [
          {
            id: 'web-q1',
            question: 'Why prefer semantic HTML tags like `<nav>`, `<main>`, and `<button>` over plain `<div>` everywhere?',
            options: [
              'They give screen readers, keyboard users, and browsers clear structure and built-in behavior',
              'They automatically connect to SQL databases',
              'Browsers refuse to render `<div>` tags',
              'They remove the need for CSS',
            ],
            correctIndex: 0,
            explanation: 'Semantic tags make sites accessible, keyboard-friendly, and easier to maintain.',
          },
          {
            id: 'web-q2',
            question: 'In CSS Box Model, which property creates space *inside* a button’s border around its label?',
            options: ['`padding`', '`margin`', '`z-index`', '`position`'],
            correctIndex: 0,
            explanation: 'Padding sits inside the border; margin sits outside the border.',
          },
          {
            id: 'web-q3',
            question: 'What does `display: flex` make easy in UI layouts?',
            options: [
              'Aligning and spacing items cleanly along a row or column across screen sizes',
              'Encrypting user passwords',
              'Compiling C files in the browser',
              'Deleting local cookies',
            ],
            correctIndex: 0,
            explanation: 'Flexbox simplifies responsive alignment and distribution along an axis.',
          },
        ],
      };
    case 'backend':
    case 'cloud_devops':
      return {
        key: `path-${pathId}`,
        title:
          pathId === 'backend'
            ? 'Career Milestone: HTTP, JSON & How APIs Work'
            : 'Career Milestone: Linux CLI, Ports & Cloud Mental Model',
        topic:
          pathId === 'backend'
            ? 'Client-Server Requests, JSON & Status Codes'
            : 'Command-Line Navigation & Deployment Flow',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel: pathId === 'backend' ? 'Backend Track' : 'Cloud & DevOps Track',
        taskType: 'learn',
        baseMinutes: 45,
        instructionsBeginner:
          'Trace what happens when you open a link: DNS → HTTP Request (`GET` / `POST`) → Status Code (`200`, `404`, `500`) → JSON payload.',
        instructionsExploring:
          'Write a sample JSON schema for a student task list and inspect real HTTP status headers using DevTools Network tab or `curl`.',
        learningOutcome:
          'Demystify servers, status codes, and structured data exchange early in 1st year.',
        completionCriterion: 'Explain GET vs POST + common HTTP codes and pass the quiz.',
        quiz: [
          {
            id: 'srv-q1',
            question: 'Which HTTP status code indicates a request succeeded normally?',
            options: ['200 OK', '404 Not Found', '500 Internal Server Error', '401 Unauthorized'],
            correctIndex: 0,
            explanation: '2xx codes signal success; 200 OK is the standard success response.',
          },
          {
            id: 'srv-q2',
            question: 'Why do modern backend APIs commonly exchange data in JSON format?',
            options: [
              'It is lightweight, human-readable text supported natively across Java, JS, Python, and mobile apps',
              'JSON can only store images',
              'JSON replaces HTTPS encryption',
              'Browsers only allow JSON on Sundays',
            ],
            correctIndex: 0,
            explanation: 'JSON provides a clean, language-neutral key-value data format.',
          },
          {
            id: 'srv-q3',
            question: 'What does a 4xx status code (like 400 or 404) tell the client?',
            options: [
              'There was an issue with the client’s request or requested resource path',
              'The user’s monitor is unplugged',
              'The request created 4 new databases',
              'The internet speed doubled',
            ],
            correctIndex: 0,
            explanation: '4xx codes represent client-side request errors (bad input, auth missing, or missing route).',
          },
        ],
      };
    case 'ai_ml':
    case 'data_science':
      return {
        key: `path-${pathId}`,
        title:
          pathId === 'ai_ml'
            ? 'Career Milestone: Train/Test Splits & Responsible AI Thinking'
            : 'Career Milestone: Messy CSV Cleaning & SQL Thinking',
        topic:
          pathId === 'ai_ml'
            ? 'How Models Learn Without Memorizing'
            : 'Structured Questions, Tables & Visual Clarity',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel: pathId === 'ai_ml' ? 'AI & ML Track' : 'Data Analytics Track',
        taskType: 'learn',
        baseMinutes: 45,
        instructionsBeginner:
          'Understand why AI models must be tested on unseen data (train vs test split) just like students solving unseen exam questions.',
        instructionsExploring:
          'Sketch 3 questions you could answer from a student attendance CSV, noting what missing/dirty values you would check first.',
        learningOutcome:
          'Build authentic data & model evaluation habits before jumping into heavy frameworks.',
        completionCriterion: 'Pass the 3-question data & model intuition check.',
        quiz: [
          {
            id: 'ds-q1',
            question: 'Why split a dataset into separate training and test sets before reporting ML accuracy?',
            options: [
              'To check whether the model generalizes to unseen data rather than memorizing answers',
              'To delete half your useful records permanently',
              'Because Python only accepts 2 files',
              'To skip cleaning missing values',
            ],
            correctIndex: 0,
            explanation: 'Testing on held-out unseen data reveals genuine generalization vs memorization.',
          },
          {
            id: 'ds-q2',
            question: 'Before plotting an average score from a student CSV file, what should an analyst inspect first?',
            options: [
              'Missing values, duplicate rows, and impossible outliers (like score = 999)',
              'The desktop wallpaper resolution',
              'Changing every missing cell to 100 silently',
              'Deleting column names',
            ],
            correctIndex: 0,
            explanation: 'Data quality checks prevent misleading charts and wrong conclusions.',
          },
          {
            id: 'ds-q3',
            question: 'Which 1st-year math subjects directly power AI & Data Science?',
            options: [
              'Probability, statistics, vectors/matrices (linear algebra), and calculus gradients',
              'Only memorizing keyboard shortcuts',
              'Neither math nor logic is used',
              'Only hardware soldering',
            ],
            correctIndex: 0,
            explanation: '1st-year engineering math forms the exact foundation of machine learning.',
          },
        ],
      };
    case 'cybersecurity':
      return {
        key: `path-${pathId}`,
        title: 'Career Milestone: Threat Basics, Hashing & Safe Input Validation',
        topic: 'Security Mindset for 1st-Year Programmers',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel: 'Cybersecurity Track',
        taskType: 'learn',
        baseMinutes: 40,
        instructionsBeginner:
          'Learn the difference between encryption (reversible with a key) and hashing (one-way fingerprint for passwords) plus why bounds checks in C matter.',
        instructionsExploring:
          'Audit a sample C input routine using `fgets` vs unsafe `gets`, and explain why HTTPS prevents eavesdropping on campus Wi-Fi.',
        learningOutcome:
          'Link 1st-year C programming directly to secure engineering habits.',
        completionCriterion: 'Explain hashing vs encryption and pass the security quiz.',
        quiz: [
          {
            id: 'sec-q1',
            question: 'Why do websites store cryptographic hashes of passwords rather than encrypted or plain passwords?',
            options: [
              'Hashing is one-way, so even if the database leaks, original passwords are not trivially readable',
              'Hashes shorten passwords to 2 characters',
              'Hashing makes logins skip verification',
              'Plain text is too slow to read',
            ],
            correctIndex: 0,
            explanation: 'One-way salted hashing protects user passwords from plaintext exposure.',
          },
          {
            id: 'sec-q2',
            question: 'Why was `gets()` removed from modern C standards?',
            options: [
              'It has no length limit, allowing oversized input to overflow buffer memory',
              'It only works with floats',
              'It requires an internet connection',
              'It converts lowercase to uppercase',
            ],
            correctIndex: 0,
            explanation: '`fgets()` specifies a maximum buffer size, preventing classic buffer overflows.',
          },
          {
            id: 'sec-q3',
            question: 'What is the golden rule of ethical cybersecurity practice?',
            options: [
              'Only test systems you own or have explicit written authorization/sandbox labs to test',
              'Scan random college servers to see what breaks',
              'Share discovered leaks publicly before notifying owners',
              'Disable HTTPS on production apps',
            ],
            correctIndex: 0,
            explanation: 'Ethical security work always stays inside authorized sandboxes or written scope.',
          },
        ],
      };
    case 'app_dev':
    case 'qa_testing':
      return {
        key: `path-${pathId}`,
        title:
          pathId === 'app_dev'
            ? 'Career Milestone: Mobile Screen Flows & Java OOP Connection'
            : 'Career Milestone: Boundary-Value Test Cases & Bug Reports',
        topic:
          pathId === 'app_dev'
            ? 'Wireframing a 3-Screen Utility App'
            : 'Designing Effective Edge-Case Tests for C & Java',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel: pathId === 'app_dev' ? 'Mobile Dev Track' : 'QA & Testing Track',
        taskType: 'practice',
        baseMinutes: 40,
        instructionsBeginner:
          pathId === 'app_dev'
            ? 'Sketch a 3-screen mobile study helper on paper (Home, Task Detail, Quiz) and list what state each screen needs.'
            : 'Write 5 test cases (normal, zero, negative, maximum, invalid text) for a Java calculator or C grade converter.',
        instructionsExploring:
          pathId === 'app_dev'
            ? 'Model the Java classes (`Task`, `StudySession`) that would power an Android/Flutter mobile app.'
            : 'Write a crisp bug report template (Environment, Steps to Reproduce, Expected vs Actual) and unit-check 2 Java methods.',
        learningOutcome:
          pathId === 'app_dev'
            ? 'Connect UI user flows with clean object-oriented data models.'
            : 'Catch subtle edge-case failures systematically before users encounter them.',
        completionCriterion: 'Finish the exercise and pass the milestone check quiz.',
        quiz: [
          {
            id: 'qaapp-q1',
            question: 'Which test input best checks a *boundary condition* for percentage validation (`0` to `100`)?',
            options: ['-1, 0, 100, and 101', '50 only', '45 and 55', 'No inputs at all'],
            correctIndex: 0,
            explanation: 'Testing right on and just outside boundaries catches `<` vs `<=` off-by-one bugs.',
          },
          {
            id: 'qaapp-q2',
            question: 'What makes a bug report genuinely helpful to a teammate?',
            options: [
              'Exact steps to reproduce, expected behavior, and actual observed behavior',
              'Just saying "the screen is broken"',
              'Deleting the source file before reporting',
              'Reporting someone else’s unrelated app',
            ],
            correctIndex: 0,
            explanation: 'Reproducible steps allow engineers to locate and verify fixes quickly.',
          },
          {
            id: 'qaapp-q3',
            question: 'Why design mobile screens for small touch targets cleanly?',
            options: [
              'Fingers need comfortable spacing (~44px) and clear visual state without tiny overlapping links',
              'Mobile phones do not support scrolling',
              'Touch apps cannot use colors',
              'Buttons should be invisible until hovered with a mouse',
            ],
            correctIndex: 0,
            explanation: 'Mobile usability depends on legible typography and comfortable touch ergonomics.',
          },
        ],
      };
    case 'mech_cad_design':
    case 'mech_thermal_mfg':
      return {
        key: `path-${pathId}`,
        title:
          pathId === 'mech_cad_design'
            ? 'Career Milestone: Tolerances, Fits & Parametric Assembly Sketch'
            : 'Career Milestone: Thermal Energy Balance & Manufacturing Tolerances',
        topic: 'Connecting 1st-Year Mechanics & CAD to Industry Roles',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel:
          pathId === 'mech_cad_design' ? 'CAD & Product Design' : 'Thermal & Manufacturing',
        taskType: 'project',
        baseMinutes: 45,
        instructionsBeginner:
          'Pick an everyday hinge or bottle-cap thread and list 3 design requirements (material, clearance fit, and draft/fillet ease of manufacturing).',
        instructionsExploring:
          'Model a 2-part mating bracket + pin assembly with explicit +0.25 mm clearance fit and write a 1-paragraph design rationale.',
        learningOutcome:
          'Bridge theoretical CAD geometry with real manufacturing tolerances and thermal/load limits.',
        completionCriterion: 'Review fit tolerances and pass the mechanical career check.',
        quiz: [
          {
            id: 'mcadpath-q1',
            question: 'What does Design for Manufacturability (DFM) encourage a CAD designer to check before finalizing a part?',
            options: [
              'Whether standard tools, 3D printers, or molds can actually produce the geometry at reasonable cost without impossible internal corners',
              'Whether the 3D render uses neon purple lighting',
              'Using 0.0001 mm tolerance on non-critical outer edges',
              'Hiding all dimensions from machinists',
            ],
            correctIndex: 0,
            explanation: 'Tighter tolerances than needed explode machining costs; DFM balances function with realistic fabrication.',
          },
          {
            id: 'mcadpath-q2',
            question: 'In steady-flow thermal systems (like a radiator or heat exchanger), why do aluminum or copper fins have large surface area?',
            options: [
              'Convective heat transfer increases proportionally with exposed surface area',
              'To block all airflow around the device',
              'Because aluminum cannot conduct heat internally',
              'To increase weight intentionally',
            ],
            correctIndex: 0,
            explanation: 'Newton’s law of cooling (`Q = h·A·ΔT`) shows greater surface area speeds up heat dissipation.',
          },
          {
            id: 'mcadpath-q3',
            question: 'Which habit makes a Mechanical CAD portfolio stand out cleanly to internship reviewers?',
            options: [
              'Showing dimensioned drawings, exploded assemblies, material/FoS notes, and lessons learned from prototypes',
              'Uploading only an unlabeled screenshot with no dimensions',
              'Deleting failed design iterations without explaining fixes',
              'Skipping unit labels completely',
            ],
            correctIndex: 0,
            explanation: 'Explaining *why* dimensions, materials, and fillets were chosen demonstrates real engineering judgment.',
          },
        ],
      };
    case 'civil_structural':
    case 'civil_bim_smartcity':
      return {
        key: `path-${pathId}`,
        title:
          pathId === 'civil_structural'
            ? 'Career Milestone: Load Paths (Slab → Beam → Column → Footing)'
            : 'Career Milestone: BIM Coordination & Clash Detection Mindset',
        topic: 'How Real Civil Projects Coordinate Design & Loads',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel:
          pathId === 'civil_structural' ? 'Structural Design' : 'BIM & Smart Cities',
        taskType: 'learn',
        baseMinutes: 45,
        instructionsBeginner:
          'Trace the gravity load path in your college classroom from roof slab → secondary/main beams → columns → foundation soil.',
        instructionsExploring:
          'Sketch an overlay checklist showing why a 3D BIM model catches clashes (like an AC duct passing straight through a concrete beam) before concrete is poured.',
        learningOutcome:
          'Connect 1st-year drafting and mechanics to real building safety and BIM coordination.',
        completionCriterion: 'Explain gravity load paths / clash detection and pass the quiz.',
        quiz: [
          {
            id: 'cvpath-q1',
            question: 'In a typical reinforced-concrete framed building, what is the downward gravity load path?',
            options: [
              'Slab → Beams → Columns → Footing → Soil',
              'Soil → Slab → Paint → Roof',
              'Windows → Doors → Ceiling fan',
              'Columns → Slab → Air',
            ],
            correctIndex: 0,
            explanation: 'Floor slabs transfer loads to beams, which pass them to columns and safely down through footings into soil.',
          },
          {
            id: 'cvpath-q2',
            question: 'What key problem does 3D BIM (Building Information Modeling) solve compared to isolated 2D drawings?',
            options: [
              'It flags spatial clashes between structural, plumbing, and electrical models before construction begins',
              'It removes the need for surveying and soil testing',
              'It mixes cement automatically on site',
              'It eliminates structural safety codes',
            ],
            correctIndex: 0,
            explanation: 'Early clash detection prevents expensive on-site rework and core-drilling errors.',
          },
          {
            id: 'cvpath-q3',
            question: 'Why must soil bearing capacity be investigated before sizing building footings?',
            options: [
              'Weak or expansive soils require larger footings or piles to avoid uneven settlement and structural cracks',
              'Soil color determines building paint',
              'All soils support unlimited weight identically',
              'Footings sit above the roof',
            ],
            correctIndex: 0,
            explanation: 'Geotechnical capacity determines foundation footprint and prevents differential settlement.',
          },
        ],
      };
    case 'ece_embedded_iot':
    case 'ece_vlsi':
    case 'iot_robotics':
    case 'mech_robotics_ev':
    case 'eee_power_ev':
    case 'eee_automation':
      return {
        key: `path-${pathId}`,
        title:
          pathId === 'ece_vlsi'
            ? 'Career Milestone: Combinational vs Sequential Logic & Clock Timing'
            : pathId === 'eee_power_ev'
            ? 'Career Milestone: EV Battery Pack (Series/Parallel) & BMS Safety'
            : 'Career Milestone: Sense → Think → Act Control Loop Architecture',
        topic: 'Connecting 1st-Year Electronics, Power & Robotics Careers',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel:
          pathId === 'ece_vlsi'
            ? 'VLSI Track'
            : pathId === 'eee_power_ev'
            ? 'Power & EV Track'
            : 'Embedded / Robotics Track',
        taskType: 'learn',
        baseMinutes: 45,
        instructionsBeginner:
          pathId === 'eee_power_ev'
            ? 'Compare connecting two 12V batteries in Series (24V, same Ah) vs Parallel (12V, double Ah) and explain what a Battery Management System (BMS) protects against.'
            : 'Sketch a block diagram of a smart line-follower or obstacle robot labeling Sensors, Controller (MCU/Logic), Motor Driver, and Power Battery.',
        instructionsExploring:
          pathId === 'ece_vlsi'
            ? 'Contrast combinational logic (Half Adder) vs sequential memory (D Flip-Flop driven by a clock edge) and explain setup time intuitively.'
            : 'Design a clean block diagram showing why motors need an external H-bridge driver + separate power rail instead of drawing motor stall current from an MCU pin.',
        learningOutcome:
          'Understand core hardware architecture patterns across VLSI, Embedded, EV, and Automation.',
        completionCriterion: 'Complete the hardware block exercise and pass the check quiz.',
        quiz: [
          {
            id: 'hwpath-q1',
            question: 'Why do robotics builders use a motor driver IC (like L298N / TB6612) between an Arduino and DC motors?',
            options: [
              'Microcontroller pins provide tiny control signals (~20 mA); drivers safely switch higher motor current & reverse direction',
              'Motor drivers convert DC motors into Wi-Fi routers',
              'Arduino pins supply 50 Amps directly',
              'Motors only work without batteries',
            ],
            correctIndex: 0,
            explanation: 'Motor drivers amplify low-power logic control signals to drive inductive high-current motors safely.',
          },
          {
            id: 'hwpath-q2',
            question: 'If you wire two identical 3.7V, 2000 mAh lithium cells in SERIES, what is the pack output?',
            options: ['7.4V, 2000 mAh', '3.7V, 4000 mAh', '7.4V, 4000 mAh', '1.85V, 2000 mAh'],
            correctIndex: 0,
            explanation: 'Series adds voltage while capacity (mAh) stays that of a single cell; parallel adds capacity at the same voltage.',
          },
          {
            id: 'hwpath-q3',
            question: 'What distinguishes sequential digital circuits (like flip-flops/counters) from pure combinational gates?',
            options: [
              'Sequential circuits store state/memory and update synchronously with clock edges',
              'Sequential circuits never use binary 0 or 1',
              'Combinational gates require internet access',
              'Sequential circuits have zero inputs',
            ],
            correctIndex: 0,
            explanation: 'Flip-flops and registers retain past state across clock cycles, enabling CPUs and FSMs.',
          },
        ],
      };
    default:
      // undecided or tech_explorer
      return {
        key: 'path-explore',
        title: 'Career Exploration: Compare 2 Paths in Career Explorer',
        topic: 'Connecting 1st-Year Foundations to Future Engineering Roles',
        domainCategory: 'career_path',
        goalId: 'goal-career-path',
        goalLabel: 'Career Exploration',
        taskType: 'learn',
        baseMinutes: 30,
        instructionsBeginner:
          'Open Career Explorer, filter by your branch, compare any two roles side-by-side, and note which day-to-day work sounds most energizing.',
        instructionsExploring:
          'Review beginner project ideas across 2–3 paths in Career Explorer and identify which 1st-year core skill supports them most.',
        learningOutcome:
          'Explore engineering roles calmly without feeling pressured to lock in your entire career on day one.',
        completionCriterion: 'Compare paths thoughtfully and pass the exploration check.',
        quiz: [
          {
            id: 'exp-q1',
            question: 'Is it okay to stay undecided between branch specializations during BTech 1st Year?',
            options: [
              'Yes—building strong 1st-year engineering foundations keeps every branch path open',
              'No, changing paths after 1st month is impossible',
              'Only if you skip core fundamentals',
              'Every company hires 1st-year students only for one niche',
            ],
            correctIndex: 0,
            explanation: 'Strong 1st-year fundamentals transfer smoothly across roles within and across departments.',
          },
          {
            id: 'exp-q2',
            question: 'When evaluating fresher salary estimates online, what should you keep in mind?',
            options: [
              'Listed figures are approximate ranges; actual pay varies by location, company, skills, and market',
              'Every graduate automatically receives the maximum quoted figure',
              'Geography and currency make zero difference',
              'Unverified social media posts are guaranteed contracts',
            ],
            correctIndex: 0,
            explanation: 'Salary estimates are helpful ballpark context, never guaranteed offers.',
          },
          {
            id: 'exp-q3',
            question: 'Which habit helps most when deciding if a career path fits you?',
            options: [
              'Trying one small beginner project in that area and seeing if you enjoy the problem-solving process',
              'Picking whatever sounds trendiest without practicing anything',
              'Memorizing job titles only',
              'Ignoring what day-to-day work looks like',
            ],
            correctIndex: 0,
            explanation: 'Hands-on mini-projects reveal whether you enjoy the real daily work.',
          },
        ],
      };
  }
}
