import { ApiResponse } from "@/types";
import { mainApi } from "../mainApi";

export interface DataHealthSummary {
    overall_health_score: number;
    competitions: {
        total: number;
        with_standings: number;
        coverage_percent: number;
    };
    teams: {
        total: number;
        with_squads: number;
        stale_count: number;
        coverage_percent: number;
    };
    players: {
        total: number;
        complete_bio: number;
        stale_count: number;
        coverage_percent: number;
    };
    standings_total: number;
    timestamp: string;
}

export interface CompetitionHealthItem {
    id: number;
    name: string;
    slug: string;
    country: string;
    country_code?: string;
    tier: number;
    teams_count: number;
    players_count: number;
    standings_count: number;
    status: 'up_to_date' | 'needs_refresh' | 'stale' | 'missing';
    last_synced_at?: string | null;
    latest_season_id?: number | null;
}

export const dataHealthApi = mainApi.injectEndpoints({
    endpoints: (builder) => ({
        getDataHealthSummary: builder.query<ApiResponse<DataHealthSummary>, void>({
            query: () => "/data-health/summary",
            providesTags: ["Competition", "Team", "Player"],
        }),
        getCompetitionsHealth: builder.query<ApiResponse<CompetitionHealthItem[]>, void>({
            query: () => "/data-health/competitions",
            providesTags: ["Competition"],
        }),
        triggerTargetedUpdate: builder.mutation<
            ApiResponse<any>,
            { entity_type: 'competition' | 'team' | 'player'; entity_id: number; target_data?: string }
        >({
            query: (body) => ({
                url: "/data-health/trigger-update",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Competition", "Team", "Player"],
        }),
    }),
});

export const {
    useGetDataHealthSummaryQuery,
    useGetCompetitionsHealthQuery,
    useTriggerTargetedUpdateMutation,
} = dataHealthApi;

