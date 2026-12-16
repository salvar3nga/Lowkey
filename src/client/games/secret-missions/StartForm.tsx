import { useState } from 'react';
import { secretMissionsOptions } from '../../../games/secret-missions/options';
import type { TaskLanguage } from '../../../shared/protocol';
import { useI18n } from '../../i18n';
import { LanguageField } from '../../LanguageField';
import { lastOptions, rememberOptions } from '../../lastOptions';

interface StartFormProps {
  isConnected: boolean;
  onStart: (options: { language: TaskLanguage }) => void;
}

export function StartForm({ isConnected, onStart }: StartFormProps) {
  const { locale, text } = useI18n();
  const [language, setLanguage] = useState<TaskLanguage>(
    () => lastOptions('secret-missions', secretMissionsOptions)?.language ?? locale,
  );

  function start() {
    const options = { language };
    rememberOptions('secret-missions', options);
    onStart(options);
  }

  return (
    <div className="actions">
      <LanguageField
        label={text.secretMissions.taskLanguage}
        value={language}
        onChange={setLanguage}
      />
      <button type="button" className="button primary" disabled={!isConnected} onClick={start}>
        {text.start}
      </button>
    </div>
  );
}
