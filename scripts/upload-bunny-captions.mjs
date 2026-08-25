import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import vm from 'node:vm';

const projectRoot = new URL('../', import.meta.url).pathname;
const apply = process.argv.includes('--apply');
const libraryId = process.env.BUNNY_LIBRARY_ID || '736464';
const apiKey = process.env.BUNNY_STREAM_API_KEY;

const readGlobal = async (path, key) => {
  const context = { window: {} };
  vm.runInNewContext(await readFile(path, 'utf8'), context, { filename: path });
  return context.window[key];
};

const catalog = await readGlobal(join(projectRoot, 'catalog.js'), 'MEMBER_CATALOG');
const candidates = catalog.lessons.filter(lesson => lesson.video_guid && lesson.caption_url);
const missingVideo = catalog.lessons.filter(lesson => lesson.format === 'video' && !lesson.video_guid);

if (!apply) {
  console.log(JSON.stringify({ mode: 'dry-run', libraryId, captionsReady: candidates.length, missingVideo: missingVideo.map(({ id, title }) => ({ id, title })) }, null, 2));
  process.exit(0);
}

if (!apiKey) throw new Error('Defina BUNNY_STREAM_API_KEY somente no processo que fará o envio.');

let uploaded = 0;
const failures = [];
for (const lesson of candidates) {
  try {
    const captionsFile = (await readFile(join(projectRoot, lesson.caption_url))).toString('base64');
    const response = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos/${lesson.video_guid}/captions/pt`, {
      method: 'POST',
      headers: { AccessKey: apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ srclang: 'pt', label: 'Português', captionsFile }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    uploaded += 1;
  } catch (error) {
    failures.push({ id: lesson.id, videoGuid: lesson.video_guid, error: error.message });
  }
}

console.log(JSON.stringify({ mode: 'apply', uploaded, failed: failures.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;
