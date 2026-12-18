import * as React from 'react';
import { createPortal } from 'react-dom';
import styles from './VideoOverlay.module.scss';
import { IVideo } from '../../models/IPages';
import { GlobeArt } from '../Art/GlobeArt';
import { VideoPlayer } from '../VideoPlayer/VideoPlayer';

export interface IVideoOverlayProps {
  video: IVideo;
  /** Href of the page under the overlay (closing goes back to it). */
  closeHref: string;
  /** Folder with the video files, e.g. '/sites/cia/SiteAssets/videos': plays <folder>/<key>.mp4 with <key>.vtt captions. */
  videoFolderUrl?: string;
  /** Link pattern for videos known by id, e.g. 'https://player.vimeo.com/video/{id}'. */
  videoUrlTemplate?: string;
}

export interface IVideoSource {
  /** Address to play; '' when no link is set yet. */
  src: string;
  /** Captions file, for video files. */
  captions?: string;
  /** Placeholder image shown with the play button until the video starts. */
  poster?: string;
  /** A video file (played in the site's own player) rather than an embedded player page. */
  isFile: boolean;
}

function isVideoFile(url: string): boolean {
  return /\.(mp4|m4v|webm|ogv|ogg|mov)(\?|#|$)/i.test(url);
}

/** What to play: the video's own url, else the file in the video folder, else the id pattern, else nothing. */
export function videoSource(video: IVideo, folder?: string, template?: string): IVideoSource {
  if (video.url) {
    return { src: video.url, captions: video.captionsUrl, poster: video.posterUrl, isFile: isVideoFile(video.url) };
  }
  const base: string = (folder || '').trim().replace(/\/+$/, '');
  if (base) {
    return {
      src: `${base}/${video.key}.mp4`,
      captions: video.captionsUrl || `${base}/${video.key}.vtt`,
      poster: video.posterUrl || `${base}/${video.key}.jpg`,
      isFile: true
    };
  }
  const pattern: string = (template || '').trim();
  if (pattern && video.sourceId) {
    const src: string = pattern.replace('{id}', video.sourceId).replace('{key}', video.key);
    return { src, isFile: isVideoFile(src) };
  }
  return { src: '', isFile: false };
}

/** Opening card of the videos: logo, the glowing runway globe and the title (shown when no link is set yet). */
const VideoPoster = React.memo(function VideoPoster({ lines }: { lines: string[] }): React.ReactElement {
  const [noted, setNoted] = React.useState<boolean>(false);
  return (
    <div className={styles.poster}>
      <button
        type="button"
        className={styles.posterPlay}
        onClick={() => setNoted(true)}
        aria-label={`Play ${lines.join(' ')}`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M7 4.5v15l13-7.5z" />
        </svg>
      </button>
      {noted && (
        <span className={styles.posterNote} role="status">
          This video will be available soon.
        </span>
      )}
      <span className={styles.posterLogo}>
        Deloitte<span className={styles.posterDot}>.</span>
      </span>
      <GlobeArt className={styles.posterGlobe} />
      <span className={styles.posterTitle}>
        {lines.map((line, i) => (
          <span key={i} className={styles.posterLine}>
            {line}
          </span>
        ))}
      </span>
    </div>
  );
});

/**
 * A video over the whole window (the server site's "overlay" pages). Escape, the close button or a click
 * outside the video goes back to the page. Shown in document.body, so the page scaling and SharePoint's
 * layout don't affect it.
 */
export const VideoOverlay = React.memo(function VideoOverlay({
  video,
  closeHref,
  videoFolderUrl,
  videoUrlTemplate
}: IVideoOverlayProps): React.ReactElement {
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const source: IVideoSource = videoSource(video, videoFolderUrl, videoUrlTemplate);
  const { src, isFile } = source;
  const title: string = video.posterTitle.join(' ');

  const close = React.useCallback((): void => {
    window.location.hash = closeHref;
  }, [closeHref]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    if (closeRef.current) {
      closeRef.current.focus();
    }
    const overflow: string = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [close]);

  const onBackdrop = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.target === e.currentTarget) {
      close();
    }
  };

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={title} onClick={onBackdrop}>
      <button ref={closeRef} type="button" className={styles.close} onClick={close} aria-label="Close video">
        ×
      </button>
      <div className={styles.player}>
        {!src && <VideoPoster lines={video.posterTitle} />}
        {src && isFile && (
          <VideoPlayer key={src} src={src} captionsSrc={source.captions} posterSrc={source.poster} title={title} />
        )}
        {src && !isFile && (
          <iframe
            className={styles.media}
            src={src}
            title={title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
    </div>,
    document.body
  );
});
