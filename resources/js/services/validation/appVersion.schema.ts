import { z } from 'zod';

export const AppVersionSchema = z.object({
    id: z.number(),
    platform: z.enum(['android', 'ios', 'web']),
    min_version: z.string().min(1),
    latest_version: z.string().min(1),
    force_update: z.boolean(),
    update_url: z.string().url(),
    release_notes: z.string().nullable().optional(),
    is_active: z.boolean(),
});

export const AppVersionCheckResultSchema = z.object({
    platform: z.string(),
    client_version: z.string(),
    latest_version: z.string(),
    min_version: z.string(),
    update_available: z.boolean(),
    update_required: z.boolean(),
    force_update: z.boolean(),
    update_url: z.string(),
    release_notes: z.string().nullable().optional(),
});

export type ValidatedAppVersion = z.infer<typeof AppVersionSchema>;
export type ValidatedAppVersionCheckResult = z.infer<typeof AppVersionCheckResultSchema>;

