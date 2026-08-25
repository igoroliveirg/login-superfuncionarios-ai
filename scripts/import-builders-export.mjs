import { execFile } from 'node:child_process';
import { copyFile, mkdtemp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { promisify } from 'node:util';
import vm from 'node:vm';

const execFileAsync = promisify(execFile);
const inputPath = process.argv[2] || '/Users/igor/Downloads/export-cursos-builders (1).zip';
const projectRoot = new URL('../', import.meta.url).pathname;
const catalogPath = join(projectRoot, 'catalog.js');
const contentPath = join(projectRoot, 'lesson-content.js');
const learningRoot = join(projectRoot, 'data', 'courses');
const courseAliases = { 'agente-de-social-media-com-ia': 'agente-social-media-ia' };
const unavailableVideoSources = new Set([
  'https://pub-fbd34500a42a44e48ba4a9a7c595b657.r2.dev/courses/dominando-codex/aula-7-codex.mp4',
]);

const cleanTypography = value => String(value || '')
  .replace(/[ \t]*[—–][ \t]*/g, ' - ')
  .replace(/\s+-\s+-\s+/g, ' - ')
  .replace(/[ \t]+\n/g, '\n')
  .trim();

const slugify = value => cleanTypography(value)
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const secondsFromLabel = value => /^\d+:\d{2}(?::\d{2})?$/.test(value)
  ? value.split(':').reduce((total, part) => total * 60 + Number(part), 0)
  : 0;

const sectionText = (markdown, heading) => {
  const match = new RegExp(`^##\\s+${heading}[^\\n]*$`, 'im').exec(markdown);
  if (!match) return '';
  const remainder = markdown.slice(match.index + match[0].length).replace(/^\n/, '');
  const nextHeading = remainder.search(/^##\s+/m);
  return remainder.slice(0, nextHeading < 0 ? remainder.length : nextHeading).trim();
};

const parseLinks = markdown => [...markdown.matchAll(/\[([^\]]+)]\(([^)]+)\)(?:\s*[-:]\s*([^\n]+))?/g)].map(match => ({
  label: cleanTypography(match[1]),
  url: match[2].trim(),
  description: cleanTypography(match[3] || ''),
}));

const summaryFrom = (content, title) => {
  const objective = sectionText(content, '(?:Objetivo|O que você aprende)').split('\n')
    .map(line => line.replace(/^\s*[-*]\s*/, '').replace(/\[([^\]]+)]\([^)]+\)/g, '$1').replace(/[*_`#>]/g, '').trim().replace(/[.!?]+$/, ''))
    .filter(Boolean).slice(0, 2).join('. ');
  if (objective) return `${cleanTypography(objective).replace(/[.!?]+$/, '')}.`;
  const paragraph = content.split(/\n\s*\n/).map(block => block.trim()).find(block =>
    block && !/^(#|```|[-*]\s|\d+\.\s|>)/.test(block)
  );
  const plain = cleanTypography((paragraph || `Material prático sobre ${title}.`)
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1').replace(/[*_`#>]/g, '').replace(/\s+/g, ' '));
  return plain.length > 190 ? `${plain.slice(0, 187).replace(/\s+\S*$/, '')}...` : plain;
};

const parseChapter = line => {
  const match = line.match(/^\s*[-*]\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*[-—–:]\s*(.+)$/);
  if (!match) return null;
  return { time: match[1], seconds: secondsFromLabel(match[1]), title: cleanTypography(match[2]) };
};

async function exists(path) { try { await stat(path); return true; } catch { return false; } }

async function resolveSource(path) {
  if ((await stat(path)).isDirectory()) return { root: path, cleanup: null };
  const temp = await mkdtemp(join(tmpdir(), 'builders-export-'));
  await execFileAsync('unzip', ['-q', path, '-d', temp]);
  const entries = await readdir(temp, { withFileTypes: true });
  const folder = entries.find(entry => entry.isDirectory() && entry.name.includes('export-cursos-builders'));
  if (!folder) throw new Error('O ZIP não contém a pasta export-cursos-builders.');
  return { root: join(temp, folder.name), cleanup: temp };
}

