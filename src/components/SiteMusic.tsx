import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const preferenceKey = 'celestial-site-music';
const SiteMusicContext = createContext<{ playing: boolean; toggle: () => void } | null>(null);

function autoplayEnabled() {
  try {
    return window.localStorage.getItem(preferenceKey) !== 'off';
  } catch {
    return true;
  }
}

function savePreference(enabled: boolean) {
  try {
    window.localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
  } catch {
    // Playback still works when the browser restricts local storage.
  }
}

function play(player: HTMLAudioElement) {
  // The play button remains available when the browser blocks autoplay.
  void player.play().catch(() => undefined);
}

export function SiteMusicProvider({ children, ready }: PropsWithChildren<{ ready: boolean }>) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (ready && audio.current && autoplayEnabled()) play(audio.current);
  }, [ready]);

  function toggle() {
    const player = audio.current;
    if (!player) return;

    const shouldPlay = player.paused;
    savePreference(shouldPlay);
    if (shouldPlay) {
      play(player);
    } else {
      player.pause();
    }
  }

  return (
    <SiteMusicContext.Provider value={{ playing, toggle }}>
      <audio
        ref={audio}
        src="/audio/celestial-ambient.mp3"
        loop
        preload="none"
        hidden
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      {children}
    </SiteMusicContext.Provider>
  );
}

export function SiteMusicButton() {
  const music = useContext(SiteMusicContext);
  if (!music) return null;

  const label = music.playing ? 'Pause background music' : 'Play background music';
  const Icon = music.playing ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      className="celestial-music-toggle"
      aria-label={label}
      title={label}
      data-playing={music.playing}
      onClick={music.toggle}
    >
      <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}
