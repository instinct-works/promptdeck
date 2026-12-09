import { readFileSync, writeFileSync } from 'node:fs';

const source = readFileSync('src/config.ts', 'utf8');
const pick = (key) => {
  const match = new RegExp(`${key}:\\s*'([^']+)'`).exec(source);
  if (!match) throw new Error(`src/config.ts is missing ${key}`);
  return match[1];
};
const config = { appId: pick('appId'), appName: pick('appName'), webDir: 'dist', android: { allowMixedContent: false } };
writeFileSync('capacitor.config.json', `${JSON.stringify(config, null, 2)}\n`);
console.log('capacitor.config.json', config.appId, config.appName);
