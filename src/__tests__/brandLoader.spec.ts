import { describe, expect, it } from 'vitest';
import introProjectRaw from '../assets/borihyBrandIntro.json';
import BorihyBrandLoader from '../components/BorihyBrandLoader.vue';
import {
  evaluateAnimoraFrame,
  PLANET_ELEMENT_ID,
  REDUCED_MOTION_EMBLEM_TIME_SEC,
  type AnimoraProject,
} from '../utils/animoraSvgEngine';
import { createAsyncToolView } from '../utils/asyncToolView';

const project = introProjectRaw as unknown as AnimoraProject;

describe('Borihy Brand Loader & Animora Engine', () => {
  it('loads the 4.8s Animora brand emblem animation with 13 vector layers', () => {
    expect(project.app).toBe('animora');
    expect(project.width).toBe(1080);
    expect(project.height).toBe(1080);
    expect(project.duration).toBe(4.8);
    expect(project.elements).toHaveLength(13);
  });

  it('evaluates start, reduced-motion emblem, and end frames cleanly', () => {
    const startNodes = evaluateAnimoraFrame(project, 0);
    const reducedNodes = evaluateAnimoraFrame(project, REDUCED_MOTION_EMBLEM_TIME_SEC);
    const endNodes = evaluateAnimoraFrame(project, project.duration);

    expect(startNodes.length).toBeGreaterThan(0);
    expect(reducedNodes.some((n) => n.id === PLANET_ELEMENT_ID)).toBe(true);
    expect(endNodes.length).toBeGreaterThan(0);
  });

  it('exports valid Vue components from BorihyBrandLoader and createAsyncToolView', () => {
    expect(BorihyBrandLoader).toBeTruthy();
    expect(typeof BorihyBrandLoader).toBe('object');

    const asyncView = createAsyncToolView(async () => BorihyBrandLoader, {
      variant: 'contained',
      delay: 100,
    });
    expect(asyncView).toBeTruthy();
  });
});
