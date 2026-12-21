import fs from 'node:fs';
import path from 'node:path';

export function productionSeoPlugin(rootDirectory) {
  const readJson = (fileName) => {
    const filePath = path.join(rootDirectory, 'data', fileName);
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  };

  return {
    name: 'the-digital-dimension-production-seo',
    generateBundle() {
      const site = readJson('site.json');
      const projects = readJson('projects.json').projects || [];
      const domain = String(site.websiteUrl || '').replace(/\/$/, '');

      const routes = [
        '/', '/about/', '/services/', '/projects/', '/creative-websites/', '/pricing/', '/contact/'
      ];
      projects.filter((project) => project.visibility !== false).forEach((project) => {
        routes.push(`/projects/${project.slug}/`);
      });

      if (domain) {
        const urls = routes.map((route) => `  <url><loc>${domain}${route}</loc></url>`).join('\n');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
        });
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\n\nSitemap: ${domain}/sitemap.xml\n`
        });
      } else {
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: 'User-agent: *\nAllow: /\n\n# Configure data/site.json websiteUrl before publishing.\n'
        });
      }
    }
  };
}
