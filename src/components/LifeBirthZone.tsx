import { useMemo } from 'react';
import { getBirthTimeZoneOptions, normalizeTimeZone } from '@/lib/birthTime';
import './life-birth-zone.css';

type Props = {
  value: string;
  onChange: (zone: string) => void;
  disabled?: boolean;
  error?: string;
  help?: string;
};

export default function LifeBirthZone({ value, onChange, disabled = false, error, help = 'Choose the time zone where you were born.' }: Props) {
  const { detectedZone, zones } = useMemo(getBirthTimeZoneOptions, []);
  const displayedZone = normalizeTimeZone(value);
  const helpId = error ? 'life-zone-help life-zone-error' : 'life-zone-help';

  return (
    <div className="life-field">
      <label htmlFor="life-time-zone">Time zone</label>
      <div className="life-field-control life-birth-zone">
        <input
          id="life-time-zone"
          type="text"
          list="life-zone-options"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={displayedZone}
          maxLength={80}
          disabled={disabled}
          placeholder="Search time zones"
          aria-describedby={helpId}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
        <datalist id="life-zone-options">
          {zones.map((zone) => <option key={zone} value={zone} />)}
        </datalist>
        <p className="life-birth-zone-help" id="life-zone-help">{help}</p>
        {detectedZone && displayedZone !== detectedZone && (
          <button
            className="life-birth-zone-suggestion"
            type="button"
            disabled={disabled}
            onClick={() => onChange(detectedZone)}
          >
            Use device time zone ({detectedZone})
          </button>
        )}
        {error && <p className="life-error" id="life-zone-error" role="alert">{error}</p>}
      </div>
    </div>
  );
}
