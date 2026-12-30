import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, FileText } from 'lucide-react';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toDateKey(year, monthIdx, day) {
  return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function KebaktianScheduleView({ schedules = [], loading = false }) {
  const now = new Date();
  const [viewYear, setViewYear]   = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(null);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const todayKey    = toDateKey(now.getFullYear(), now.getMonth(), now.getDate());

  const scheduleMap = useMemo(() => {
    const map = {};
    for (const item of schedules) {
      if (!item?.date) continue;
      if (!map[item.date]) map[item.date] = [];
      map[item.date].push(item);
    }
    return map;
  }, [schedules]);

  const monthSchedules = useMemo(
    () => schedules.filter((s) => String(s.date ?? '').startsWith(monthPrefix)),
    [schedules, monthPrefix]
  );

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay    = new Date(viewYear, viewMonth, 1).getDay();

  const cells = useMemo(() => {
    const list = [];
    for (let i = 0; i < firstDay; i += 1) list.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) list.push(d);
    return list;
  }, [firstDay, daysInMonth]);

  const prevMonth = () => {
    setSelectedDate(null);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    setSelectedDate(null);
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
    setSelectedDate(todayKey);
  };

  const selectedItems = selectedDate ? (scheduleMap[selectedDate] ?? []) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Jadwal Kebaktian</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {monthSchedules.length} jadwal pada {MONTH_NAMES[viewMonth]} {viewYear}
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

      {/* Calendar grid */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-7 bg-neutral-700/40 border-b border-neutral-700">
          {DAY_NAMES.map((d, idx) => (
            <div
              key={d}
              className={`py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider ${
                idx === 0 ? 'text-amber-400' : 'text-neutral-400'
              }`}
            >
              {d}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-7">
            {cells.map((day, idx) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[72px] sm:min-h-[88px] border-r border-b border-neutral-700/40 bg-neutral-900/25"
                  />
                );
              }
              const key      = toDateKey(viewYear, viewMonth, day);
              const items    = scheduleMap[key] ?? [];
              const isToday  = key === todayKey;
              const isActive = key === selectedDate;
              const isSunday = idx % 7 === 0;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(isActive ? null : key)}
                  className={`min-h-[72px] sm:min-h-[88px] p-1.5 sm:p-2 border-r border-b border-neutral-700/40 text-left flex flex-col gap-1 transition ${
                    isActive
                      ? 'bg-amber-500/15 ring-1 ring-inset ring-amber-500/60'
                      : items.length > 0
                      ? 'bg-amber-500/[0.06] hover:bg-amber-500/10'
                      : 'hover:bg-neutral-700/30'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                      isToday
                        ? 'bg-amber-500 text-neutral-900'
                        : isSunday
                        ? 'text-amber-400'
                        : 'text-neutral-300'
                    }`}
                  >
                    {day}
                  </span>

                  {items.slice(0, 2).map((item) => (
                    <span
                      key={item.id}
                      className="hidden sm:block text-[10px] leading-tight font-medium px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 truncate"
                      title={item.title}
                    >
                      {item.time ? `${item.time} ` : ''}{item.title}
                    </span>
                  ))}
                  {items.length > 0 && (
                    <span className="sm:hidden flex gap-0.5 mt-auto">
                      {items.slice(0, 3).map((item) => (
                        <span key={item.id} className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      ))}
                    </span>
                  )}
                  {items.length > 2 && (
                    <span className="hidden sm:block text-[10px] text-amber-400/80 pl-1">
                      +{items.length - 2} lagi
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail panel */}
      {selectedDate && (
        <div className="bg-neutral-800 border border-amber-500/25 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Jadwal Tanggal{' '}
              {new Date(`${selectedDate}T00:00:00`).toLocaleDateString('id-ID', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              })}
            </h3>
          </div>
          {selectedItems.length === 0 ? (
            <p className="text-xs text-neutral-500">Tidak ada jadwal kebaktian pada tanggal ini.</p>
          ) : (
            <div className="space-y-2.5">
              {selectedItems.map((item) => (
                <div key={item.id} className="bg-neutral-900/50 border border-neutral-700/60 rounded-xl p-3.5 space-y-1.5">
                  <p className="text-sm font-semibold text-white">{item.title || 'Kebaktian'}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-neutral-400">
                    {item.time && (
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-400" /> {item.time}</span>
                    )}
                    {item.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-amber-400" /> {item.location}</span>
                    )}
                  </div>
                  {item.notes && (
                    <p className="text-xs text-neutral-400 flex items-start gap-1.5 pt-1">
                      <FileText className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0 mt-0.5" />
                      <span>{item.notes}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* List ringkas bulan aktif */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-2xl p-5 space-y-3">
        <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Daftar Jadwal — {MONTH_NAMES[viewMonth]} {viewYear}
        </h3>
        {monthSchedules.length === 0 ? (
          <p className="text-xs text-neutral-500 py-4 text-center">
            Belum ada jadwal kebaktian untuk bulan {MONTH_NAMES[viewMonth]} {viewYear}.
          </p>
        ) : (
          <div className="divide-y divide-neutral-700/50">
            {monthSchedules.map((item) => (
              <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-neutral-100">{item.title || 'Kebaktian'}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-neutral-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      {new Date(`${item.date}T00:00:00`).toLocaleDateString('id-ID', {
                        weekday: 'short', day: 'numeric', month: 'long',
                      })}
                    </span>
                    {item.time && (
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-400" /> {item.time}</span>
                    )}
                    {item.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-amber-400" /> {item.location}</span>
                    )}
                  </div>
                  {item.notes && <p className="text-xs text-neutral-500 mt-1">{item.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
