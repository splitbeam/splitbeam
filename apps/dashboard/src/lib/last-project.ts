// The project you opened last, so /projects can send you back to it.
// Set by middleware.ts on every /projects/:id page; read by app/projects/page.tsx.
export const LAST_PROJECT_COOKIE = 'sb_last_project';
export const LAST_PROJECT_MAX_AGE = 60 * 60 * 24 * 365; // one year, in seconds
