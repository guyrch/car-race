import { IVideo } from '../models/IPages';

/**
 * Videos of the site. sourceId is the id from the server site's addresses (#/subpage/…/overlay/<id>);
 * with the web part's "Video link pattern" (e.g. https://player.vimeo.com/video/{id}) it becomes the video link.
 * Videos without a sourceId need a url (or the id) once known.
 */
export const VIDEOS: IVideo[] = [
  { key: 'terminal-1-welcome', posterTitle: ['Controls & Internal Audit', 'Terminal 1'], sourceId: '388756642' },
  { key: 'foundational-flight-paths', posterTitle: ['Controls & Internal Audit', 'Foundational Flight Paths'] },
  {
    key: 'role-specific-flight-paths',
    posterTitle: ['Controls & Internal Audit', 'Role-Specific Flight Paths'],
    sourceId: '388756645'
  },
  { key: 'why-sox-matters', posterTitle: ['Why SOX Matters', 'and What Controls Do'], sourceId: '390795181' },
  {
    key: 'risk-assessment-scoping',
    posterTitle: ['Risk Assessment, Scoping,', 'and What Matters Most'],
    sourceId: '390823384'
  },
  { key: 'prepare-for-a-walkthrough', posterTitle: ['How to Prepare for a Walkthrough'] },
  { key: 'testing-methods-evidence', posterTitle: ['Testing Methods and', 'What Good Evidence Looks Like'] }
];

/** The video with this key, if any. */
export function findVideo(key: string): IVideo | undefined {
  return VIDEOS.filter((v) => v.key === key)[0];
}
