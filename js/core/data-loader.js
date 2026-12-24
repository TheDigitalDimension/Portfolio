import { getApplicationBasePath } from './helpers.js';

const dataCache = new Map();

function resolveDataUrl(fileName) {
  if (!/^([a-z0-9-]+\.json)$/i.test(fileName)) {
    throw new TypeError(`Invalid JSON file name: ${fileName}`);
  }
  return new URL(`${getApplicationBasePath()}data/${fileName}`, location.origin).href;
}

export async function loadJSON(fileName, options = {}) {
  const { force = false } = options;
  if (!force && dataCache.has(fileName)) return dataCache.get(fileName);

  const url = resolveDataUrl(fileName);
  const request = fetch(url, { headers: { Accept: 'application/json' } }).then(async (response) => {
    if (!response.ok) throw new Error(`Failed to load ${fileName}: ${response.status} ${response.statusText}`);

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json') && !contentType.includes('text/json')) {
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        throw new SyntaxError(`Invalid JSON in ${fileName}`);
      }
    }

    return response.json();
  });
  dataCache.set(fileName, request);

  try {
    const data = await request;
    dataCache.set(fileName, data);
    return data;
  } catch (error) {
    dataCache.delete(fileName);
    const wrappedError = new Error(`Unable to load JSON file "${fileName}". ${error.message}`);
    wrappedError.cause = error;
    throw wrappedError;
  }
}

export async function loadMultipleJSON(fileNames, options = {}) {
  const entries = await Promise.allSettled(fileNames.map((fileName) => loadJSON(fileName, options)));
  return Object.fromEntries(entries.map((entry, index) => {
    const fileName = fileNames[index];
    return [fileName, entry.status === 'fulfilled' ? entry.value : null];
  }));
}

export function clearDataCache(fileName) {
  if (fileName) dataCache.delete(fileName);
  else dataCache.clear();
}
