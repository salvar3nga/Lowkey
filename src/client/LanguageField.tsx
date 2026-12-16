import { taskLanguage, type TaskLanguage } from '../shared/protocol';
import { useI18n } from './i18n';

interface LanguageFieldProps {
  value: TaskLanguage;
  onChange: (language: TaskLanguage) => void;
}

export function LanguageField({ value, onChange }: LanguageFieldProps) {
  const { text } = useI18n();

  return (
    <label>
      {text.taskLanguage}
      <select value={value} onChange={(event) => onChange(taskLanguage.parse(event.target.value))}>
        {taskLanguage.options.map((option) => (
          <option key={option} value={option}>
            {text.languageNames[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
