import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Pagination from '../Pagination';
import { ErrorScreen, LoadingScreen } from '@/components/ui/Feedback/StatusScreens';

export interface TableColumn<T> {
    key: string;
    header: React.ReactNode;
    label?: string;
    render?: (item: T, index: number) => React.ReactNode;
    align?: 'left' | 'center' | 'right';
    className?: string;
    sortable?: boolean;
    editable?: boolean;
    editRender?: (item: T, onChange: (val: Partial<T>) => void, index: number) => React.ReactNode;
    defaultHidden?: boolean;
    locked?: boolean;
}

export interface TableAction<T> {
    label: string;
    icon?: string;
    onClick?: (item: T) => void;
    className?: string;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'accent';
    disabled?: (item: T) => boolean;
    show?: (item: T) => boolean;
    isEditAction?: boolean;
}

interface SearchConfig {
    placeholder?: string;
    value: string;
    onChange: (value: string) => void;
}

interface FilterFieldOption {
    value: any;
    label: string;
}

export interface FilterGroupConfig {
    id: string;
    label: string;
    type: 'select' | 'date' | 'radio';
    options?: FilterFieldOption[];
    searchable?: boolean;
    isLoading?: boolean;
    onSearch?: (term: string) => void;
}

interface FilterConfig {
    fields: FilterGroupConfig[];
    values: Record<string, any>;
    onChange: (nextValues: Record<string, any>) => void;
}

interface SortOption {
    label: string;
    orderBy: string;
    sortOrder?: 'asc' | 'desc';
}

interface SortConfig {
    options: SortOption[];
    currentOrderBy?: string;
    currentSortOrder?: 'asc' | 'desc';
    onChange: (orderBy: string | undefined, sortOrder: 'asc' | 'desc' | undefined) => void;
}

interface PaginationMetadata {
    pageNumber: number;
    totalPages: number;
    pageSize: number;
    totalCount: number;
}

interface GenericTableProps<T> {
    tableId?: string;
    items: T[];
    columns: TableColumn<T>[];
    actions?: TableAction<T>[];
    actionsHeader?: React.ReactNode;
    actionsAlign?: 'left' | 'center' | 'right';
    searchOption?: SearchConfig;
    filterOptions?: FilterConfig;
    sortOption?: SortConfig;
    paginationData?: PaginationMetadata;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
    pageSizeValues?: number[];
    isLoading?: boolean;
    error?: any;
    loadingMessage?: string;
    errorTitle?: string;
    errorMessage?: string;
    emptyStateMessage?: string;
    className?: string;
    tableClassName?: string;
    responsiveStyle?: 'scroll' | 'stacked';
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    onSort?: (orderBy: string | undefined, sortOrder: 'asc' | 'desc' | undefined) => void;
    defaultSortBy?: string;
    defaultSortOrder?: 'asc' | 'desc';
    onSaveRow?: (updatedItem: T, index: number) => Promise<void> | void;
}

const STORAGE_PREFIX = 'fg_admin_table_cols_v1:';

function getDefaultVisibleMap<T>(columns: TableColumn<T>[]): Record<string, boolean> {
    const map: Record<string, boolean> = {};
    columns.forEach((col) => {
        map[col.key] = col.locked ? true : !col.defaultHidden;
    });
    return map;
}

