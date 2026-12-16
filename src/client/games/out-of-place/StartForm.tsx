import { useState } from 'react';
import { spyCountsFor } from '../../../games/out-of-place/spies';
import type { TaskLanguage } from '../../../shared/protocol';
import type { StartFormProps } from '../game';
import { useI18n } from '../../i18n';
import { LanguageField } from '../../LanguageField';

const TIMER_MINUTES = [6, 7, 8, 9, 10];
const DEFAULT_MINUTES = 8;

export function StartForm({ playerCount, isConnected, onStart }: StartFormProps) {
  const { locale, text } = useI18n();
  const [language, setLanguage] = useState<TaskLanguage>(locale);
  const [spyCount, setSpyCount] = useState(1);
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES);
  const offeredSpyCounts = spyCountsFor(playerCount);
  // Someone may leave after the host picked, so never send more than the group now allows.
  const allowedSpyCount = Math.min(spyCount, offeredSpyCounts.length);

  return (
    <div className="actions">
      <LanguageField
        label={text.outOfPlace.placeLanguage}
        value={language}
        onChange={setLanguage}
      />
      <label>
        {text.outOfPlace.spies}
        <select
          value={allowedSpyCount}
          onChange={(event) => setSpyCount(Number(event.target.value))}
        >
          {offeredSpyCounts.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </label>
      <p className="hint">{text.outOfPlace.spyLimit}</p>
      <label>
        {text.outOfPlace.timer}
        <select value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>
          {TIMER_MINUTES.map((count) => (
            <option key={count} value={count}>
              {text.outOfPlace.minutes(count)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="button primary"
        disabled={!isConnected}
        onClick={() => onStart({ language, spyCount: allowedSpyCount, minutes })}
      >
        {text.start}
      </button>
    </div>
  );
}
