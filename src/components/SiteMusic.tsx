import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const preferenceKey = 'celestial-site-music';
const SiteMusicContext = createContext<{ enabled: boolean; playing: boolean; toggle: () => void } | null>(null);

function readPreference() {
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
  void player.play().catch(() => undefined);
}

export function SiteMusicProvider({ children, ready }: PropsWithChildren<{ ready: boolean }>) {
  const audio = useRef<HTMLAudioElement>(null);
  const [enabled, setEnabled] = useState(readPreference);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!ready || !enabled || !player?.paused) return;

    const playAfterInteraction = (event: Event) => {
      if (!event.isTrusted || !player.paused) return;
      if (event.target instanceof Element && event.target.closest('.celestial-music-toggle')) return;
      play(player);
    };

    const stopListening = () => {
      window.removeEventListener('click', playAfterInteraction, true);
      window.removeEventListener('keydown', playAfterInteraction, true);
    };

    // Keep the first real interaction available if the browser blocks autoplay.
    window.addEventListener('click', playAfterInteraction, true);
    window.addEventListener('keydown', playAfterInteraction, true);
    player.addEventListener('playing', stopListening, { once: true });
    play(player);

    return () => {
      stopListening();
      player.removeEventListener('playing', stopListening);
    };
  }, [enabled, ready]);

  function toggle() {
    const player = audio.current;
    if (!player) return;

    const nextEnabled = !enabled;
    setEnabled(nextEnabled);
    savePreference(nextEnabled);
    if (nextEnabled) {
      play(player);
    } else {
      player.pause();
    }
  }

  return (
    <SiteMusicContext.Provider value={{ enabled, playing, toggle }}>
      <audio
        ref={audio}
        src="/audio/celestial-melody.mp3"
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

  const label = music.enabled ? 'Turn off background music' : 'Turn on background music';
  const Icon = music.enabled ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      className="celestial-music-toggle"
      aria-label="Background music"
      aria-pressed={music.enabled}
      title={label}
      data-playing={music.playing}
      onClick={music.toggle}
    >
      <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}
