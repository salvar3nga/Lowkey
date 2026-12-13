import { locales, useI18n, type Locale } from './i18n';

export function LocaleSwitch({ onSwitch }: { onSwitch: (locale: Locale) => void }) {
  const { locale, text } = useI18n();

  return (
    <label>
      <span className="visually-hidden">{text.menuLanguage}</span>
      <select value={locale} onChange={(event) => onSwitch(event.target.value as Locale)}>
        {locales.map((option) => (
          <option key={option} value={option}>
            {text.languageNames[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
