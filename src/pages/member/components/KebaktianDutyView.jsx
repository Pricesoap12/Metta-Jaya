import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function formatNamesList(arr, count) {
  const safe = Array.isArray(arr) ? arr.slice(0, count).filter((n) => String(n ?? '').trim()) : [];
  if (safe.length === 0) return null;
  return safe;
}

export function KebaktianDutyView({ duties = [], loading = false }) {
  const now = new Date();
  const [viewYear, setViewYear]   = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const monthDuties = useMemo(
    () => duties.filter((d) => String(d.month || d.date || '').startsWith(monthPrefix)),
    [duties, monthPrefix]
  );

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Petugas Kebaktian</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Susunan petugas bulan {MONTH_NAMES[viewMonth]} {viewYear}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 text-xs font-medium text-neutral-300 transition"
          >
            Bulan Ini
          </button>
          <div className="flex items-center bg-neutral-800 border border-neutral-700 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={prevMonth}
              className="p-2 hover:bg-neutral-700 text-neutral-300 transition"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs sm:text-sm font-semibold text-white min-w-[140px] text-center">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="p-2 hover:bg-neutral-700 text-neutral-300 transition"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-neutral-800 border border-neutral-700 rounded-2xl py-16 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
        </div>
      ) : monthDuties.length === 0 ? (
        <div className="bg-neutral-800 border border-neutral-700 rounded-2xl py-14 text-center space-y-2">
          <Users className="w-8 h-8 text-neutral-600 mx-auto" />
          <p className="text-sm text-neutral-400">
            Belum ada jadwal petugas kebaktian untuk {MONTH_NAMES[viewMonth]} {viewYear}.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-700 bg-neutral-800">
          <table className="w-full text-sm text-left min-w-[760px]">
            <thead className="bg-neutral-700/50 text-neutral-300 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Tanggal</th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">
                  Pemimpin Kebaktian <span className="text-[10px] text-neutral-500 normal-case font-normal">(1)</span>
                </th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">
                  Pemukul Gong <span className="text-[10px] text-neutral-500 normal-case font-normal">(1)</span>
                </th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">
                  Kerapihan Sepatu <span className="text-[10px] text-neutral-500 normal-case font-normal">(2)</span>
                </th>
                <th className="px-4 py-3.5 font-semibold whitespace-nowrap">
                  Pelayanan Umat <span className="text-[10px] text-neutral-500 normal-case font-normal">(4)</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-700/50">
              {monthDuties.map((row) => {
                const sepatu    = formatNamesList(row.kerapihanSepatu, 2);
                const pelayanan = formatNamesList(row.pelayananUmat, 4);

                // Support both schemas:
                // New (KerohanianPanel)  → row.pemimpinKebaktian is a non-empty array
                // Legacy (AdminPanel)    → row.pemimpin is a plain string
                const pemimpinList = formatNamesList(row.pemimpinKebaktian, 2);
                const pemimpinCell = pemimpinList
                  ? pemimpinList.join(', ')
                  : (row.pemimpin || '—');

                return (
                  <tr key={row.id} className="hover:bg-neutral-700/30 transition align-top">
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-amber-400">
                      {row.date
                        ? new Date(`${row.date}T00:00:00`).toLocaleDateString('id-ID', {
                            weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-200">
                      {pemimpinCell}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-200">
                      {row.pemukulGong || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-200">
                      {sepatu ? (
                        <ul className="space-y-1">
                          {sepatu.map((name, i) => (
                            <li key={i}>{i + 1}. {name}</li>
                          ))}
                        </ul>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-200">
                      {pelayanan ? (
                        <ul className="space-y-1">
                          {pelayanan.map((name, i) => (
                            <li key={i}>{i + 1}. {name}</li>
                          ))}
                        </ul>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
