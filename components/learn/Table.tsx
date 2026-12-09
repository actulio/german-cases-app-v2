import React from 'react';
import { Text, View } from 'react-native';

export type TableRow = { label: string; sub?: string; cells: string[] };

/** Reference table: a header row, then one row per case (or person) with a label column. */
const Table = ({ columns, rows }: { columns: string[]; rows: TableRow[] }) => (
  <View className="rounded-xl overflow-hidden border border-background-tertiary">
    <View className="flex-row bg-primary-500">
      <View className="w-[72px]" />
      {columns.map((c) => (
        <Text
          key={c}
          className="flex-1 py-2 text-center font-rubik-medium text-xs text-text-active"
        >
          {c}
        </Text>
      ))}
    </View>
    {rows.map((r, i) => (
      <View
        key={`${r.label}-${i}`}
        className={`flex-row items-center ${i % 2 ? 'bg-background-secondary' : 'bg-background-primary'}`}
        accessible
        accessibilityLabel={`${r.label}: ${r.cells.map((c, j) => `${columns[j]} ${c}`).join(', ')}`}
      >
        <View className="w-[72px] py-2.5 pl-3">
          <Text className="font-rubik-medium text-sm text-text-primary">{r.label}</Text>
          {r.sub && <Text className="font-rubik text-[10px] text-text-inactive">{r.sub}</Text>}
        </View>
        {r.cells.map((c, j) => (
          <Text
            key={j}
            className="flex-1 py-2.5 text-center font-rubik text-base text-text-primary"
          >
            {c}
          </Text>
        ))}
      </View>
    ))}
  </View>
);

export default Table;
