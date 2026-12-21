import { query } from '../core/dom.js';
import { loadProjectData, findProject } from '../projects/project-loader.js';
import { getProjectSlug } from '../projects/project-router.js';
import { applyProjectSeo } from '../projects/project-seo.js';
import { renderProjectDetail, renderProjectNotFound } from '../projects/project-renderer.js';

export async function initializeProjectDetail(appContext) {
  const main = query('#main-content[data-page="project-detail"]');
  if (!main) return;

  try {
    const projectData = await loadProjectData();
    const slug = getProjectSlug(location.pathname, location.search);
    const project = findProject(projectData, slug);

    if (!project) {
      renderProjectNotFound(main);
      document.title = 'Project Not Found | The Digital Dimension';
      return;
    }

    renderProjectDetail(main, projectData, project);
    applyProjectSeo(project);
  } catch (error) {
    renderProjectNotFound(main);
    document.title = 'Project Not Found | The Digital Dimension';
    console.error(error);
  }
}
