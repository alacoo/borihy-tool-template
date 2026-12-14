import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import introProjectRaw from '../assets/borihyBrandIntro.json';
import toolLaunchProjectRaw from '../assets/borihyToolLaunchIntro.json';
import BorihyBrandLoader from '../components/BorihyBrandLoader.vue';
import {
  evaluateAnimoraFrame,
  PLANET_ELEMENT_ID,
  REDUCED_MOTION_EMBLEM_TIME_SEC,
  resolveReducedMotionEmblemTime,
  TOOL_REDUCED_MOTION_EMBLEM_TIME_SEC,
  type AnimoraProject,
} from '../utils/animoraSvgEngine';
import { createAsyncToolView } from '../utils/asyncToolView';

const project = introProjectRaw as unknown as AnimoraProject;
const toolProject = toolLaunchProjectRaw as unknown as AnimoraProject;

async function renderLoader(props: Record<string, unknown>): Promise<string> {
  const app = createSSRApp({
    render: () => h(BorihyBrandLoader, props),
  });
  return renderToString(app);
}

describe('Borihy Brand Loader & Animora Engine', () => {
  it('loads both the 4.8s site emblem and 2.4s tool-launch Animora animations', () => {
    expect(project.app).toBe('animora');
    expect(project.width).toBe(1080);
    expect(project.height).toBe(1080);
    expect(project.duration).toBe(4.8);
    expect(project.elements).toHaveLength(13);

    expect(toolProject.app).toBe('animora');
    expect(toolProject.duration).toBe(2.4);
    expect(toolProject.elements).toHaveLength(7);
  });

  it('evaluates start, reduced-motion emblem, and end frames cleanly', () => {
    const startNodes = evaluateAnimoraFrame(project, 0);
    const reducedNodes = evaluateAnimoraFrame(project, REDUCED_MOTION_EMBLEM_TIME_SEC);
    const toolReducedNodes = evaluateAnimoraFrame(toolProject, TOOL_REDUCED_MOTION_EMBLEM_TIME_SEC);
    const endNodes = evaluateAnimoraFrame(project, project.duration);

    expect(startNodes.length).toBeGreaterThan(0);
    expect(reducedNodes.some((n) => n.id === PLANET_ELEMENT_ID)).toBe(true);
    expect(toolReducedNodes.length).toBeGreaterThan(0);
    expect(endNodes.length).toBeGreaterThan(0);
    expect(resolveReducedMotionEmblemTime('tool')).toBe(TOOL_REDUCED_MOTION_EMBLEM_TIME_SEC);
    expect(resolveReducedMotionEmblemTime('site')).toBe(REDUCED_MOTION_EMBLEM_TIME_SEC);
  });

  it('uses AnimoraSvgStage with an inline SVG fallback (no hardcoded /logo.svg) and debounces delayMs', async () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/BorihyBrandLoader.vue'),
      'utf8'
    );
    expect(source).toContain('AnimoraSvgStage');
    expect(source).not.toContain('/logo.svg');
    expect(source).toContain('motion-reduce:animate-none');
    expect(source).not.toContain('<style');

    expect(await renderLoader({ open: false, delayMs: 0 })).not.toContain('borihy-brand-loader');
    expect(await renderLoader({ open: true, delayMs: 150 })).not.toContain('borihy-brand-loader');

    const immediateHtml = await renderLoader({
      open: true,
      delayMs: 0,
      variant: 'contained',
      locale: 'en',
      label: 'Preparing tool...',
      progress: 140,
    });
    expect(immediateHtml).toContain('data-testid="borihy-brand-loader"');
    expect(immediateHtml).toContain('is-contained');
    expect(immediateHtml).toContain('Preparing tool...');
    expect(immediateHtml).toContain('100%');
    expect(immediateHtml).toContain('brh-brand-loader-fallback');
    expect(immediateHtml).not.toContain('<img');
  });

  it('exports valid async wrapper from createAsyncToolView', () => {
    expect(BorihyBrandLoader).toBeTruthy();
    expect(typeof BorihyBrandLoader).toBe('object');

    const asyncView = createAsyncToolView(async () => BorihyBrandLoader, {
      variant: 'contained',
      delay: 100,
    });
    expect(asyncView).toBeTruthy();
  });
});
