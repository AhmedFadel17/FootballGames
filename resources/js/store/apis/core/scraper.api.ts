import { mainApi, API_URL } from '../mainApi';

const BASE_URL = `${API_URL}/scraper`;

export interface ScraperHealthCheckItem {
  ok: boolean;
  message: string;
  path?: string;
  binary?: string;
  version?: string | null;
  competitions_count?: number;
  modules?: string[];
  writable?: boolean;
  connection?: string;
}

export interface ScraperHealthResponse {
  ready: boolean;
  checks: {
    project_path: ScraperHealthCheckItem;
    registry: ScraperHealthCheckItem;
    python: ScraperHealthCheckItem;
    imports: ScraperHealthCheckItem;
    formatted_dir: ScraperHealthCheckItem;
    queue: ScraperHealthCheckItem;
  };
  checked_at: string;
}

export interface ScraperSyncSummary {
  competitions?: number;
  teams?: number;
  players?: number;
  managers?: number;
  standings?: number;
  player_season_stats?: number;
  player_career_summaries?: number;
  transfers?: number;
  player_team_periods?: number;
  manager_team_periods?: number;
  honours?: number;
  skipped?: Record<string, number>;
  sources?: Record<string, string | null>;
}

export interface ScraperConfig {
  competitions: Record<string, {
    id: number;
    name: string;
    country: string;
    country_code: string;
    slug: string;
    type: string;
    tier: number;
    season_format: string;
  }>;
  default_seasons: number[];
  modes?: { value: 'specific' | 'bulk' | 'format'; label: string }[];
  target_types: { value: string; label: string }[];
  player_fields: { id: string; label: string }[];
  squad_fields: { id: string; label: string }[];
}

export interface RunScraperRequest {
  mode: 'bulk' | 'specific' | 'format';
  target_type: string;
  slug?: string;
  competition?: string;
  start_year?: number;
  end_year?: number;
  fields?: string[];
  auto_format?: boolean;
  auto_sync?: boolean;
}

export interface SyncScraperRequest {
  target_type?: string;
  slug?: string;
}

export interface ScrapingJobItem {
  id: number;
  job_uuid: string;
  mode: string;
  target_type: string;
  target_identifier?: string | null;
  competition?: string | null;
  season_range?: string | null;
  fields?: string[] | null;
  auto_format: boolean;
  auto_sync: boolean;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  stage: string;
  process_pid?: number | null;
  records_scraped: number;
  sync_summary?: ScraperSyncSummary | null;
  log_output?: string | null;
  error_message?: string | null;
  created_at: string;
  updated_at: string;
}

export const scraperApi = mainApi.injectEndpoints({
  endpoints: (builder) => ({
    getScraperHealth: builder.query<ScraperHealthResponse, void>({
      query: () => `${BASE_URL}/health`,
    }),
    getScraperConfig: builder.query<ScraperConfig, void>({
      query: () => `${BASE_URL}/config`,
    }),
    runScraper: builder.mutation<{ message: string; job: ScrapingJobItem }, RunScraperRequest>({
      query: (body) => ({
        url: `${BASE_URL}/run`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    getScraperJobs: builder.query<{ data: ScrapingJobItem[] }, { page?: number }>({
      query: (params) => ({
        url: `${BASE_URL}/jobs`,
        params,
      }),
      providesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    getScraperJobStatus: builder.query<ScrapingJobItem, string>({
      query: (uuid) => `${BASE_URL}/jobs/${uuid}`,
    }),
    cancelScraperJob: builder.mutation<{ message: string; job?: ScrapingJobItem }, string>({
      query: (uuid) => ({
        url: `${BASE_URL}/jobs/${uuid}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    syncScraperDatabase: builder.mutation<{ message: string; job: ScrapingJobItem }, SyncScraperRequest | void>({
      query: (body) => ({
        url: `${BASE_URL}/sync`,
        method: 'POST',
        body: body || {},
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
  }),
});

export const {
  useGetScraperHealthQuery,
  useGetScraperConfigQuery,
  useRunScraperMutation,
  useGetScraperJobsQuery,
  useGetScraperJobStatusQuery,
  useCancelScraperJobMutation,
  useSyncScraperDatabaseMutation,
} = scraperApi;
