import React, { useState } from 'react';
import {
    useGetAppVersionsQuery,
    useCreateAppVersionMutation,
    useUpdateAppVersionMutation,
    useDeleteAppVersionMutation,
} from '@/store/apis/admin/appVersion.api';
import { AppVersion } from '@/types/models/appVersion';
import toast from 'react-hot-toast';

export const AppVersionPage: React.FC = () => {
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
                toast.success('Version policy updated successfully');
            } else {
                await createVersion(formData).unwrap();
                toast.success('Version policy created successfully');
            }
            setIsModalOpen(false);
        } catch (error: any) {
            toast.error(error?.data?.message || 'Failed to save version policy');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this version policy?')) return;
        try {
            await deleteVersion(id).unwrap();
            toast.success('Version policy deleted');
        } catch (error: any) {
            toast.error('Failed to delete version policy');
        }
    };

    const toggleForceUpdate = async (item: AppVersion) => {
        try {
            await updateVersion({
                id: item.id,
                data: { force_update: !item.force_update },
            }).unwrap();
            toast.success(`Force update ${!item.force_update ? 'enabled' : 'disabled'}`);
        } catch {
            toast.error('Failed to toggle force update');
        }
    };

    const versions = response?.data || [];

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        App Versions & Update Policies
                    </h1>
                    <p className="text-sm text-gray-500">
                        Manage minimum and latest versions for Android, iOS, and Web. Control force updates.
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow transition"
                >
                    + Add Version Policy
                </button>
            </div>

            {isLoading ? (
                <div className="p-8 text-center text-gray-500">Loading version policies...</div>
            ) : versions.length === 0 ? (
                <div className="p-8 bg-white dark:bg-gray-800 rounded-xl shadow text-center text-gray-500">
                    No app version policies defined yet. Click the button above to add one.
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    Platform
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    Min Version
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    Latest Version
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    Force Update
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {versions.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white capitalize">
                                        <span className="px-2 py-1 rounded bg-blue-100 text-blue-800 text-xs uppercase font-bold mr-2">
                                            {item.platform}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                                        {item.min_version}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300 font-semibold">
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
                                            {item.force_update ? 'Mandatory (Forced)' : 'Optional'}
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
                                            {item.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                        <button
                                            onClick={() => openEditModal(item)}
                                            className="text-indigo-600 hover:text-indigo-900"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            Delete
                                        </button>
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
                            {editingItem ? 'Edit Version Policy' : 'Create Version Policy'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Platform</label>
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
                                    <option value="android">Android</option>
                                    <option value="ios">iOS</option>
                                    <option value="web">Web</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Min Version</label>
                                    <input
                                        type="text"
                                        value={formData.min_version}
                                        onChange={(e) =>
                                            setFormData({ ...formData, min_version: e.target.value })
                                        }
                                        placeholder="1.0.0"
                                        required
                                        className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Latest Version</label>
                                    <input
                                        type="text"
                                        value={formData.latest_version}
                                        onChange={(e) =>
                                            setFormData({ ...formData, latest_version: e.target.value })
                                        }
                                        placeholder="1.1.0"
                                        required
                                        className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Update Store URL</label>
                                <input
                                    type="url"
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
                                <label className="block text-sm font-medium mb-1">Release Notes</label>
                                <textarea
                                    value={formData.release_notes}
                                    onChange={(e) =>
                                        setFormData({ ...formData, release_notes: e.target.value })
                                    }
                                    rows={3}
                                    placeholder="Bug fixes, performance improvements..."
                                    className="w-full border rounded-lg p-2 dark:bg-gray-700 dark:border-gray-600"
                                />
                            </div>

                            <div className="flex items-center space-x-6">
                                <label className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        checked={formData.force_update}
                                        onChange={(e) =>
                                            setFormData({ ...formData, force_update: e.target.checked })
                                        }
                                        className="rounded text-emerald-600"
                                    />
                                    <span className="text-sm font-medium">Force Update (Blocking)</span>
                                </label>
                                <label className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) =>
                                            setFormData({ ...formData, is_active: e.target.checked })
                                        }
                                        className="rounded text-emerald-600"
                                    />
                                    <span className="text-sm font-medium">Active Policy</span>
                                </label>
                            </div>

                            <div className="flex justify-end space-x-3 pt-4 border-t dark:border-gray-700">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
                                >
                                    Save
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

