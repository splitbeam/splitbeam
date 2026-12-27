import { z } from 'zod';
import { requiredText } from './fields';
import { ENVIRONMENT_NAME_MAX } from './limits';

// Same limits as the API's environmentNameSchema (1–50)
export const createEnvironmentSchema = z.object({
  name: requiredText(1, ENVIRONMENT_NAME_MAX),
});