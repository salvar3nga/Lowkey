import { taskLanguage, type TaskLanguage } from '../shared/protocol';
import { useI18n } from './i18n';

interface LanguageFieldProps {
  label: string;
  value: TaskLanguage;
  onChange: (language: TaskLanguage) => void;
}

export function LanguageField({ label, value, onChange }: LanguageFieldProps) {
  const { text } = useI18n();

  return (
    <label>
      {label}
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
