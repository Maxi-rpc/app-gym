import { useState } from 'react';

import { GymPaymentMethod } from '../../../service/types/GymPaymentMethods';

import { formatLocalDateTime } from '../../../utils/date';

type SortKey = 'id' | 'name' | 'description' | 'updatedAt';

type SortConfig = {
    key: SortKey;
    direction: 'asc' | 'desc';
};

type Props = {
    listData: GymPaymentMethod[];
    searchText: string;
    pendingIds: number[];
    disabled: boolean;
    onEnabled: (id: number, enabled: boolean) => void;
};

function SortIcon({
    column,
    sortConfig,
}: {
    column: SortKey;
    sortConfig: SortConfig;
}) {
    if (sortConfig.key !== column)
        return <span className="text-gray-400">↕</span>;
    return (
        <span className="text-blue-500">
            {sortConfig.direction === 'asc' ? '↑' : '↓'}
        </span>
    );
}

export default function DataTable({
    listData,
    searchText,
    pendingIds,
    disabled,
    onEnabled,
}: Props) {
    const [sortConfig, setSortConfig] = useState<SortConfig>({
        key: 'id',
        direction: 'asc',
    });

    const filterData = (listData: GymPaymentMethod[]) => {
        if (!searchText.trim()) {
            return listData;
        }

        const searchLower = searchText.toLowerCase();

        return listData.filter((data) => {
            const nameMatch = data.name?.toLowerCase().includes(searchLower);
            const descriptionMatch = data?.description
                ?.toLowerCase()
                .includes(searchLower);

            return nameMatch || descriptionMatch;
        });
    };

    const getSortValue = (
        data: GymPaymentMethod,
        key: SortKey,
    ): string | number => {
        switch (key) {
            case 'id':
                return data.payment_method_id;
            case 'name':
                return data?.name ?? '';
            case 'description':
                return data?.description ?? '';
            case 'updatedAt':
                return data.updated_at
                    ? new Date(data.updated_at).getTime()
                    : 0;
        }
    };

    const sortedData = [...listData].sort((a, b) => {
        const aValue = getSortValue(a, sortConfig.key);
        const bValue = getSortValue(b, sortConfig.key);
        const comparison =
            typeof aValue === 'string' && typeof bValue === 'string'
                ? aValue.localeCompare(bValue, undefined, {
                      sensitivity: 'base',
                  })
                : Number(aValue) - Number(bValue);

        return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    const handleSort = (key: SortKey) => {
        setSortConfig((prev) => ({
            key,
            direction:
                prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }));
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full table-auto">
                <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                        <th className="px-4 py-3 text-left">
                            <button
                                onClick={() => handleSort('id')}
                                className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-brand-500 transition-colors"
                            >
                                ID{' '}
                                <SortIcon column="id" sortConfig={sortConfig} />
                            </button>
                        </th>
                        <th className="px-4 py-3 text-left">
                            <button
                                onClick={() => handleSort('name')}
                                className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-brand-500 transition-colors"
                            >
                                Nombre{' '}
                                <SortIcon
                                    column="name"
                                    sortConfig={sortConfig}
                                />
                            </button>
                        </th>
                        <th className="px-4 py-3 text-left">
                            <button
                                onClick={() => handleSort('description')}
                                className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-brand-500 transition-colors"
                            >
                                Descripción{' '}
                                <SortIcon
                                    column="description"
                                    sortConfig={sortConfig}
                                />
                            </button>
                        </th>
                        <th className="px-4 py-3 text-left">
                            <button
                                onClick={() => handleSort('updatedAt')}
                                className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300 hover:text-brand-500 transition-colors"
                            >
                                Habilitación actualizada{' '}
                                <SortIcon
                                    column="updatedAt"
                                    sortConfig={sortConfig}
                                />
                            </button>
                        </th>
                        <th className="px-4 py-3 text-left text-gray-700 dark:text-gray-300">
                            Habilitado
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {filterData(sortedData).map((item, index) => (
                        <tr
                            key={item.payment_method_id}
                            className={`border-b border-gray-200 dark:border-gray-700 ${
                                index % 2 === 0
                                    ? 'bg-white dark:bg-white/2'
                                    : 'bg-gray-50 dark:bg-white/5'
                            } hover:bg-gray-100 dark:hover:bg-white/8 transition-colors`}
                        >
                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                                {item.payment_method_id}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                                {item?.name}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                                {item?.description}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                                {item.updated_at
                                    ? formatLocalDateTime(item.updated_at)
                                    : '—'}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={item.enabled}
                                        disabled={
                                            disabled ||
                                            pendingIds.includes(
                                                item.payment_method_id,
                                            )
                                        }
                                        onChange={(event) =>
                                            onEnabled(
                                                item.payment_method_id,
                                                event.target.checked,
                                            )
                                        }
                                        aria-label={`Habilitar ${item.name}`}
                                    />
                                    {pendingIds.includes(item.payment_method_id)
                                        ? 'Guardando...'
                                        : item.enabled
                                          ? 'Sí'
                                          : 'No'}
                                </label>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
