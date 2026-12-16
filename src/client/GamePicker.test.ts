import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { GamePicker } from './GamePicker';
import { I18nContext, messagesFor } from './i18n';

const games = [
  { id: 'salt', name: 'Salt', blurb: 'Pass it on.', meta: '3 to 20 players' },
  { id: 'spy', name: 'Spy', blurb: 'Find the odd one out.', meta: '3 to 20 players' },
];

function render(selected: string | undefined) {
  return renderToStaticMarkup(
    createElement(
      I18nContext,
      { value: { locale: 'en', text: messagesFor('en') } },
      createElement(GamePicker, { games, selected, onSelect: () => {} }),
    ),
  );
}

describe('GamePicker', () => {
  test('shows one button per game with its name, blurb and player range', () => {
    const markup = render(undefined);

    expect(markup.match(/<button/g)).toHaveLength(2);
    for (const text of ['Salt', 'Pass it on.', 'Spy', 'Find the odd one out.']) {
      expect(markup).toContain(text);
    }
    expect(markup.match(/3 to 20 players/g)).toHaveLength(2);
  });

  test('presses nothing when nothing is chosen', () => {
    expect(render(undefined)).not.toContain('aria-pressed="true"');
  });

  test('presses only the chosen game', () => {
    const markup = render('spy');

    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(markup).toMatch(/aria-pressed="true"[^>]*>(?:(?!<\/button>).)*Spy/s);
  });
});