function loadCachedVisibleMap<T>(tableId: string | undefined, columns: TableColumn<T>[]): Record<string, boolean> {
    const defaults = getDefaultVisibleMap(columns);
    if (!tableId || typeof window === 'undefined') return defaults;

    try {
        const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${tableId}`);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return defaults;

        const merged: Record<string, boolean> = { ...defaults };
        columns.forEach((col) => {
            if (col.locked) {
                merged[col.key] = true;
            } else if (typeof parsed[col.key] === 'boolean') {
                merged[col.key] = parsed[col.key];
            }
        });
        return merged;
    } catch {
        return defaults;
    }
}

export function GenericTable<T>({
    tableId,
    items,
    columns,
    actions,
    actionsHeader,
    actionsAlign = "right",
    searchOption,
    filterOptions,
    sortOption,
    paginationData,
    onPageChange,
    onPageSizeChange,
    pageSizeValues = [8, 12, 16, 20, 50],
    isLoading = false,
    error = null,
    loadingMessage,
    errorTitle,
    errorMessage,
    emptyStateMessage,
    className = "",
    tableClassName = "",
    responsiveStyle = "scroll",
    sortBy,
    sortOrder,
    onSort,
    defaultSortBy,
    defaultSortOrder,
    onSaveRow
}: GenericTableProps<T>) {
    const { t } = useTranslation();
    actionsHeader = actionsHeader ?? t("admin.table.actions");
    loadingMessage = loadingMessage ?? t("common.loading");
    errorTitle = errorTitle ?? t("common.error");
    errorMessage = errorMessage ?? t("errors.unexpected");
    emptyStateMessage = emptyStateMessage ?? t("admin.table.noRecords");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isColumnsOpen, setIsColumnsOpen] = useState(false);
    const [tempFilterValues, setTempFilterValues] = useState<Record<string, any>>(filterOptions?.values ?? {});
    const [filterSearchTerms, setFilterSearchTerms] = useState<Record<string, string>>({});

    const [visibleColMap, setVisibleColMap] = useState<Record<string, boolean>>(() =>
        loadCachedVisibleMap(tableId, columns)
    );

    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editValues, setEditValues] = useState<T | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const filterDropdownRef = useRef<HTMLDivElement>(null);
    const sortDropdownRef = useRef<HTMLDivElement>(null);
    const columnsDropdownRef = useRef<HTMLDivElement>(null);

    const columnKeysSignature = useMemo(() => columns.map((c) => c.key).join('|'), [columns]);

    useEffect(() => {
        setVisibleColMap(loadCachedVisibleMap(tableId, columns));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tableId, columnKeysSignature]);

    useEffect(() => {
        if (filterOptions?.values) {
            setTempFilterValues(filterOptions.values);
        }
    }, [filterOptions?.values]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target as Node)) {
                setIsFilterOpen(false);
            }
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
                setIsSortOpen(false);
            }
            if (columnsDropdownRef.current && !columnsDropdownRef.current.contains(event.target as Node)) {
                setIsColumnsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const persistVisibleCols = (nextMap: Record<string, boolean>) => {
        setVisibleColMap(nextMap);
        if (tableId && typeof window !== 'undefined') {
            try {
                window.localStorage.setItem(`${STORAGE_PREFIX}${tableId}`, JSON.stringify(nextMap));
            } catch {
                // ignore quota errors
            }
        }
    };

    const handleToggleColumn = (col: TableColumn<T>) => {
        if (col.locked) return;
        const nextMap = {
            ...visibleColMap,
            [col.key]: !visibleColMap[col.key],
        };
        persistVisibleCols(nextMap);
    };

    const handleResetColumns = () => {
        const defaults = getDefaultVisibleMap(columns);
        persistVisibleCols(defaults);
    };

    const visibleColumns = useMemo(
        () => columns.filter((col) => col.locked || visibleColMap[col.key] !== false),
        [columns, visibleColMap]
    );

    const isColumnsCustomized = useMemo(() => {
        const defaults = getDefaultVisibleMap(columns);
        return columns.some((col) => !col.locked && visibleColMap[col.key] !== defaults[col.key]);
    }, [columns, visibleColMap]);

    const [internalSortBy, setInternalSortBy] = useState<string | undefined>(defaultSortBy);
    const [internalSortOrder, setInternalSortOrder] = useState<'asc' | 'desc' | undefined>(defaultSortOrder);

    const currentSortBy = sortOption
        ? sortOption.currentOrderBy
        : (sortBy !== undefined ? sortBy : internalSortBy);

    const currentSortOrder = sortOption
        ? sortOption.currentSortOrder
        : (sortOrder !== undefined ? sortOrder : internalSortOrder);

    const isControlledSort = typeof onSort === 'function' || sortOption !== undefined || sortBy !== undefined;

    const handleSort = (key: string) => {
        let nextOrder: 'asc' | 'desc' | undefined = 'asc';
        let nextOrderBy: string | undefined = key;

        if (currentSortBy === key) {
            if (currentSortOrder === 'asc') {
                nextOrder = 'desc';
                nextOrderBy = key;
            } else if (currentSortOrder === 'desc') {
                nextOrder = undefined;
                nextOrderBy = undefined;
            } else {
                nextOrder = 'asc';
                nextOrderBy = key;
            }
        }

        if (sortOption) {
            sortOption.onChange(nextOrderBy, nextOrder);
        } else if (onSort) {
            onSort(nextOrderBy, nextOrder);
        } else {
            setInternalSortBy(nextOrderBy);
            setInternalSortOrder(nextOrder);
        }
    };

    const handleStartEdit = (item: T, index: number) => {
        setEditingIndex(index);
        setEditValues({ ...item });
    };

    const handleSave = async (index: number) => {
        if (!editValues) return;
        setIsSaving(true);
        try {
            if (onSaveRow) {
                await onSaveRow(editValues, index);
            }
            setEditingIndex(null);
            setEditValues(null);
        } catch (err) {
            console.error("Failed to save row changes:", err);
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setEditingIndex(null);
        setEditValues(null);
    };

    const sortedItems = useMemo(() => {
        if (isControlledSort || !currentSortBy || !currentSortOrder) {
            return items;
        }

        const getNestedValue = (obj: any, path: string) => {
            return path.split('.').reduce((acc, part) => acc && acc[part], obj);
        };

        return [...items].sort((a, b) => {
            const aVal = getNestedValue(a, currentSortBy);
            const bVal = getNestedValue(b, currentSortBy);

            if (aVal === undefined || aVal === null) return 1;
            if (bVal === undefined || bVal === null) return -1;

            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return currentSortOrder === 'asc'
                    ? aVal.localeCompare(bVal)
                    : bVal.localeCompare(aVal);
            }

            if (aVal < bVal) return currentSortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return currentSortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [items, currentSortBy, currentSortOrder, isControlledSort]);

    if (error) {
        return <ErrorScreen title={errorTitle} message={errorMessage} />;
    }

    if (isLoading) {
        return <LoadingScreen message={loadingMessage} />;
    }

    const handleFieldChange = (fieldId: string, value: any) => {
        setTempFilterValues(prev => {
            const updated = { ...prev };
            if (value === 'all' || value === '' || value === undefined || value === null) {
                delete updated[fieldId];
            } else {
                updated[fieldId] = value;
            }
            return updated;
        });
    };

    const handleApplyFilters = () => {
        if (filterOptions) {
            filterOptions.onChange(tempFilterValues);
        }
        setIsFilterOpen(false);
    };

    const handleResetFilters = () => {
        setTempFilterValues({});
        if (filterOptions) {
            filterOptions.onChange({});
        }
        setIsFilterOpen(false);
    };

    const handleRemoveFilterChip = (fieldId: string) => {
        if (!filterOptions) return;
        const next = { ...filterOptions.values };
        delete next[fieldId];
        setTempFilterValues(next);
        filterOptions.onChange(next);
    };

    const handleSelectSort = (opt: SortOption) => {
        if (sortOption) {
            sortOption.onChange(opt.orderBy, opt.sortOrder);
        }
        setIsSortOpen(false);
    };

    const activeFilterEntries = filterOptions
        ? Object.entries(filterOptions.values).filter(
              ([, val]) => val !== undefined && val !== null && val !== '' && val !== 'all'
          )
        : [];
    const activeFiltersCount = activeFilterEntries.length;

    const currentSortObj = sortOption?.options.find(
        opt => opt.orderBy === sortOption.currentOrderBy && opt.sortOrder === sortOption.currentSortOrder
    );

    const getFilterDisplayLabel = (fieldId: string, value: any) => {
        const field = filterOptions?.fields.find((f) => f.id === fieldId);
        if (!field) return { fieldLabel: fieldId, valueLabel: String(value) };
        const matchedOpt = field.options?.find((o) => String(o.value) === String(value));
        const rawFieldLabel = t(field.label, { defaultValue: field.label });
        const rawValLabel = matchedOpt ? t(matchedOpt.label, { defaultValue: matchedOpt.label }) : String(value);
        return {
            fieldLabel: rawFieldLabel,
            valueLabel: rawValLabel,
        };
    };

    const getAlignmentClass = (align?: 'left' | 'center' | 'right') => {
        if (align === 'center') return 'text-center';
        if (align === 'right') return 'text-end';
        return 'text-start';
    };

    const getAlignmentJustify = (align?: 'left' | 'center' | 'right') => {
        if (align === 'center') return 'justify-center';
        if (align === 'right') return 'justify-end';
        return 'justify-start';
    };

    const getActionVariantClass = (variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'accent') => {
        switch (variant) {
            case 'primary':
                return 'text-[#ddb7ff] hover:text-white bg-purple-500/10 hover:bg-purple-500/25 border border-purple-500/20';
            case 'accent':
                return 'text-[#4cd7f6] hover:text-white bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/20';
            case 'danger':
                return 'text-rose-400 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/15';
            case 'secondary':
                return 'text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08]';
            case 'ghost':
            default:
                return 'text-slate-400 hover:text-white hover:bg-white/[0.08] border border-transparent';
        }
    };

    const renderActionButtons = (item: T, index: number) => {
        if (editingIndex === index) {
            return (
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => handleSave(index)}
                        disabled={isSaving}
                        title={t("common.save")}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-[#4cd7f6] hover:text-white bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/20 transition-all duration-200 disabled:opacity-30 disabled:pointer-events-none"
                    >
                        {isSaving ? (
                            <span className="material-symbols-outlined text-base animate-spin">sync</span>
                        ) : (
                            <span className="material-symbols-outlined text-base">save</span>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isSaving}
                        title={t("common.cancel")}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-rose-400 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/15 transition-all duration-200 disabled:opacity-30 disabled:pointer-events-none"
                    >
                        <span className="material-symbols-outlined text-base">close</span>
                    </button>
                </div>
            );
        }

        if (!actions) return null;
        return actions
            .filter(act => !act.show || act.show(item))
            .map((act, idx) => {
                const disabled = act.disabled?.(item) ?? false;
                const handleClick = () => {
                    if (disabled) return;
                    if (act.isEditAction) {
                        handleStartEdit(item, index);
                    } else if (act.onClick) {
                        act.onClick(item);
                    }
                };
                return (
                    <button
                        key={idx}
                        type="button"
                        onClick={handleClick}
                        disabled={disabled}
                        title={t(act.label, { defaultValue: act.label })}
                        aria-label={t(act.label, { defaultValue: act.label })}
                        className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 disabled:opacity-30 disabled:pointer-events-none cursor-pointer ${getActionVariantClass(act.variant)} ${act.className || ''}`}
                    >
                        {act.icon ? (
                            <span className="material-symbols-outlined text-[17px] leading-none">
                                {act.icon}
                            </span>
                        ) : (
                            <span className="text-[10px] font-bold uppercase px-1">{t(act.label, { defaultValue: act.label })}</span>
                        )}
                    </button>
                );
            });
    };

    const showColumnPicker = Boolean(tableId) || columns.some((c) => c.defaultHidden);

    return (
        <div className={`space-y-4 w-full ${className}`}>
            {/* Header Toolbar (Search, Sort, Filter, Columns) */}
            {(searchOption || filterOptions || sortOption || showColumnPicker) && (
                <div className="space-y-3 relative z-20">
                    <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#131b2e]/90 border border-white/[0.06] backdrop-blur-xl shadow-[0_12px_40px_rgba(6,14,32,0.45)]">
                        <div className="flex-1 max-w-md relative">
                            {searchOption && (
                                <>
                                    <span className="material-symbols-outlined absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px] pointer-events-none">
                                        search
                                    </span>
                                    <input
                                        type="text"
                                        placeholder={searchOption.placeholder ? t(searchOption.placeholder, { defaultValue: searchOption.placeholder }) : t("common.searchRecords")}
                                        value={searchOption.value}
                                        onChange={(e) => searchOption.onChange(e.target.value)}
                                        className="w-full bg-[#060e20]/60 border border-white/[0.06] focus:border-[#4cd7f6]/40 focus:ring-2 focus:ring-[#4cd7f6]/15 rounded-xl ps-10 pe-4 py-2.5 text-xs text-[#dae2fd] placeholder-slate-500 focus:outline-none transition-all font-medium"
                                    />
                                </>
                            )}
                        </div>

                        <div className="flex items-center flex-wrap gap-2 self-end sm:self-auto">
                            {/* Sort Dropdown */}
                            {sortOption && sortOption.options.length > 0 && (
                                <div className="relative" ref={sortDropdownRef}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsSortOpen(!isSortOpen);
                                            setIsFilterOpen(false);
                                            setIsColumnsOpen(false);
                                        }}
                                        className="h-9 px-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold bg-[#171f33] border border-white/[0.07] hover:border-[#4cd7f6]/30 hover:bg-[#222a3d] text-[#4cd7f6] transition-all cursor-pointer"
                                    >
                                        <span className="material-symbols-outlined text-[16px]">
                                            {sortOption.currentSortOrder === 'asc' ? 'sort_by_alpha' : 'swap_vert'}
                                        </span>
                                        <span className="text-slate-400 font-normal">{t("common.sort")}:</span>
                                        <span>{currentSortObj ? t(currentSortObj.label, { defaultValue: currentSortObj.label }) : t("common.default")}</span>
                                        <span className="material-symbols-outlined text-[15px] text-slate-400">keyboard_arrow_down</span>
                                    </button>

                                    {isSortOpen && (
                                        <div className="absolute end-0 mt-2 w-56 rounded-xl bg-[#131b2e]/95 border border-white/10 shadow-[0_24px_60px_rgba(6,14,32,0.85)] backdrop-blur-2xl p-2.5 z-30">
                                            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2 px-2">
                                                {t("common.sortBy")}
                                            </div>
                                            <div className="space-y-0.5">
                                                {sortOption.options.map((opt, index) => {
                                                    const isSelected = opt.orderBy === sortOption.currentOrderBy && opt.sortOrder === sortOption.currentSortOrder;
                                                    return (
                                                        <button
                                                            key={index}
                                                            type="button"
                                                            onClick={() => handleSelectSort(opt)}
                                                            className={`w-full text-start px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${isSelected
                                                                ? 'bg-[#4cd7f6]/15 text-[#4cd7f6]'
                                                                : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                                                                }`}
                                                        >
                                                            <span>{t(opt.label, { defaultValue: opt.label })}</span>
                                                            {isSelected && (
                                                                <span className="material-symbols-outlined text-sm">check</span>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Filters Dropdown */}
                            {filterOptions && (
                                <div className="relative" ref={filterDropdownRef}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsFilterOpen(!isFilterOpen);
                                            setIsSortOpen(false);
                                            setIsColumnsOpen(false);
                                        }}
                                        className={`h-9 px-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold transition-all border cursor-pointer ${activeFiltersCount > 0
                                            ? 'bg-purple-500/15 text-[#ddb7ff] border-purple-500/35 shadow-[0_0_18px_rgba(168,85,247,0.18)]'
                                            : 'bg-[#171f33] text-slate-300 border-white/[0.07] hover:border-white/15 hover:bg-[#222a3d]'
                                            }`}
                                    >
                                        <span className="material-symbols-outlined text-[16px]">filter_list</span>
                                        <span>{t("common.filters")}</span>
                                        {activeFiltersCount > 0 && (
                                            <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-purple-500 text-[10px] font-bold text-white">
                                                {activeFiltersCount}
                                            </span>
                                        )}
                                    </button>

                                    {isFilterOpen && (
                                        <div className="absolute end-0 mt-2 w-[23rem] rounded-2xl bg-[#131b2e]/95 border border-white/10 shadow-[0_24px_60px_rgba(6,14,32,0.9)] backdrop-blur-2xl p-4 z-30 space-y-4">
                                            <div className="max-h-[24rem] overflow-y-auto pe-1 custom-scrollbar space-y-4">
                                                {filterOptions.fields.map((field) => {
                                                    const localQuery = (filterSearchTerms[field.id] || '').toLowerCase();
                                                    const filteredOpts = (field.options || []).filter((opt) =>
                                                        !field.searchable ||
                                                        field.onSearch ||
                                                        !localQuery ||
                                                        opt.label.toLowerCase().includes(localQuery)
                                                    );

                                                    return (
                                                        <div key={field.id} className="space-y-1.5">
                                                            <label className="text-[10px] font-bold tracking-widest text-slate-400 uppercase px-1 block">
                                                                {t(field.label, { defaultValue: field.label })}
                                                            </label>

                                                            {field.type === 'radio' && field.options && (
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {field.options.map((opt) => {
                                                                        const currentVal = tempFilterValues[field.id] ?? 'all';
                                                                        const isSelected = String(currentVal) === String(opt.value);
                                                                        return (
                                                                            <button
                                                                                key={String(opt.value)}
                                                                                type="button"
                                                                                onClick={() => handleFieldChange(field.id, opt.value)}
                                                                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border cursor-pointer ${isSelected
                                                                                    ? 'bg-purple-500/20 text-[#ddb7ff] border-purple-400/40'
                                                                                    : 'bg-[#060e20]/60 text-slate-400 border-white/[0.05] hover:text-white'
                                                                                    }`}
                                                                            >
                                                                                {isSelected && (
                                                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#ddb7ff]" />
                                                                                )}
                                                                                <span>{t(opt.label, { defaultValue: opt.label })}</span>
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}

                                                            {field.type === 'select' && field.options && (
                                                                <div className="space-y-1.5">
                                                                    {field.searchable && (
                                                                        <div className="relative">
                                                                            <span className="material-symbols-outlined absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none">
                                                                                search
                                                                            </span>
                                                                            <input
                                                                                type="text"
                                                                                value={filterSearchTerms[field.id] || ''}
                                                                                onChange={(e) => {
                                                                                    const val = e.target.value;
                                                                                    setFilterSearchTerms((prev) => ({ ...prev, [field.id]: val }));
                                                                                    field.onSearch?.(val);
                                                                                }}
                                                                                placeholder={t("common.search")}
                                                                                className="w-full bg-[#060e20]/70 border border-white/[0.08] focus:border-[#4cd7f6]/40 rounded-lg ps-8 pe-3 py-1.5 text-xs text-[#dae2fd] placeholder-slate-500 focus:outline-none"
                                                                            />
                                                                        </div>
                                                                    )}
                                                                    <div className="grid grid-cols-1 gap-0.5 max-h-40 overflow-y-auto border border-white/[0.06] p-1 rounded-xl bg-[#060e20]/50 custom-scrollbar">
                                                                        {field.isLoading ? (
                                                                            <div className="px-3 py-2 text-xs text-slate-400 flex items-center gap-2">
                                                                                <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                                                                                {t("common.loading")}
                                                                            </div>
                                                                        ) : filteredOpts.length === 0 ? (
                                                                            <div className="px-3 py-2 text-xs text-slate-500">{t("common.noResults")}</div>
                                                                        ) : (
                                                                            filteredOpts.map((opt) => {
                                                                                const currentVal = tempFilterValues[field.id] ?? 'all';
                                                                                const isSelected = String(currentVal) === String(opt.value);
                                                                                return (
                                                                                    <button
                                                                                        key={String(opt.value)}
                                                                                        type="button"
                                                                                        onClick={() => handleFieldChange(field.id, opt.value)}
                                                                                        className={`w-full text-start px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${isSelected
                                                                                            ? 'bg-[#4cd7f6]/15 text-[#4cd7f6]'
                                                                                            : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                                                                                            }`}
                                                                                    >
                                                                                        <span className="truncate">{t(opt.label, { defaultValue: opt.label })}</span>
                                                                                        {isSelected && (
                                                                                            <span className="material-symbols-outlined text-sm text-[#4cd7f6]">check</span>
                                                                                        )}
                                                                                    </button>
                                                                                );
                                                                            })
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {field.type === 'date' && (
                                                                <input
                                                                    type="date"
                                                                    value={tempFilterValues[field.id] ?? ''}
                                                                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                                                    className="w-full bg-[#060e20]/60 border border-white/[0.08] rounded-lg px-3 py-2 text-xs font-medium text-[#dae2fd] focus:outline-none focus:border-[#4cd7f6]/40 transition-colors scheme-dark"
                                                                />
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06]">
                                                <button
                                                    type="button"
                                                    onClick={handleResetFilters}
                                                    className="flex-1 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-rose-300 bg-white/[0.04] border border-white/[0.06] hover:border-rose-500/25 transition-all cursor-pointer"
                                                >
                                                    {t("common.reset")}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleApplyFilters}
                                                    className="flex-1 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-[#003640] bg-[#4cd7f6] hover:bg-[#7ae2fa] shadow-[0_0_20px_rgba(76,215,246,0.25)] transition-all cursor-pointer"
                                                >
                                                    {t("common.apply")}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Cached Columns Visibility Picker */}
                            {showColumnPicker && (
                                <div className="relative" ref={columnsDropdownRef}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsColumnsOpen(!isColumnsOpen);
                                            setIsFilterOpen(false);
                                            setIsSortOpen(false);
                                        }}
                                        className={`h-9 px-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold transition-all border cursor-pointer ${isColumnsCustomized
                                            ? 'bg-cyan-500/15 text-[#4cd7f6] border-cyan-500/35'
                                            : 'bg-[#171f33] text-slate-300 border-white/[0.07] hover:border-white/15 hover:bg-[#222a3d]'
                                            }`}
                                    >
                                        <span className="material-symbols-outlined text-[16px]">view_column</span>
                                        <span>{t("common.columns")}</span>
                                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white/[0.06] text-slate-300">
                                            {visibleColumns.length}/{columns.length}
                                        </span>
                                    </button>

                                    {isColumnsOpen && (
                                        <div className="absolute end-0 mt-2 w-64 rounded-2xl bg-[#131b2e]/95 border border-white/10 shadow-[0_24px_60px_rgba(6,14,32,0.9)] backdrop-blur-2xl p-3.5 z-30 space-y-2.5">
                                            <div className="flex items-center justify-between px-1">
                                                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                                                    {t("common.visibleColumns")}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={handleResetColumns}
                                                    className="text-[11px] font-semibold text-[#4cd7f6] hover:text-cyan-200 transition-colors cursor-pointer"
                                                >
                                                    {t("common.resetToDefault")}
                                                </button>
                                            </div>
                                            <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-1">
                                                {columns.map((col) => {
                                                    const isVisible = col.locked || visibleColMap[col.key] !== false;
                                                    const rawColLabel =
                                                        col.label ||
                                                        (typeof col.header === 'string' ? col.header : col.key);
                                                    const colLabel = t(rawColLabel, { defaultValue: rawColLabel });
                                                    return (
                                                        <button
                                                            key={col.key}
                                                            type="button"
                                                            disabled={col.locked}
                                                            onClick={() => handleToggleColumn(col)}
                                                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-all ${col.locked
                                                                ? 'opacity-60 cursor-not-allowed bg-white/[0.02] text-slate-400'
                                                                : isVisible
                                                                    ? 'bg-[#222a3d]/70 text-[#dae2fd] hover:bg-[#222a3d] cursor-pointer'
                                                                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 cursor-pointer'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <span
                                                                    className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${isVisible
                                                                        ? 'bg-[#4cd7f6] border-[#4cd7f6] text-[#003640]'
                                                                        : 'border-white/20 bg-transparent'
                                                                        }`}
                                                                >
                                                                    {isVisible && (
                                                                        <span className="material-symbols-outlined text-[13px] font-bold leading-none">
                                                                            check
                                                                        </span>
                                                                    )}
                                                                </span>
                                                                <span className="truncate font-medium">{colLabel}</span>
                                                            </div>
                                                            {col.locked && (
                                                                <span
                                                                    className="material-symbols-outlined text-[14px] text-slate-500"
                                                                    title={t("common.requiredColumn")}
                                                                >
                                                                    lock
                                                                </span>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Active Filter Chips */}
                    {activeFiltersCount > 0 && (
                        <div className="flex flex-wrap items-center gap-2 px-1">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                {t("common.activeFilters")}
                            </span>
                            {activeFilterEntries.map(([fieldId, val]) => {
                                const { fieldLabel, valueLabel } = getFilterDisplayLabel(fieldId, val);
                                return (
                                    <span
                                        key={fieldId}
                                        className="inline-flex items-center gap-1.5 ps-2.5 pe-1.5 py-1 rounded-full text-[11px] font-semibold bg-[#4cd7f6]/10 text-[#4cd7f6] border border-[#4cd7f6]/25"
                                    >
                                        <span className="text-slate-400 font-normal">{fieldLabel}:</span>
                                        <span>{valueLabel}</span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveFilterChip(fieldId)}
                                            className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-[#4cd7f6]/20 transition-colors cursor-pointer"
                                            aria-label={`Remove ${fieldLabel} filter`}
                                        >
                                            <span className="material-symbols-outlined text-[12px] leading-none">close</span>
                                        </button>
                                    </span>
                                );
                            })}
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="text-[11px] font-semibold text-slate-400 hover:text-rose-300 ms-1 transition-colors cursor-pointer"
                            >
                                {t("common.clearAll")}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Empty State */}
            {items.length === 0 ? (
                <div className="w-full h-64 flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/[0.06] bg-[#131b2e]/70 text-slate-400 text-center p-6">
                    <span className="material-symbols-outlined text-4xl text-slate-600">search_off</span>
                    <p className="text-sm font-medium">{emptyStateMessage}</p>
                </div>
            ) : (
                /* Table Content Container */
                <div className={`w-full rounded-2xl bg-[#131b2e]/85 border border-white/[0.06] shadow-[0_16px_48px_rgba(6,14,32,0.45)] ${responsiveStyle === 'scroll' ? 'overflow-x-auto custom-scrollbar' : 'overflow-hidden'}`}>

                    {/* Desktop View (Standard Table) */}
                    <table className={`${responsiveStyle === 'scroll' ? 'min-w-full' : 'w-full'} border-collapse ${responsiveStyle === 'stacked' ? 'hidden md:table' : 'table'} ${tableClassName}`}>
                        <thead>
                            <tr className="bg-[#171f33]/90 border-b border-white/[0.06] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                {visibleColumns.map((col) => {
                                    const isSortable = col.sortable;
                                    const isActive = currentSortBy === col.key;
                                    return (
                                        <th
                                            key={col.key}
                                            onClick={() => isSortable && handleSort(col.key)}
                                            className={`px-5 py-3.5 whitespace-nowrap ${isSortable ? 'cursor-pointer select-none group/th hover:text-[#dae2fd]' : ''} ${getAlignmentClass(col.align)} ${col.className || ''}`}
                                        >
                                            <div className={`flex items-center gap-1.5 ${getAlignmentJustify(col.align)}`}>
                                                <span>{typeof col.header === 'string' ? t(col.header, { defaultValue: col.header }) : col.header}</span>
                                                {isSortable && (
                                                    <span className={`material-symbols-outlined text-[15px] transition-all ${isActive ? 'text-[#4cd7f6] font-bold' : 'text-slate-600 group-hover/th:text-slate-300'}`}>
                                                        {isActive ? (currentSortOrder === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                                                    </span>
                                                )}
                                            </div>
                                        </th>
                                    );
                                })}
                                {actions && actions.length > 0 && (
                                    <th className={`px-5 py-3.5 whitespace-nowrap ${getAlignmentClass(actionsAlign)}`}>
                                        {actionsHeader}
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.04] text-xs font-medium text-[#dae2fd]">
                            {sortedItems.map((item, index) => (
                                <tr
                                    key={String((item as any).id || (item as any)._id || index)}
                                    className="hover:bg-[#222a3d]/50 transition-colors group"
                                >
                                    {visibleColumns.map((col) => (
                                        <td
                                            key={col.key}
                                            className={`px-5 py-3.5 ${getAlignmentClass(col.align)} ${col.className || ''}`}
                                        >
                                            {editingIndex === index && (col.editable || col.editRender) ? (
                                                col.editRender ? (
                                                    col.editRender(editValues!, (val) => setEditValues(prev => ({ ...prev, ...val } as T)), index)
                                                ) : (
                                                    <input
                                                        type="text"
                                                        value={(editValues as any)?.[col.key] || ''}
                                                        onChange={(e) => setEditValues(prev => ({ ...prev, [col.key]: e.target.value } as any))}
                                                        className="w-full bg-[#060e20]/70 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-[#dae2fd] focus:outline-none focus:border-[#4cd7f6]/40 transition-colors"
                                                    />
                                                )
                                            ) : (
                                                col.render ? col.render(item, index) : (item as any)[col.key]
                                            )}
                                        </td>
                                    ))}
                                    {actions && actions.length > 0 && (
                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                            <div className={`flex items-center gap-1.5 ${getAlignmentJustify(actionsAlign)}`}>
                                                {renderActionButtons(item, index)}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Mobile Stacked View (Cards Layout) */}
                    {responsiveStyle === 'stacked' && (
                        <div className="flex flex-col gap-3 p-3 md:hidden">
                            {sortedItems.map((item, index) => {
                                const isEditing = editingIndex === index;
                                return (
                                    <div
                                        key={String((item as any).id || (item as any)._id || index)}
                                        className="bg-[#171f33]/80 border border-white/[0.06] rounded-2xl p-4 space-y-2.5"
                                    >
                                        {visibleColumns.map((col) => (
                                            <div
                                                key={col.key}
                                                className="flex justify-between items-center gap-4 py-1.5 border-b border-white/[0.04] last:border-b-0"
                                            >
                                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    {typeof col.header === 'string' ? t(col.header, { defaultValue: col.header }) : col.header}
                                                </div>
                                                <div className={`text-xs text-[#dae2fd] ${col.className || ''}`}>
                                                    {isEditing && (col.editable || col.editRender) ? (
                                                        col.editRender ? (
                                                            col.editRender(editValues!, (val) => setEditValues(prev => ({ ...prev, ...val } as T)), index)
                                                        ) : (
                                                            <input
                                                                type="text"
                                                                value={(editValues as any)?.[col.key] || ''}
                                                                onChange={(e) => setEditValues(prev => ({ ...prev, [col.key]: e.target.value } as any))}
                                                                className="bg-[#060e20]/70 border border-white/10 rounded px-2 py-1 text-xs text-white text-end max-w-[150px] w-full"
                                                            />
                                                        )
                                                    ) : (
                                                        col.render ? col.render(item, index) : (item as any)[col.key]
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        {actions && actions.length > 0 && (
                                            <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2.5 border-t border-white/[0.06]">
                                                {renderActionButtons(item, index)}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Pagination Controls */}
            {paginationData && paginationData.totalPages > 1 && (
                <div className="pt-1 relative">
                    <Pagination
                        page={paginationData.pageNumber}
                        totalPages={paginationData.totalPages}
                        pageSize={paginationData.pageSize}
                        totalCount={paginationData.totalCount}
                        onPageChange={onPageChange}
                        pageSizeOption={onPageSizeChange ? {
                            values: pageSizeValues,
                            onChange: onPageSizeChange
                        } : undefined}
                    />
                </div>
            )}
        </div>
    );
}
