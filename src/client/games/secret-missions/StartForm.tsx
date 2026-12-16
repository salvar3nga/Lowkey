import { useState } from 'react';
import type { TaskLanguage } from '../../../shared/protocol';
import { useI18n } from '../../i18n';
import { LanguageField } from '../../LanguageField';

interface StartFormProps {
  isConnected: boolean;
  onStart: (options: { language: TaskLanguage }) => void;
}

export function StartForm({ isConnected, onStart }: StartFormProps) {
  const { locale, text } = useI18n();
  const [language, setLanguage] = useState<TaskLanguage>(locale);

  return (
    <div className="actions">
      <LanguageField
        label={text.secretMissions.taskLanguage}
        value={language}
        onChange={setLanguage}
      />
      <button
        type="button"
        className="button primary"
        disabled={!isConnected}
        onClick={() => onStart({ language })}
      >
        {text.start}
      </button>
    </div>
  );
}
