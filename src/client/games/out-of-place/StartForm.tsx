import { useState } from 'react';
import { outOfPlaceOptions } from '../../../games/out-of-place/options';
import { spyCountsFor } from '../../../games/out-of-place/spies';
import type { TaskLanguage } from '../../../shared/protocol';
import type { StartFormProps } from '../game';
import { useI18n } from '../../i18n';
import { LanguageField } from '../../LanguageField';
import { lastOptions, rememberOptions } from '../../lastOptions';

const TIMER_MINUTES = [6, 7, 8, 9, 10];
const DEFAULT_MINUTES = 8;

export function StartForm({ playerCount, isConnected, onStart }: StartFormProps) {
  const { locale, text } = useI18n();
  const [last] = useState(() => lastOptions('out-of-place', outOfPlaceOptions));
  const [language, setLanguage] = useState<TaskLanguage>(last?.language ?? locale);
  const [spyCount, setSpyCount] = useState(last?.spyCount ?? 1);
  const [minutes, setMinutes] = useState(last?.minutes ?? DEFAULT_MINUTES);
  const offeredSpyCounts = spyCountsFor(playerCount);
  // Someone may leave after the host picked, so never send more than the group now allows.
  const allowedSpyCount = Math.min(spyCount, offeredSpyCounts.length);

  function start() {
    const options = { language, spyCount: allowedSpyCount, minutes };
    rememberOptions('out-of-place', options);
    onStart(options);
  }

  return (
    <div className="actions">
      <LanguageField
        label={text.outOfPlace.placeLanguage}
        value={language}
        onChange={setLanguage}
      />
      {offeredSpyCounts.length > 1 ? (
        <>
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
        </>
      ) : (
        <p className="hint">{text.outOfPlace.oneSpy}</p>
      )}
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
      <button type="button" className="button primary" disabled={!isConnected} onClick={start}>
        {text.start}
      </button>
    </div>
  );
}
