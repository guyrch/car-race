import * as React from 'react';
import styles from './VideoPlayer.module.scss';

export interface IVideoPlayerProps {
  /** Video file (.mp4 / .webm), e.g. from Site Assets. */
  src: string;
  /** Captions file (.vtt); captions are shown when it loads. */
  captionsSrc?: string;
  /** Placeholder image shown with the play button until the video starts (a .jpg or .png). */
  posterSrc?: string;
  /** Name read out by screen readers. */
  title: string;
  autoPlay?: boolean;
}

interface IFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => void;
}

interface IFullscreenDocument extends Document {
  webkitFullscreenElement?: Element;
  webkitExitFullscreen?: () => void;
}

const SPEEDS: number[] = [0.5, 0.75, 1, 1.25, 1.5, 2];
const HIDE_AFTER_MS: number = 2500;

/** 75 -> "1:15". */
function clock(seconds: number): string {
  const s: number = Math.max(0, Math.floor(seconds || 0));
  const m: number = Math.floor(s / 60);
  const rest: number = s % 60;
  return `${m}:${rest < 10 ? '0' : ''}${rest}`;
}

/* ---------- icons (white, 24px box) ---------- */

const Icon = React.memo(function Icon({ d }: { d: string }): React.ReactElement {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
});

const PLAY: string = 'M7 4.5v15l13-7.5z';
const PAUSE: string = 'M6 4.5h4v15H6zM14 4.5h4v15h-4z';
const VOLUME: string =
  'M3 9h4l5-4.5v15L7 15H3zM15.5 8.2a5 5 0 0 1 0 7.6l-1.1-1.1a3.5 3.5 0 0 0 0-5.4zM18 5.6a8.5 8.5 0 0 1 0 12.8l-1.1-1.1a7 7 0 0 0 0-10.6z';
const MUTED: string = 'M3 9h4l5-4.5v15L7 15H3zM15 9.4l1.1-1.1 2.4 2.4 2.4-2.4 1.1 1.1-2.4 2.4 2.4 2.4-1.1 1.1-2.4-2.4-2.4 2.4-1.1-1.1 2.4-2.4z';
const PIP: string = 'M2.5 5h19v14h-19zM4 6.5v11h16v-11zM12 11h6.5v5H12z';
const GEAR: string =
  'M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.7h-4l-.4 2.7a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L4.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.7h4l.4-2.7a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM12 15.3a3.3 3.3 0 1 1 0-6.6 3.3 3.3 0 0 1 0 6.6z';
const FULL: string = 'M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z';
const EXIT_FULL: string = 'M8 3h2v7H3V8h5zM14 3h2v5h5v2h-7zM3 14h7v7H8v-5H3zM14 14h7v2h-5v5h-2z';

/**
 * Video player styled like the one on the server site: a slim bar at the bottom (play, volume, progress,
 * time left, picture-in-picture, settings, full screen), a play button in the middle while paused, and
 * captions in a dark box above the bar. Plays a file (e.g. an .mp4 in Site Assets) with the browser's own
 * video element; no player library.
 */
