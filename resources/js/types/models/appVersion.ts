import { BaseEntity } from "../api";

export interface AppVersion extends BaseEntity {
    platform: 'android' | 'ios' | 'web';
    min_version: string;
    latest_version: string;
    force_update: boolean;
    update_url: string;
    release_notes?: string | null;
    is_active: boolean;
}

export interface AppVersionCheckResult {
    platform: string;
    client_version: string;
    latest_version: string;
    min_version: string;
    update_available: boolean;
    update_required: boolean;
    force_update: boolean;
    update_url: string;
    release_notes?: string | null;
}

