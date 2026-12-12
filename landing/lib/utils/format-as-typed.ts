// Re-formats a text box as it's typed (caps its length, adds the spaces or dashes) and keeps the caret
// after the same character, so editing the middle of a code doesn't jump to the end.
// `significant` matches one character that counts (a digit or letter), not the separators.
export function formatAsTyped(input: HTMLInputElement, format: (raw: string) => string, significant: RegExp): string {
  const caret = input.selectionStart ?? input.value.length;
  const before = [...input.value.slice(0, caret)].filter((char) => significant.test(char)).length;
  const next = format(input.value);

  let position = 0;
  for (let seen = 0; position < next.length && seen < before; position++) {
    if (significant.test(next[position])) seen++;
  }

  input.value = next;
  if (document.activeElement === input) input.setSelectionRange(position, position);
  return next;
}
