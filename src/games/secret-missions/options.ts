import { z } from 'zod';
import { taskLanguage } from '../../shared/protocol';

// Shared with the client, which restores the host's last settings with it.
export const secretMissionsOptions = z.object({ language: taskLanguage });
