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

export interface ScrapingStageProgress {
  status: 'pending' | 'running' | 'completed' | 'paused' | 'failed' | 'cancelled';
  processed: number;
  errors: number;
}

export interface ScrapingJobCheckpoint {
  stage?: string;
  offset?: number;
  error_count?: number;
  stages?: Record<string, ScrapingStageProgress>;
}

export interface ScrapingJobErrorItem {
  id: number;
  scraping_job_id: number;
  entity_type: string;
  identifier?: string | null;
  payload?: Record<string, any> | null;
  error_message: string;
  status: 'pending' | 'resolved' | 'dismissed';
  attempts: number;
  created_at: string;
  updated_at: string;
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
  status: 'pending' | 'running' | 'pausing' | 'paused' | 'completed' | 'completed_with_errors' | 'failed' | 'cancelled';
  progress: number;
  stage: string;
  process_pid?: number | null;
  records_scraped: number;
  sync_summary?: ScraperSyncSummary | null;
  checkpoint?: ScrapingJobCheckpoint | null;
  error_log_path?: string | null;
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
    pauseScraperJob: builder.mutation<{ message: string; job?: ScrapingJobItem }, string>({
      query: (uuid) => ({
        url: `${BASE_URL}/jobs/${uuid}/pause`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    resumeScraperJob: builder.mutation<{ message: string; job?: ScrapingJobItem }, string>({
      query: (uuid) => ({
        url: `${BASE_URL}/jobs/${uuid}/resume`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    retryScraperJob: builder.mutation<{ message: string; job?: ScrapingJobItem }, string>({
      query: (uuid) => ({
        url: `${BASE_URL}/jobs/${uuid}/retry`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    getScraperJobErrors: builder.query<{ data: ScrapingJobErrorItem[]; total: number }, { uuid: string; status?: string }>({
      query: ({ uuid, status }) => ({
        url: `${BASE_URL}/jobs/${uuid}/errors`,
        params: status ? { status } : undefined,
      }),
    }),
    retryScraperJobErrors: builder.mutation<{ message: string; resolved: number; failed: number }, { uuid: string; error_ids?: number[] }>({
      query: ({ uuid, error_ids }) => ({
        url: `${BASE_URL}/jobs/${uuid}/errors/retry`,
        method: 'POST',
        body: error_ids ? { error_ids } : {},
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    dismissScraperJobErrors: builder.mutation<{ message: string; dismissed: number }, { uuid: string; error_ids?: number[] }>({
      query: ({ uuid, error_ids }) => ({
        url: `${BASE_URL}/jobs/${uuid}/errors/dismiss`,
        method: 'POST',
        body: error_ids ? { error_ids } : {},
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
  usePauseScraperJobMutation,
  useResumeScraperJobMutation,
  useRetryScraperJobMutation,
  useGetScraperJobErrorsQuery,
  useRetryScraperJobErrorsMutation,
  useDismissScraperJobErrorsMutation,
  useSyncScraperDatabaseMutation,
} = scraperApi;
