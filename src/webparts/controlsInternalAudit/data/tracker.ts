import { IRoleEntry, ITrackerData } from '../models/ITracker';

/** Text of the journey tracker, as in the tracker PDF of the server site. */
export const TRACKER_TEXT = {
  coverTitle: ['Controls &', 'Internal Audit'],
  welcomeTitle: 'Welcome',
  welcomeIntro:
    'Use this tracker throughout your first year to capture the skills and knowledge you are building across the ' +
    'Controls & Internal Audit learning journey. As you complete learning and gain experience, use it to document ' +
    'what you are learning, how you are applying it in your work, and where you want to continue developing.',
  instructionsTitle: 'Instructions',
  instructions: [
    'Use this tracker to document your progress across the Controls & Internal Audit learning journey.',
    'As you complete learning, record the most important takeaway or skill you are building.',
    'Use the Status field to show your progress.',
    'Focus your notes on how your understanding is growing, what you are starting to apply, and what you may need to strengthen further.',
    'Use the Questions/Follow-Up column to capture areas where you want clarification, coaching, or more practice.'
  ],
  howToTitle: 'How to Use This Tracker',
  howTo:
    'Save this document to your desktop or copy it into OneNote. Update it periodically throughout the year. Keep ' +
    'entries short and practical—focus on the skills you are building, the takeaways that matter most, and how your ' +
    'learning connects to your work.',
  progressTitle: 'Progress Tracker',
  foundationalTitle: 'Terminal 1 and Foundational Flight Paths',
  foundationalIntro:
    'Use this tracker to keep a simple record of completed learning and the key skills, concepts, or takeaways you ' +
    'are building through Terminal 1 and the Foundational Flight Paths.',
  roleTitle: 'Role-Specific Flight Paths',
  roleIntro:
    'Complete these when they become relevant to your role or engagement. As you do, capture the skills or knowledge ' +
    'areas each topic helps you strengthen.',
  reflectionTitle: 'Reflection and Coach Checkpoint',
  reflectionIntro:
    'Use this checkpoint to reflect on the skills and knowledge you are building, how you are applying them in your ' +
    'work, and where you may need more support, practice, or exposure. Come prepared to discuss your reflections ' +
    'with your coach.',
  individualTitle: 'Individual Reflection',
  individualQuestions: [
    'What skills or knowledge have I gained or strengthened, and how have I applied them in my work?',
    'What skills, knowledge, or technical areas do I still need to build, and what would help me continue growing?'
  ],
  coachTitle: 'Coach Discussion',
  coachIntro: 'Bring your reflection notes to the discussion and come prepared to ask your coach:',
  coachQuestions: [
    'How can I continue strengthening the skills or knowledge areas that are most important for my development right now?',
    'How can I gain more experience, practice, or exposure in the skill areas I still need to build?'
  ],
  nextStepsTitle: 'My Next Steps',
  nextStepsIntro:
    'Use this section to identify the skill or capability you want to build next based on your experience, feedback ' +
    'from others, and the type of project work you are doing or want to do.',
  skillsToBuildLabel: 'Skills To Build:',
  whyNowLabel: 'Why Now? (Based on Feedback, Current Work, or Project Interests):',
  actionsLabel: 'Actions and Where I Will Apply It:',
  copyright: 'Copyright © 2026 Deloitte Development LLC. All rights reserved.'
};

/** Fixed rows of the Terminal 1 and Foundational Flight Paths table. */
export const PROGRESS_ROWS: Array<{ id: string; phase: string; path: string }> = [
  { id: 'terminal-1', phase: 'Terminal 1', path: 'All Terminal 1 Components' },
  { id: 'performance-support-tools', phase: 'Foundational Flight Path', path: 'Performance Support Tools' },
  { id: 'technical-tools', phase: 'Foundational Flight Path', path: 'Technical Tools' },
  { id: 'control-essentials', phase: 'Foundational Flight Path', path: 'Control Essentials' },
  {
    id: 'business-process-risk-and-controls',
    phase: 'Foundational Flight Path',
    path: 'Business Process Risk and Controls E-learning Series'
  }
];

/** Rows of the Role-Specific Flight Paths table. */
export const ROLE_ROW_COUNT: number = 3;

/** A tracker nobody has filled in yet. */
export function emptyTracker(): ITrackerData {
  const roleSpecific: IRoleEntry[] = [];
  for (let i: number = 0; i < ROLE_ROW_COUNT; i++) {
    roleSpecific.push({ topic: '', status: 'Not Started', takeaway: '' });
  }
  const progress: ITrackerData['progress'] = {};
  PROGRESS_ROWS.forEach((row) => {
    progress[row.id] = { status: 'Not Started', takeaway: '' };
  });
  return { version: 1, progress, roleSpecific, skillsToBuild: '', whyNow: '', actions: '' };
}

/** A saved tracker made complete (rows added since it was saved get their empty values). */
export function normalizeTracker(saved: Partial<ITrackerData> | undefined): ITrackerData {
  const empty: ITrackerData = emptyTracker();
  if (!saved || typeof saved !== 'object') {
    return empty;
  }
  const progress: ITrackerData['progress'] = {};
  PROGRESS_ROWS.forEach((row) => {
    const entry = saved.progress && saved.progress[row.id];
    progress[row.id] = entry
      ? { status: entry.status || 'Not Started', takeaway: entry.takeaway || '' }
      : empty.progress[row.id];
  });
  const roles: IRoleEntry[] = (saved.roleSpecific || []).map((r) => ({
    topic: (r && r.topic) || '',
    status: (r && r.status) || 'Not Started',
    takeaway: (r && r.takeaway) || ''
  }));
  while (roles.length < ROLE_ROW_COUNT) {
    roles.push({ topic: '', status: 'Not Started', takeaway: '' });
  }
  return {
    version: 1,
    progress,
    roleSpecific: roles,
    skillsToBuild: saved.skillsToBuild || '',
    whyNow: saved.whyNow || '',
    actions: saved.actions || ''
  };
}
