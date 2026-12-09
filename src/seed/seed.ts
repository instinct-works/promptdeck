const modules = import.meta.glob('./game_cover.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** The Universal Game Cover prompt, verbatim. Null when the file is not bundled. */
export const seedPrompt: string | null = Object.values(modules)[0] ?? null;
export const SEED_TITLE = 'Universal Game Cover';
