export function reportError(error, context = 'Application') {
  if (import.meta.env?.DEV) {
    console.error(`[${context}]`, error);
  } else {
    console.error(`[${context}]`, error.message || 'An unexpected error occurred');
  }
}

export function handleMissingElement(selector, context = 'DOM') {
  const message = `Missing required element: ${selector}`;
  reportError(new Error(message), context);
  return null;
}

export function renderErrorState(container, message = 'We could not load this content. Please try again.') {
  if (!container) return;
  container.className = 'error-state';
  container.replaceChildren();

  const text = document.createElement('p');
  text.textContent = message;
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Retry';
  retry.addEventListener('click', () => location.reload());

  container.append(text, retry);
}

export function installGlobalErrorHandling() {
  window.addEventListener('error', (event) => reportError(event.error || event.message, 'Runtime'));
  window.addEventListener('unhandledrejection', (event) => reportError(event.reason, 'Promise'));
}
