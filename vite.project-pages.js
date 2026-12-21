import fs from 'node:fs';
import path from 'node:path';

export function projectPagesPlugin(rootDirectory) {
  const readProjects = () => {
    const file = path.join(rootDirectory, 'data', 'projects.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return data.projects || [];
  };

  return {
    name: 'the-digital-dimension-project-pages',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const match = request.url?.match(/^\/projects\/([^/?]+)\/?.*$/);
        if (!match || match[1] === 'detail') return next();

        const slug = decodeURIComponent(match[1]);
        const project = readProjects().find((item) => item.slug === slug && item.visibility !== false);
        if (!project) return next();

        const templatePath = path.join(rootDirectory, 'projects', 'detail', 'index.html');
        const html = fs.readFileSync(templatePath, 'utf8');
        const transformed = await server.transformIndexHtml(request.url, html, request.headers.host ? `http://${request.headers.host}` : undefined);
        response.statusCode = 200;
        response.setHeader('Content-Type', 'text/html');
        response.end(transformed);
      });
    },
    generateBundle(_options, bundle) {
      const template = bundle['projects/detail/index.html'];
      if (!template) return;

      const source = typeof template.source === 'string' ? template.source : template.source.toString();
      readProjects()
        .filter((project) => project.visibility !== false)
        .forEach((project) => {
          this.emitFile({
            type: 'asset',
            fileName: `projects/${project.slug}/index.html`,
            source
          });
        });
    }
  };
}