function readCatalog(source) {
  const context = { window: {} };
  vm.runInNewContext(source, context, { filename: catalogPath });
  return context.window.MEMBER_CATALOG;
}

const videoFilename = url => url ? basename(new URL(url).pathname) : '';

async function main() {
  const { root, cleanup } = await resolveSource(inputPath);
  try {
    const existing = readCatalog(await readFile(catalogPath, 'utf8'));
    const courses = existing.courses.map(course => ({ ...course }));
    const existingBySource = new Map(existing.lessons.filter(item => item.source_url).map(item => [
      `${item.course_id}__${videoFilename(item.source_url)}`, item,
    ]));
    const modules = [];
    const lessons = [];
    const content = {};
    const sourceCourses = (await readdir(root, { withFileTypes: true }))
      .filter(entry => entry.isDirectory()).map(entry => entry.name);

    for (const sourceCourse of sourceCourses) {
      const courseId = courseAliases[sourceCourse] || sourceCourse;
      const course = courses.find(item => item.id === courseId);
      if (!course) throw new Error(`Curso sem correspondência no catálogo: ${sourceCourse}`);
      const courseDir = join(root, sourceCourse);
      const lessonFolders = (await readdir(courseDir, { withFileTypes: true }))
        .filter(entry => entry.isDirectory())
        .map(entry => entry.name)
        .sort((a, b) => Number(a.match(/^\d+/)?.[0]) - Number(b.match(/^\d+/)?.[0]));
      const moduleByTitle = new Map();
      let totalMinutes = 0;

      for (const folder of lessonFolders) {
        const folderPath = join(courseDir, folder);
        const markdownPath = join(folderPath, 'aula.md');
        if (!(await exists(markdownPath))) continue;
        const sourceMarkdown = cleanTypography(await readFile(markdownPath, 'utf8'));
        const title = cleanTypography(sourceMarkdown.match(/^#\s+(.+)$/m)?.[1] || folder.replace(/^\d+-/, ''));
        const section = cleanTypography(sourceMarkdown.match(/\*\*Seção:\*\*\s*([^\n*]+?)(?=\s*\*\*Duração:|$)/)?.[1] || 'Curso completo');
        const durationLabel = cleanTypography(sourceMarkdown.match(/\*\*Duração:\*\*\s*([^\n]+)/)?.[1] || '');
        const sourceUrl = sourceMarkdown.match(/^\*\*Vídeo:\*\*\s*(\S+)/m)?.[1] || null;
        const rawContent = sourceMarkdown.split(/^##\s+Conteúdo da aula\s*$/m)[1]?.trim() || '';
        const chaptersText = sectionText(sourceMarkdown, 'Capítulos');
        const materialsText = sectionText(sourceMarkdown, 'Materiais(?: complementares)?');
        const chapters = chaptersText.split('\n').map(parseChapter).filter(Boolean);
        const materials = parseLinks(materialsText);
        const position = Number(folder.match(/^\d+/)?.[0]) || lessons.filter(item => item.course_id === courseId).length + 1;
        const matched = sourceUrl ? existingBySource.get(`${courseId}__${videoFilename(sourceUrl)}`) : null;
        if (sourceUrl && !matched) throw new Error(`Vídeo sem correspondência: ${courseId}/${folder}`);
        const unavailableSource = unavailableVideoSources.has(sourceUrl);
        const kind = sourceUrl && !unavailableSource ? 'video' : /fixa[cç][aã]o/i.test(`${folder} ${title}`) ? 'practice' : /requisito|setup/i.test(`${folder} ${title}`) ? 'guide' : 'reading';
        const lessonId = matched?.id || `${courseId}-${kind}-${slugify(folder.replace(/^\d+-/, ''))}`;
        const durationSeconds = unavailableSource ? 0 : secondsFromLabel(durationLabel);
        const readingMinutes = Math.max(2, Math.ceil(rawContent.split(/\s+/).filter(Boolean).length / 180));
        const durationMinutes = durationSeconds ? Math.max(1, Math.ceil(durationSeconds / 60)) : readingMinutes;
        totalMinutes += durationMinutes;

        let moduleId = moduleByTitle.get(section);
        if (!moduleId) {
          moduleId = `${courseId}-m${String(moduleByTitle.size + 1).padStart(2, '0')}`;
          moduleByTitle.set(section, moduleId);
          modules.push({ id: moduleId, course_id: courseId, title: section, position: moduleByTitle.size });
        }

        const assetDir = join(learningRoot, courseId, lessonId);
        await mkdir(assetDir, { recursive: true });
        const publicBase = `data/courses/${courseId}/${lessonId}`;
        const assetMap = {};
        for (const [name, key] of [['legenda.vtt', 'caption_url'], ['legenda.srt', 'srt_url'], ['transcricao.txt', 'transcript_url']]) {
          const source = join(folderPath, name);
          if (await exists(source)) {
            await copyFile(source, join(assetDir, name));
            assetMap[key] = `${publicBase}/${name}`;
          }
        }
        const transcript = assetMap.transcript_url ? cleanTypography(await readFile(join(folderPath, 'transcricao.txt'), 'utf8')) : '';
        const summary = summaryFrom(rawContent, title);
        lessons.push({
          ...(matched || {}), id: lessonId, course_id: courseId, module_id: moduleId, title, summary,
          content: summary, duration_minutes: durationMinutes, duration_seconds: durationSeconds,
          duration_label: durationSeconds ? durationLabel : `${durationMinutes} min de leitura`, source_url: sourceUrl,
          video_guid: unavailableSource ? null : matched?.video_guid || null,
          video_url: unavailableSource ? null : matched?.video_url || null,
          source_status: unavailableSource ? 'unavailable' : 'available',
          position, format: kind, published: true, ...assetMap,
        });
        content[lessonId] = { markdown: rawContent, chapters, materials, transcript, ...assetMap };
      }
      course.estimated_minutes = totalMinutes;
    }

    const order = new Map(courses.map(course => [course.id, course.position]));
    modules.sort((a, b) => order.get(a.course_id) - order.get(b.course_id) || a.position - b.position);
    lessons.sort((a, b) => order.get(a.course_id) - order.get(b.course_id) || a.position - b.position);
    await writeFile(catalogPath, `window.MEMBER_CATALOG = ${JSON.stringify({ ...existing, courses, modules, lessons }, null, 2)};\n`);
    await writeFile(contentPath, `window.MEMBER_LESSON_CONTENT = ${JSON.stringify(content)};\n`);

    const formats = Object.groupBy ? Object.groupBy(lessons, item => item.format) : lessons.reduce((acc, item) => ((acc[item.format] ||= []).push(item), acc), {});
    console.log(JSON.stringify({
      courses: courses.length, modules: modules.length, lessons: lessons.length,
      formats: Object.fromEntries(Object.entries(formats).map(([key, items]) => [key, items.length])),
      captions: lessons.filter(item => item.caption_url).length,
      transcripts: lessons.filter(item => item.transcript_url).length,
      materials: Object.values(content).reduce((sum, item) => sum + item.materials.length, 0),
      chapters: Object.values(content).reduce((sum, item) => sum + item.chapters.length, 0),
      bunnyVideos: lessons.filter(item => item.video_url).length,
      missingBunny: lessons.filter(item => item.format === 'video' && !item.video_url).map(item => ({ id: item.id, title: item.title })),
    }, null, 2));
  } finally {
    if (cleanup) await rm(cleanup, { recursive: true, force: true });
  }
}

await main();
