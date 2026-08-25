import { writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { cases, categories } from '/Users/igor/Documents/Codex/2026-07-25/pre/app/cases.ts';
import { getCaseResearch } from '/Users/igor/Documents/Codex/2026-07-25/pre/app/case-research.ts';

const outputPath = process.argv[2] || new URL('../cases-catalog.js', import.meta.url);
const normalizeTypography = (value: unknown): unknown => {
  if (typeof value === 'string') return value.replace(/[—–]/g, '-');
  if (Array.isArray(value)) return value.map(normalizeTypography);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalizeTypography(item)]));
  }
  return value;
};

const catalog = cases
  .slice()
  .sort((a, b) => a.rank - b.rank)
  .map(item => {
    const research = getCaseResearch(item);
    const localMedia = item.media?.src?.startsWith('/media/')
      ? `assets/images/cases/bussola/${basename(item.media.src)}`
      : null;

    return normalizeTypography({
      id: item.id,
      rank: item.rank,
      title: item.title || item.result,
      company: item.company,
      eyebrow: item.eyebrow,
      category: item.category,
      sector: item.sector,
      impact: item.impact,
      implementation_bucket: item.implementationBucket,
      evidence: item.evidence,
      score: item.score,
      result: item.result,
      result_context: item.resultContext,
      time: item.time,
      source_type: item.sourceType,
      problem: item.problem,
      summary: research.executiveSummary || `${item.result}. ${item.resultContext}`,
      content: item.problem,
      flow: item.flow,
      outcomes: item.outcomes,
      controls: item.controls || [],
      tools: item.tools.map(tool => ({
        ...tool,
        logo: tool.logo?.startsWith('/logos/')
          ? `assets/images/cases/bussola-logos/${basename(tool.logo)}`
          : null,
      })),
      image_path: localMedia,
      image_alt: item.media?.alt || '',
      media_kind: item.media?.kind || null,
      source_url: item.xUrl,
      sources: item.sources,
      missing: item.missing,
      research,
    });
  });

async function main() {
  await writeFile(
    outputPath,
    `window.MEMBER_CASE_CATEGORIES = ${JSON.stringify(categories)};\nwindow.MEMBER_CASES = ${JSON.stringify(catalog, null, 2)};\n`,
  );

  console.log(JSON.stringify({
    cases: catalog.length,
    categories: categories.length - 1,
    with_local_media: catalog.filter(item => item.image_path).length,
    with_controls: catalog.filter(item => item.controls.length).length,
    with_metrics: catalog.filter(item => item.research.metrics.length).length,
  }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
