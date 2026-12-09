import { filledPhrase, phraseUnits } from '@/components/practice/phrase';

test('an ending gap stays attached to its adjective', () => {
  expect(phraseUnits(['mit ', ' alt', ' Mann'])).toEqual([
    [{ text: 'mit' }],
    [{ gap: 0 }],
    [{ text: 'alt' }, { gap: 1 }],
    [{ text: 'Mann' }],
  ]);
});

test('filled phrase drops the leading dash of endings', () => {
  expect(filledPhrase(['mit ', ' alt', ' Mann'], ['dem', '-en'])).toBe('mit dem alten Mann');
  expect(filledPhrase(['wegen gut', ' Wetters'], ['-en'])).toBe('wegen guten Wetters');
});
