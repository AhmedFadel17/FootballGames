import { ApiResponse } from '@/types';
import { AppVersion } from '@/types/models/appVersion';
import { mainApi } from '../mainApi';

export const appVersionApi = mainApi.injectEndpoints({
    endpoints: (builder) => ({
        getAppVersions: builder.query<ApiResponse<AppVersion[]>, void>({
            query: () => '/app-versions',
            providesTags: ['AppVersion'],
        }),
        createAppVersion: builder.mutation<ApiResponse<AppVersion>, Partial<AppVersion>>({
            query: (data) => ({
                url: '/app-versions',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['AppVersion'],
        }),
        updateAppVersion: builder.mutation<ApiResponse<AppVersion>, { id: number; data: Partial<AppVersion> }>({
            query: ({ id, data }) => ({
                url: `/app-versions/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['AppVersion'],
        }),
        deleteAppVersion: builder.mutation<ApiResponse<void>, number>({
            query: (id) => ({
                url: `/app-versions/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['AppVersion'],
        }),
    }),
});

export const {
    useGetAppVersionsQuery,
    useCreateAppVersionMutation,
    useUpdateAppVersionMutation,
    useDeleteAppVersionMutation,
} = appVersionApi;

