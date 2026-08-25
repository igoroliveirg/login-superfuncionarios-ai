import { readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

const sourcePath = process.argv[2] || '/Users/igor/Downloads/aulas-com-video-builders (1).html';
const outputPath = process.argv[3] || new URL('../catalog.js', import.meta.url);
const videoMapPath = new URL('../data/bunny-videos.json', import.meta.url);

const decode = value => String(value || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const seconds = value => String(value).split(':').reduce((total, part) => total * 60 + Number(part), 0);
const slugFromUrl = value => new URL(value).pathname.split('/').filter(Boolean).at(-2);

const metadata = {
  'agente-social-media-ia': {
    eyebrow: 'Automação criativa',
    description: 'Construa um agente que transforma referências em conteúdo com identidade de marca.',
    module: 'Agente de Social Media',
  },
  'aos-que-nunca-programaram': {
    eyebrow: 'Fundamentos essenciais',
    description: 'Domine o vocabulário, o terminal, Git e GitHub para começar a construir sem medo.',
    module: 'Primeiros passos',
  },
  'claude-code': {
    eyebrow: 'Engenharia com agentes',
    description: 'Use Claude Code para sair do primeiro comando e chegar a aplicações publicadas.',
    module: 'Claude Code na prática',
  },
  'dominando-codex': {
    eyebrow: 'Codificação agentiva',
    description: 'Transforme intenção em software com Codex, contexto bem preparado e ciclos de verificação.',
    module: 'Da ideia ao produto',
  },
  'encontros-ao-vivo': {
    eyebrow: 'Laboratório coletivo',
    description: 'Reveja as sessões ao vivo, os projetos dos alunos e as decisões tomadas em tempo real.',
    module: 'Encontros ao vivo',
  },
  'faca-filmes-com-ia': {
    eyebrow: 'Cinema generativo',
    description: 'Conduza briefing, roteiro, personagens, frames, animação e edição em um fluxo cinematográfico.',
    module: 'Do briefing à edição',
  },
  'masterizando-remotion': {
    eyebrow: 'Motion programável',
    description: 'Crie vídeos profissionais com composição, transições e movimento controlados por código.',
    module: 'Motion design em código',
  },
  'seu-proprio-calendly': {
    eyebrow: 'Produto completo',
    description: 'Construa e publique uma experiência própria de agendamento, da interface à infraestrutura.',
    module: 'Seu próprio produto',
  },
};

const html = await readFile(sourcePath, 'utf8');
const { videos } = JSON.parse(await readFile(videoMapPath, 'utf8'));
const sections = [...html.matchAll(/<section class="course">([\s\S]*?)<\/section>/g)].map(match => match[1]);
const courses = [];
const modules = [];
const lessons = [];

for (const [courseIndex, section] of sections.entries()) {
  const title = decode(section.match(/<h2>([\s\S]*?)<\/h2>/)?.[1]);
  const firstUrl = section.match(/<a\s+href="([^"]+\.mp4)"/)?.[1];
  if (!title || !firstUrl) continue;
  const courseId = slugFromUrl(firstUrl);
  const meta = metadata[courseId] || { eyebrow: `Curso ${courseIndex + 1}`, description: title, module: 'Curso completo' };
  let activeModuleTitle = meta.module;
  let modulePosition = 0;
  let lessonPosition = 0;
  let totalSeconds = 0;
  const tokens = [...section.matchAll(/<h3>([\s\S]*?)<\/h3>|<ul>([\s\S]*?)<\/ul>/g)];

  for (const token of tokens) {
    if (token[1]) {
      activeModuleTitle = decode(token[1]);
      continue;
    }
    const rows = [...token[2].matchAll(/<li>([\s\S]*?)<\/li>/g)];
    if (!rows.length) continue;
    modulePosition += 1;
    const moduleId = `${courseId}-m${String(modulePosition).padStart(2, '0')}`;
    modules.push({ id: moduleId, course_id: courseId, title: activeModuleTitle, position: modulePosition });
    for (const row of rows) {
      const url = row[1].match(/<a\s+href="([^"]+\.mp4)"[^>]*>([\s\S]*?)<\/a>/);
      const duration = decode(row[1].match(/<span class="dur">([\s\S]*?)<\/span>/)?.[1]);
      if (!url || !duration) continue;
      lessonPosition += 1;
      const lessonTitle = decode(url[2]);
      const sourceUrl = url[1];
      const filename = basename(new URL(sourceUrl).pathname);
      const hosted = videos[`${courseId}__${filename}`];
      const durationSeconds = seconds(duration);
      totalSeconds += durationSeconds;
      lessons.push({
        id: `${courseId}-${String(lessonPosition).padStart(2, '0')}`,
        course_id: courseId,
        module_id: moduleId,
        title: lessonTitle,
        summary: `Acompanhe ${lessonTitle.toLocaleLowerCase('pt-BR')} e transforme a demonstração em uma etapa prática do seu projeto.`,
        content: 'Execute a aula junto com o instrutor. Ao final, registre as decisões, comandos e ajustes que devem ser reutilizados no seu próprio sistema.',
        duration_minutes: Math.max(1, Math.ceil(durationSeconds / 60)),
        duration_seconds: durationSeconds,
        source_url: sourceUrl,
        video_guid: hosted?.guid || null,
        video_url: hosted?.player_url || null,
        position: lessonPosition,
        published: true,
      });
    }
  }

  const coverPath = `assets/images/courses/builders/${courseId}.png`;
  const emblemPath = `assets/images/courses/icons/${courseId}.png`;
  courses.push({
    id: courseId,
    title,
    eyebrow: meta.eyebrow,
    description: meta.description,
    cover_path: coverPath,
    emblem_path: emblemPath,
    estimated_minutes: Math.max(1, Math.ceil(totalSeconds / 60)),
    position: courseIndex + 1,
    published: true,
  });
}

const catalog = { library_id: 736464, courses, modules, lessons };
await writeFile(outputPath, `window.MEMBER_CATALOG = ${JSON.stringify(catalog, null, 2)};\n`);

const missing = lessons.filter(lesson => !lesson.video_url);
console.log(JSON.stringify({ courses: courses.length, modules: modules.length, lessons: lessons.length, hosted: lessons.length - missing.length, missing: missing.map(item => ({ id: item.id, title: item.title, source_url: item.source_url })) }, null, 2));
