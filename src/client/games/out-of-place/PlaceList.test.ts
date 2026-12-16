import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { PlaceList } from './PlaceList';

function render(crossed: string[]) {
  return renderToStaticMarkup(
    createElement(PlaceList, { places: ['Bank', 'Beach', 'Zoo'], crossed, onToggle: () => {} }),
  );
}

describe('PlaceList', () => {
  test('shows one button per place', () => {
    const markup = render([]);

    expect(markup.match(/<button/g)).toHaveLength(3);
    for (const place of ['Bank', 'Beach', 'Zoo']) expect(markup).toContain(place);
  });

  test('marks only the crossed places', () => {
    const markup = render(['Beach']);

    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(markup).toMatch(/aria-pressed="true"[^>]*>Beach</);
  });
});
