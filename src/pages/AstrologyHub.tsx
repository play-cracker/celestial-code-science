import { lazy, useEffect, useState, type ComponentType } from 'react';
import { Calculator, CircleDot, HeartHandshake, Layers3, Orbit, Sun, type LucideIcon } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import HoroscopeSection from '@/components/HoroscopeSection';
import KundaliGenerator from '@/components/KundaliGenerator';
import KundliMatching from '@/components/KundliMatching';
import NumerologyReading from '@/components/NumerologyReading';
import { LifeReadingExperience } from './LifeReading';
import { astrologyToolPath, isAstrologyTool, type AstrologyTool } from '@/lib/astrologyTools';
import './celestial-tools.css';
import './celestial-tarot.css';
import './astrology-hub.css';

const TarotSection = lazy(() => import('@/components/TarotSection'));

type ToolOption = {
  id: AstrologyTool;
  label: string;
  icon: LucideIcon;
  component: ComponentType<{ embedded?: boolean }>;
};

const tools: ToolOption[] = [
  { id: 'horoscope', label: 'Daily Horoscope', icon: Sun, component: HoroscopeSection },
  { id: 'life-reading', label: 'Life Reading', icon: Orbit, component: LifeReadingExperience },
  { id: 'tarot', label: 'Tarot', icon: Layers3, component: TarotSection },
  { id: 'kundli', label: 'Kundli', icon: CircleDot, component: KundaliGenerator },
  { id: 'kundli-matching', label: 'Kundli Matching', icon: HeartHandshake, component: KundliMatching },
  { id: 'numerology', label: 'Numerology', icon: Calculator, component: NumerologyReading },
];

export default function AstrologyHub() {
  const [searchParams] = useSearchParams();
  const requested = searchParams.get('tool');
  const selectedTool = isAstrologyTool(requested) ? requested : 'horoscope';
  const [openedTools, setOpenedTools] = useState(() => new Set<AstrologyTool>());

  useEffect(() => {
    setOpenedTools((opened) => opened.has(selectedTool) ? opened : new Set([...opened, selectedTool]));
  }, [selectedTool]);

  return (
    <div className="celestial-site celestial-tool-page astro-hub" data-astro-tool={selectedTool}>
      <Navigation />
      <main className="celestial-shell astro-hub-main" id="main-content" tabIndex={-1}>
        <header className="astro-hub-header">
          <h1>Astrology Hub</h1>
          <p>Read your sign for today, explore a birth chart, or choose a tool for tarot, numerology, and Kundli matching.</p>
        </header>

        <nav className="astro-hub-dock" aria-label="Astrology tools">
          {tools.map(({ id, label, icon: Icon }) => (
            <Link key={id} to={astrologyToolPath(id)} aria-current={selectedTool === id ? 'page' : undefined}>
              <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="astro-hub-workspace" id="astrology-workspace" tabIndex={-1}>
          {tools.map(({ id, component: Tool }) => (
            (selectedTool === id || openedTools.has(id)) && (
              <div key={id} className="astro-hub-pane" hidden={selectedTool !== id}>
                <Tool embedded />
              </div>
            )
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
