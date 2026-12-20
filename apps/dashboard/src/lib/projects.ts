import { api, ApiError } from './api';
import type { Project } from './types';
import { cache } from 'react';

/** The project, or null if it doesn't exist or the user isn't a member (the API answers 404 for both). */
export const getProject = cache(async (id: string): Promise<Project | null> => {
      try {
    const { project } = await api<{ project: Project }>(`/projects/${id}`);
    return project;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});