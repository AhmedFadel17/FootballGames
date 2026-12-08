import { mainApi, API_URL } from '../mainApi';

const BASE_URL = `${API_URL}/scraper`;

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

export interface ScrapingJobItem {
  id: number;
  job_uuid: string;
  mode: string;
  target_type: string;
  target_identifier?: string;
  competition?: string;
  season_range?: string;
  fields?: string[];
  auto_format: boolean;
  auto_sync: boolean;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  stage: string;
  records_scraped: number;
  log_output?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export const scraperApi = mainApi.injectEndpoints({
  endpoints: (builder) => ({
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
    cancelScraperJob: builder.mutation<{ message: string }, string>({
      query: (uuid) => ({
        url: `${BASE_URL}/jobs/${uuid}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Admin', id: 'ScraperJobs' }],
    }),
    syncScraperDatabase: builder.mutation<{ message: string; synced: Record<string, number> }, void>({
      query: () => ({
        url: `${BASE_URL}/sync`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetScraperConfigQuery,
  useRunScraperMutation,
  useGetScraperJobsQuery,
  useGetScraperJobStatusQuery,
  useCancelScraperJobMutation,
  useSyncScraperDatabaseMutation,
} = scraperApi;
