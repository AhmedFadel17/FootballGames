import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    useGetAppVersionsQuery,
    useCreateAppVersionMutation,
    useUpdateAppVersionMutation,
    useDeleteAppVersionMutation,
} from '@/store/apis/admin/appVersion.api';
import { AppVersion } from '@/types/models/appVersion';
import toast from 'react-hot-toast';

export const AppVersionPage: React.FC = () => {
    const { t } = useTranslation();
    const { data: response, isLoading } = useGetAppVersionsQuery();
    const [createVersion] = useCreateAppVersionMutation();
    const [updateVersion] = useUpdateAppVersionMutation();
    const [deleteVersion] = useDeleteAppVersionMutation();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<AppVersion | null>(null);

    const [formData, setFormData] = useState<{
        platform: 'android' | 'ios' | 'web';
        min_version: string;
        latest_version: string;
        force_update: boolean;
        update_url: string;
        release_notes: string;
        is_active: boolean;
    }>({
        platform: 'android',
        min_version: '1.0.0',
        latest_version: '1.0.0',
        force_update: false,
        update_url: 'https://play.google.com',
        release_notes: '',
        is_active: true,
    });

    const openCreateModal = () => {
        setEditingItem(null);
        setFormData({
            platform: 'android',
            min_version: '1.0.0',
            latest_version: '1.0.0',
            force_update: false,
            update_url: 'https://play.google.com',
            release_notes: '',
            is_active: true,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (item: AppVersion) => {
        setEditingItem(item);
        setFormData({
            platform: item.platform,
            min_version: item.min_version,
            latest_version: item.latest_version,
            force_update: item.force_update,
            update_url: item.update_url,
            release_notes: item.release_notes || '',
            is_active: item.is_active,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await updateVersion({ id: editingItem.id, data: formData }).unwrap();
                toast.success(t('admin.appVersions.toasts.updated'));
            } else {
                await createVersion(formData).unwrap();
                toast.success(t('admin.appVersions.toasts.created'));
            }
            setIsModalOpen(false);
        } catch (error: any) {
            toast.error(error?.data?.message || t('admin.appVersions.toasts.saveFailed'));
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(t('admin.appVersions.confirmDelete'))) return;
        try {
            await deleteVersion(id).unwrap();
            toast.success(t('admin.appVersions.toasts.deleted'));
        } catch {
            toast.error(t('admin.appVersions.toasts.deleteFailed'));
        }
    };

    const toggleForceUpdate = async (item: AppVersion) => {
        try {
            const nextForced = !item.force_update;
            await updateVersion({
                id: item.id,
                data: { force_update: nextForced },
            }).unwrap();
            toast.success(
                nextForced
                    ? t('admin.appVersions.toasts.forceEnabled')
                    : t('admin.appVersions.toasts.forceDisabled')
            );
        } catch {
            toast.error(t('admin.appVersions.toasts.forceToggleFailed'));
        }
    };

    const versions = response?.data || [];

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        {t('admin.appVersions.title')}
                    </h1>
                    <p className="text-sm text-gray-500">
                        {t('admin.appVersions.subtitle')}
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow transition shrink-0"
                >
                    {t('admin.appVersions.addBtn')}
                </button>
            </div>

            {isLoading ? (
                <div className="p-8 text-center text-gray-500">{t('admin.appVersions.loading')}</div>
            ) : versions.length === 0 ? (
                <div className="p-8 bg-white dark:bg-gray-800 rounded-xl shadow text-center text-gray-500">
                    {t('admin.appVersions.empty')}
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    {t('admin.appVersions.columns.platform')}
                                </th>
                                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    {t('admin.appVersions.columns.minVersion')}
                                </th>
                                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    {t('admin.appVersions.columns.latestVersion')}
                                </th>
                                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    {t('admin.appVersions.columns.forceUpdate')}
                                </th>
                                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    {t('admin.appVersions.columns.status')}
                                </th>
                                <th className="px-6 py-3 text-end text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    {t('admin.appVersions.columns.actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {versions.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white capitalize">
                                        <span className="px-2 py-1 rounded bg-blue-100 text-blue-800 text-xs uppercase font-bold me-2">
                                            {t(`admin.appVersions.platforms.${item.platform}`, { defaultValue: item.platform })}
                                        </span>
                                    </td>
                                    <td dir="ltr" className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300 font-mono">
                                        {item.min_version}
                                    </td>
                                    <td dir="ltr" className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300 font-semibold font-mono">
                                        {item.latest_version}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button
                                            onClick={() => toggleForceUpdate(item)}
                                            className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                                                item.force_update
                                                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                        >
                                            {item.force_update
                                                ? t('admin.appVersions.badges.mandatory')
                                                : t('admin.appVersions.badges.optional')}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span
                                            className={`px-2 py-1 rounded text-xs font-bold ${
                                                item.is_active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            {item.is_active ? t('common.active') : t('common.inactive')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-end text-sm font-medium">
                                        <div className="inline-flex items-center justify-end gap-3">
                                            <button
                                                onClick={() => openEditModal(item)}
                                                className="text-indigo-600 hover:text-indigo-900"
                                            >
                                                {t('common.edit')}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                {t('common.delete')}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-lg w-full p-6">
                        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
                            {editingItem
                                ? t('admin.appVersions.modal.editTitle')
                                : t('admin.appVersions.modal.createTitle')}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {t('admin.appVersions.modal.platform')}
                                </label>
                                <select
                                    value={formData.platform}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            platform: e.target.value as any,
                                        })
                                    }
                                    className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600"
                                >
                                    <option value="android">{t('admin.appVersions.platforms.android')}</option>
                                    <option value="ios">{t('admin.appVersions.platforms.ios')}</option>
                                    <option value="web">{t('admin.appVersions.platforms.web')}</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        {t('admin.appVersions.modal.minVersion')}
                                    </label>
                                    <input
                                        type="text"
                                        dir="ltr"
                                        value={formData.min_version}
                                        onChange={(e) =>
                                            setFormData({ ...formData, min_version: e.target.value })
                                        }
                                        placeholder="1.0.0"
                                        required
                                        className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600 font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        {t('admin.appVersions.modal.latestVersion')}
                                    </label>
                                    <input
                                        type="text"
                                        dir="ltr"
                                        value={formData.latest_version}
                                        onChange={(e) =>
                                            setFormData({ ...formData, latest_version: e.target.value })
                                        }
                                        placeholder="1.1.0"
                                        required
                                        className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600 font-mono"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {t('admin.appVersions.modal.updateStoreUrl')}
                                </label>
                                <input
                                    type="url"
                                    dir="ltr"
                                    value={formData.update_url}
                                    onChange={(e) =>
                                        setFormData({ ...formData, update_url: e.target.value })
                                    }
                                    placeholder="https://play.google.com/store/apps/details?id=com..."
                                    required
                                    className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {t('admin.appVersions.modal.releaseNotes')}
                                </label>
                                <textarea
                                    value={formData.release_notes}
                                    onChange={(e) =>
                                        setFormData({ ...formData, release_notes: e.target.value })
                                    }
                                    rows={3}
                                    placeholder={t('admin.appVersions.modal.releaseNotesPlaceholder')}
                                    className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600"
                                />
                            </div>

                            <div className="flex items-center gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.force_update}
                                        onChange={(e) =>
                                            setFormData({ ...formData, force_update: e.target.checked })
                                        }
                                        className="rounded text-emerald-600"
                                    />
                                    <span className="text-sm font-medium">
                                        {t('admin.appVersions.modal.forceUpdateBlocking')}
                                    </span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) =>
                                            setFormData({ ...formData, is_active: e.target.checked })
                                        }
                                        className="rounded text-emerald-600"
                                    />
                                    <span className="text-sm font-medium">
                                        {t('admin.appVersions.modal.activePolicy')}
                                    </span>
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
                                >
                                    {t('common.save')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppVersionPage;
