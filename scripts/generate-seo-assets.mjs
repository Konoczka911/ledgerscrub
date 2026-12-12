import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  const robotsSrc = path.resolve(process.cwd(), 'public', 'robots.txt');
  if (fs.existsSync(robotsSrc)) {
    fs.copyFileSync(robotsSrc, path.join(distDir, 'robots.txt'));
  }
}
console.log('[seo] Base SEO assets check complete.');
