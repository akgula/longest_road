function wordsOf(name: string) {
  return name.trim().split(/\s+/);
}

export function shortNames(names: readonly string[]): string[] {
  const firstWords = names.map((name) => wordsOf(name)[0] ?? name);
  const sharing = new Map<string, number>();
  for (const first of firstWords) {
    sharing.set(first, (sharing.get(first) ?? 0) + 1);
  }

  return names.map((name, index) => {
    const [first = name, second] = wordsOf(name);
    if ((sharing.get(firstWords[index]!) ?? 0) < 2 || !second) return first;
    return `${first} ${Array.from(second)[0]}.`;
  });
}
