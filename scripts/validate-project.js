import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.cwd());
let failed = false;

function check(condition, message) {
  console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`);
  if (!condition) failed = true;
}

const htmlRoutes = [
  'index.html', 'about/index.html', 'services/index.html', 'projects/index.html',
  'projects/detail/index.html', 'creative-websites/index.html', 'pricing/index.html', 'contact/index.html'
];
htmlRoutes.forEach((route) => check(fs.existsSync(path.join(root, route)), `HTML route: ${route}`));

const dataDirectory = path.join(root, 'data');
const jsonFiles = fs.existsSync(dataDirectory) ? fs.readdirSync(dataDirectory).filter((file) => file.endsWith('.json')) : [];
check(jsonFiles.length > 0, 'JSON directory contains content');

const parsed = new Map();
jsonFiles.forEach((file) => {
  try {
    parsed.set(file, JSON.parse(fs.readFileSync(path.join(dataDirectory, file), 'utf8')));
  } catch (error) {
    check(false, `Valid JSON: ${file} (${error.message})`);
  }
});
check(parsed.size === jsonFiles.length, 'All JSON files parsed');

const projects = parsed.get('projects.json')?.projects || [];
const slugs = projects.map((project) => project.slug).filter(Boolean);
check(projects.length === 6, 'Six initial projects are configured');
check(new Set(slugs).size === slugs.length, 'Project slugs are unique');
projects.filter((project) => project.visibility !== false).forEach((project) => {
  check(Boolean(project.name && project.category && project.description), `Project data: ${project.slug}`);
});

const site = parsed.get('site.json');
check(Boolean(site?.websiteUrl), 'Production website URL is configured');
check(Boolean(site?.logoPaths?.primary), 'Primary approved logo is configured');
check(Boolean(parsed.get('contact.json')?.whatsapp?.number), 'Agency WhatsApp number is configured');

if (failed) {
  console.log('\nLaunch validation found missing configuration or source issues.');
  process.exitCode = 1;
} else {
  console.log('\nLaunch validation passed source checks. Browser and live hosting checks remain separate.');
}
