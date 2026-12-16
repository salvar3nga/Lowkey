import { z } from 'zod';
import { taskLanguage } from '../../shared/protocol';

// Shared with the client, which restores the host's last settings with it.
export const outOfPlaceOptions = z.object({
  language: taskLanguage,
  spyCount: z.number().int().min(1),
  minutes: z.number().int().min(6).max(10),
});
