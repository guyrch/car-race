import { EpisodeTag, IEpisode } from '../models/IPages';

export const PODCASTS_TITLE: string = 'Cruising Altitude Podcasts';

/** Filter buttons above the episode cards ('' = all). */
export const EPISODE_FILTERS: Array<{ tag: EpisodeTag | ''; label: string }> = [
  { tag: '', label: 'All Episodes' },
  { tag: 'terminal1', label: 'Terminal 1' },
  { tag: 'foundational', label: 'Foundational' }
];

/** Text of the tag pill on each card. */
export const TAG_LABELS: { [tag: string]: string } = {
  terminal1: 'Terminal 1',
  foundational: 'Foundational'
};

export const EPISODES: IEpisode[] = [
  {
    videoKey: 'why-sox-matters',
    title: 'Why SOX Matters and What Controls Do',
    description:
      'In this episode, discover why SOX matters, how controls reduce financial reporting risk, and why management ' +
      'ownership and evidence are essential. Explore a review-control example and reflect on what proves a control worked.',
    tag: 'terminal1'
  },
  {
    videoKey: 'risk-assessment-scoping',
    title: 'Risk Assessment, Scoping, and What Matters Most',
    description:
      'Learn how SOX teams use risk, significance, complexity, and control precision to determine what matters most. ' +
      'Through a revenue-process example, this episode shows why key controls deserve focused testing—and how strong ' +
      'scoping turns compliance into smart risk management.',
    tag: 'foundational'
  },
  {
    videoKey: 'prepare-for-a-walkthrough',
    title: 'How to Prepare for a Walkthrough',
    description:
      'Prepare to make walkthroughs count. This episode shows how to connect process, risk, controls, and evidence ' +
      'before the meeting—and ask sharper questions about data sources, exceptions, overrides, and whether controls ' +
      'work in practice.',
    tag: 'foundational'
  },
  {
    videoKey: 'testing-methods-evidence',
    title: 'Testing Methods and What Good Evidence Looks Like',
    description:
      'Learn how inquiry, observation, inspection, and reperformance support effective controls testing. This episode ' +
      'explains why a signoff or saved file is not enough—and how strong evidence demonstrates what happened, who ' +
      'performed it, and whether the control worked.',
    tag: 'foundational'
  }
];
