export function getRelatedProjects(projectData, currentProject, limit = 3) {
  if (!currentProject) return [];
  const visible = (projectData.projects || []).filter((project) => project.visibility !== false && project.slug !== currentProject.slug);

  const relatedMode = currentProject.relatedProjects?.mode;
  if (relatedMode === 'manual' && currentProject.relatedProjects?.ids?.length) {
    const ids = new Set(currentProject.relatedProjects.ids);
    return visible.filter((project) => ids.has(project.id)).slice(0, currentProject.relatedProjects.limit || limit);
  }

  const tags = new Set(currentProject.tags || []);
  return visible
    .map((project) => {
      let score = 0;
      if (project.category === currentProject.category) score += 4;
      if (project.projectType === currentProject.projectType) score += 2;
      (project.tags || []).forEach((tag) => { if (tags.has(tag)) score += 1; });
      return { project, score };
    })
    .sort((a, b) => b.score - a.score || (a.project.order || 0) - (b.project.order || 0))
    .slice(0, currentProject.relatedProjects?.limit || limit)
    .map((item) => item.project);
}
