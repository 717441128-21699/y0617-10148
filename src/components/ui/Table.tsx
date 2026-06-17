import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// 表格列配置
interface TableColumn<T> {
  key: string;
  title: string;
  render?: (row: T, index: number) => ReactNode;
}

// 表格组件属性
interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  className?: string;
}

// 表格组件
export default function Table<T extends Record<string, unknown>>({
  columns,
  data,
  className,
}: TableProps<T>) {
  return (
    <div className={cn('w-full overflow-x-auto rounded-xl border border-neutral-200', className)}>
      <table className="w-full text-sm">
        {/* 表头 */}
        <thead>
          <tr className="bg-neutral-50">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left font-medium text-neutral-600"
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>

        {/* 表体 */}
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={cn(
                'border-t border-neutral-100 transition-colors hover:bg-neutral-50',
                rowIndex % 2 === 1 && 'bg-neutral-50/50'
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className="px-4 py-3 text-neutral-700"
                >
                  {col.render
                    ? col.render(row, rowIndex)
                    : (row[col.key] as ReactNode)}
                </td>
              ))}
            </tr>
          ))}

          {/* 空数据状态 */}
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-neutral-400"
              >
                暂无数据
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
