/**
 * Generic responsive table for admin panels.
 *
 * Props:
 *   columns — [{ key, label, render? }]
 *   rows    — array of data objects
 *   onEdit  — fn(row)
 *   onDelete — fn(row)
 *   emptyMessage — string (optional)
 */
import { Pencil, Trash2 } from 'lucide-react';

export function AdminTable({ columns, rows, onEdit, onDelete, emptyMessage = 'Belum ada data.' }) {
  if (rows.length === 0) {
    return (
      <div className="text-center py-12 text-neutral-500 text-sm">{emptyMessage}</div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-700">
      <table className="w-full text-sm text-left">
        <thead className="bg-neutral-700/50 text-neutral-400 text-xs uppercase tracking-wider">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium whitespace-nowrap">
                {col.label}
              </th>
            ))}
            <th className="px-4 py-3 font-medium text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-700/50">
          {rows.map((row, i) => (
            <tr
              key={row.id ?? i}
              className="bg-neutral-800 hover:bg-neutral-700/40 transition"
            >
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-neutral-300 max-w-xs truncate">
                  {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '—')}
                </td>
              ))}
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(row)}
                      className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition"
                      aria-label="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(row)}
                      className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition"
                      aria-label="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