export const VideoPlayer = React.memo(function VideoPlayer({
  src,
  captionsSrc,
  posterSrc,
  title,
  autoPlay
}: IVideoPlayerProps): React.ReactElement {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const trackRef = React.useRef<HTMLTrackElement>(null);
  const hideTimer = React.useRef<number | undefined>(undefined);

  const [playing, setPlaying] = React.useState<boolean>(false);
  const [started, setStarted] = React.useState<boolean>(false);
  const [time, setTime] = React.useState<number>(0);
  const [duration, setDuration] = React.useState<number>(0);
  const [buffered, setBuffered] = React.useState<number>(0);
  const [volume, setVolume] = React.useState<number>(1);
  const [muted, setMuted] = React.useState<boolean>(false);
  const [speed, setSpeed] = React.useState<number>(1);
  const [captionsOn, setCaptionsOn] = React.useState<boolean>(true);
  const [hasCaptions, setHasCaptions] = React.useState<boolean>(false);
  const [caption, setCaption] = React.useState<string>('');
  const [menuOpen, setMenuOpen] = React.useState<boolean>(false);
  const [controlsShown, setControlsShown] = React.useState<boolean>(true);
  const [fullscreen, setFullscreen] = React.useState<boolean>(false);
  const [failed, setFailed] = React.useState<boolean>(false);

  const video = (): HTMLVideoElement | null => videoRef.current;

  /* ---------- auto-hide of the bar while playing ---------- */
  const showControls = React.useCallback((): void => {
    setControlsShown(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      const v: HTMLVideoElement | null = videoRef.current;
      if (v && !v.paused) {
        setControlsShown(false);
        setMenuOpen(false);
      }
    }, HIDE_AFTER_MS);
  }, []);

  React.useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  /* ---------- captions: read the active cue and draw it ourselves ---------- */
  React.useEffect(() => {
    setCaption('');
    setHasCaptions(false);
    const trackEl: HTMLTrackElement | null = trackRef.current;
    if (!trackEl) {
      return undefined;
    }
    const track: TextTrack = trackEl.track;
    track.mode = 'hidden';
    const onCue = (): void => {
      const cues: TextTrackCueList | null = track.activeCues;
      const parts: string[] = [];
      if (cues) {
        for (let i: number = 0; i < cues.length; i++) {
          parts.push((cues[i] as VTTCue).text);
        }
      }
      setCaption(parts.join('\n'));
    };
    const onLoad = (): void => setHasCaptions(true);
    track.addEventListener('cuechange', onCue);
    trackEl.addEventListener('load', onLoad);
    if (trackEl.readyState === 2) {
      setHasCaptions(true);
    }
    return () => {
      track.removeEventListener('cuechange', onCue);
      trackEl.removeEventListener('load', onLoad);
    };
  }, [captionsSrc]);

  /* ---------- full screen state ---------- */
  React.useEffect(() => {
    const onChange = (): void => {
      const doc: IFullscreenDocument = document as IFullscreenDocument;
      setFullscreen(!!(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  /* ---------- actions ---------- */
  const togglePlay = React.useCallback((): void => {
    const v: HTMLVideoElement | null = videoRef.current;
    if (!v) {
      return;
    }
    if (v.paused || v.ended) {
      const p: Promise<void> | undefined = v.play();
      if (p && p.catch) {
        p.catch(() => undefined);
      }
    } else {
      v.pause();
    }
  }, []);

  const seekTo = (seconds: number): void => {
    const v: HTMLVideoElement | null = video();
    if (v && isFinite(v.duration)) {
      v.currentTime = Math.max(0, Math.min(v.duration, seconds));
    }
  };

  const toggleMute = (): void => {
    const v: HTMLVideoElement | null = video();
    if (v) {
      v.muted = !v.muted;
      if (!v.muted && v.volume === 0) {
        v.volume = 0.5;
      }
    }
  };

  const toggleFullscreen = (): void => {
    const doc: IFullscreenDocument = document as IFullscreenDocument;
    const box: IFullscreenElement | null = boxRef.current;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      if (doc.exitFullscreen) {
        doc.exitFullscreen().catch(() => undefined);
      } else if (doc.webkitExitFullscreen) {
        doc.webkitExitFullscreen();
      }
    } else if (box) {
      if (box.requestFullscreen) {
        box.requestFullscreen().catch(() => undefined);
      } else if (box.webkitRequestFullscreen) {
        box.webkitRequestFullscreen();
      }
    }
  };

  const pipSupported: boolean = typeof document !== 'undefined' && !!document.pictureInPictureEnabled;
  const togglePip = (): void => {
    const v: HTMLVideoElement | null = video();
    if (!v) {
      return;
    }
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(() => undefined);
    } else if (v.requestPictureInPicture) {
      v.requestPictureInPicture().catch(() => undefined);
    }
  };

  const chooseSpeed = (value: number): void => {
    const v: HTMLVideoElement | null = video();
    if (v) {
      v.playbackRate = value;
    }
    setSpeed(value);
  };

  /** Click or drag on the progress bar. */
  const onScrub = (e: React.PointerEvent<HTMLDivElement>): void => {
    const bar: HTMLDivElement = e.currentTarget;
    const seek = (clientX: number): void => {
      const rect: DOMRect = bar.getBoundingClientRect();
      seekTo(((clientX - rect.left) / rect.width) * duration);
    };
    seek(e.clientX);
    const move = (ev: PointerEvent): void => seek(ev.clientX);
    const up = (): void => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    const v: HTMLVideoElement | null = video();
    if (!v) {
      return;
    }
    const key: string = e.key;
    const target: HTMLElement = e.target as HTMLElement;
    const onButton: boolean = target.tagName === 'BUTTON' || target.getAttribute('role') === 'slider';
    let handled: boolean = true;
    if (key === 'k' || (key === ' ' && !onButton)) {
      togglePlay();
    } else if (key === 'ArrowRight' && !onButton) {
      seekTo(v.currentTime + 5);
    } else if (key === 'ArrowLeft' && !onButton) {
      seekTo(v.currentTime - 5);
    } else if (key === 'm') {
      toggleMute();
    } else if (key === 'f') {
      toggleFullscreen();
    } else if (key === 'c' && hasCaptions) {
      setCaptionsOn(!captionsOn);
    } else {
      handled = false;
    }
    if (handled) {
      e.preventDefault();
      showControls();
    }
  };

  const onProgressKey = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    const v: HTMLVideoElement | null = video();
    if (!v) {
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      seekTo(v.currentTime + 5);
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      seekTo(v.currentTime - 5);
      e.preventDefault();
    } else if (e.key === 'Home') {
      seekTo(0);
      e.preventDefault();
    } else if (e.key === 'End') {
      seekTo(duration);
      e.preventDefault();
    }
  };

  const played: number = duration ? (time / duration) * 100 : 0;
  const loaded: number = duration ? (buffered / duration) * 100 : 0;
  const volumeShown: number = muted ? 0 : volume;
  const barVisible: boolean = controlsShown || !playing || menuOpen;

  return (
    <div
      ref={boxRef}
      className={[styles.player, barVisible ? '' : styles.idle].join(' ')}
      onMouseMove={showControls}
      onKeyDown={onKeyDown}
    >
      <video
        ref={videoRef}
        className={styles.video}
        src={src}
        poster={posterSrc}
        autoPlay={autoPlay}
        playsInline
        preload="metadata"
        aria-label={title}
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
          showControls();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsShown(true);
        }}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onProgress={(e) => {
          const b: TimeRanges = e.currentTarget.buffered;
          setBuffered(b.length ? b.end(b.length - 1) : 0);
        }}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume);
          setMuted(e.currentTarget.muted);
        }}
        onError={() => setFailed(true)}
      >
        {captionsSrc && <track ref={trackRef} kind="captions" srcLang="en" label="English" src={captionsSrc} default />}
      </video>

      {failed && <div className={styles.message}>This video could not be loaded.</div>}

      {!playing && !failed && (
        <button type="button" className={styles.bigPlay} onClick={togglePlay} aria-label={started ? 'Play' : `Play ${title}`}>
          <Icon d={PLAY} />
        </button>
      )}

      {captionsOn && caption && (
        <div className={[styles.captions, barVisible ? styles.captionsRaised : ''].join(' ')} aria-live="off">
          {caption.split('\n').map((line, i) => (
            <span key={i} className={styles.captionLine}>
              {line}
            </span>
          ))}
        </div>
      )}

      <div className={styles.bar} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles.button} onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
          <Icon d={playing ? PAUSE : PLAY} />
        </button>

        <span className={styles.volume}>
          <button type="button" className={styles.button} onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
            <Icon d={volumeShown === 0 ? MUTED : VOLUME} />
          </button>
          <input
            className={styles.volumeSlider}
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volumeShown}
            aria-label="Volume"
            style={{ backgroundSize: `${volumeShown * 100}% 100%` }}
            onChange={(e) => {
              const v: HTMLVideoElement | null = video();
              if (v) {
                v.volume = Number(e.currentTarget.value);
                v.muted = v.volume === 0;
              }
            }}
          />
        </span>

        <div
          className={styles.progress}
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          onPointerDown={onScrub}
          onKeyDown={onProgressKey}
        >
          <span className={styles.track}>
            <span className={styles.loaded} style={{ width: `${loaded}%` }} />
            <span className={styles.played} style={{ width: `${played}%` }} />
            <span className={styles.knob} style={{ left: `${played}%` }} />
          </span>
        </div>

        <span className={styles.time} aria-hidden="true">
          -{clock(duration - time)}
        </span>

        {pipSupported && (
          <button type="button" className={styles.button} onClick={togglePip} aria-label="Picture-in-picture">
            <Icon d={PIP} />
          </button>
        )}

        <span className={styles.settings}>
          <button
            type="button"
            className={styles.button}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Settings"
            aria-expanded={menuOpen}
          >
            <Icon d={GEAR} />
          </button>
          {menuOpen && (
            <div className={styles.menu} role="menu">
              <div className={styles.menuTitle}>Captions</div>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={captionsOn && hasCaptions}
                className={styles.menuItem}
                disabled={!hasCaptions}
                onClick={() => setCaptionsOn(true)}
              >
                {hasCaptions ? 'English' : 'Not available'}
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={!captionsOn || !hasCaptions}
                className={styles.menuItem}
                onClick={() => setCaptionsOn(false)}
              >
                Off
              </button>
              <div className={styles.menuTitle}>Speed</div>
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="menuitemradio"
                  aria-checked={s === speed}
                  className={styles.menuItem}
                  onClick={() => chooseSpeed(s)}
                >
                  {s === 1 ? 'Normal' : `${s}x`}
                </button>
              ))}
            </div>
          )}
        </span>

        <button
          type="button"
          className={styles.button}
          onClick={toggleFullscreen}
          aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
        >
          <Icon d={fullscreen ? EXIT_FULL : FULL} />
        </button>
      </div>
    </div>
  );
});
