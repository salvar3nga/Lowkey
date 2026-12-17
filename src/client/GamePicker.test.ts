import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { GamePicker } from './GamePicker';
import { I18nContext, messagesFor } from './i18n';

const games = [
  {
    id: 'salt',
    name: 'Salt',
    blurb: 'Pass it on.',
    meta: '3 to 20 players',
    accentClass: 'a',
    mark: null,
  },
  {
    id: 'spy',
    name: 'Spy',
    blurb: 'Find the odd one out.',
    meta: '3 to 20 players',
    accentClass: 'b',
    mark: null,
  },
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
  test('offers one radio per game with its name, blurb and meta line', () => {
    const markup = render(undefined);

    expect(markup.match(/type="radio"/g)).toHaveLength(2);
    for (const text of ['Salt', 'Pass it on.', 'Spy', 'Find the odd one out.']) {
      expect(markup).toContain(text);
    }
    expect(markup.match(/3 to 20 players/g)).toHaveLength(2);
  });

  test('groups the radios under the heading', () => {
    const markup = render(undefined);
    const headingId = markup.match(/<h2 id="([^"]+)"/)?.[1];

    expect(headingId).toBeDefined();
    expect(markup).toContain(`role="radiogroup" aria-labelledby="${headingId}"`);
  });

  test('checks nothing when nothing is chosen', () => {
    expect(render(undefined)).not.toContain('checked');
  });

  test('checks only the chosen game', () => {
    const markup = render('spy');

    expect(markup.match(/checked=""/g)).toHaveLength(1);
    expect(markup).toMatch(/checked=""(?:(?!<\/label>).)*Spy/s);
  });
});
