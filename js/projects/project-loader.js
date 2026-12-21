import { loadJSON } from '../core/data-loader.js';

export async function loadProjectData() {
  const data = await loadJSON('projects.json');
  if (!data || !Array.isArray(data.projects)) {
    throw new Error('projects.json does not contain a valid projects array.');
  }

  const slugs = new Set();
  const duplicateSlugs = [];
  data.projects.forEach((project) => {
    if (!project.slug) return;
    if (slugs.has(project.slug)) duplicateSlugs.push(project.slug);
    slugs.add(project.slug);
  });
  if (duplicateSlugs.length) {
    console.warn('[Projects] Duplicate slugs:', duplicateSlugs);
  }

  return data;
}

export function findProject(projectData, slug) {
  if (!slug) return null;
  return projectData.projects.find((project) => project.visibility !== false && project.slug === slug) || null;
}
