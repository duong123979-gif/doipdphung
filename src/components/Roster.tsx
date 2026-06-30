import React, { useState } from 'react';
import { Calendar, Plus, Trash2, ShieldAlert, Sparkles, AlertCircle, FileText } from 'lucide-react';
import { ClassItem, RosterItem } from '../types';

interface RosterProps {
  classes: ClassItem[];
  rosters: RosterItem[];
  activeWeek: number;
  onAddRoster: (roster: Omit<RosterItem, 'id'>) => void;
  onDeleteRoster: (id: string) => void;
}

export default function Roster({ classes, rosters, activeWeek, onAddRoster, onDeleteRoster }: RosterProps) {
  const [classId, setClassId] = useState('');
  const [area, setArea] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Lọc lịch trực theo tuần hiện tại
  const currentWeekRosters = rosters.filter(r => r.week === activeWeek);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!classId) {
      setError('Vui lòng chọn Chi đội đảm nhận.');
      return;
    }
    if (!area.trim()) {
      setError('Vui lòng nhập khu vực phụ trách.');
      return;
    }

    onAddRoster({
      week: activeWeek,
      classId,
      area: area.trim(),
      notes: notes.trim()
    });

    // Reset form
    setClassId('');
    setArea('');
    setNotes('');
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Cột trái: Form phân công (2/3 chiều rộng trên màn hình lớn) */}
      <div class="lg:col-span-2 space-y-6">
        
        {/* Bản tin hướng dẫn trực tuần */}
        <div class="bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-900">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div class="text-xs">
            <h4 class="font-sans font-bold">Nhiệm vụ Đội Cờ đỏ / Sao Đỏ trực tuần:</h4>
            <ul class="list-disc list-inside mt-1.5 space-y-1 text-amber-800 font-medium">
              <li>Theo dõi, ghi chép trung thực nề nếp đầu giờ (đi học muộn, khăn quàng, tác phong).</li>
              <li>Giám sát vệ sinh lớp học, hành lang bồn hoa và trật tự giờ ra chơi.</li>
              <li>Đôn đốc tập thể dục giữa giờ và ổn định khi sinh hoạt chào cờ dưới cờ.</li>
              <li>Điền bảng chấm điểm cuối ngày và nộp về cho Liên đội vào ngày thứ Sáu hàng tuần.</li>
            </ul>
          </div>
        </div>

        {/* Danh sách phân công tuần hiện tại */}
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h3 class="font-sans font-bold text-base text-slate-800">
                Lịch Trực Tuần {activeWeek}
              </h3>
            </div>
            <span class="text-xs bg-blue-50 text-blue-700 font-extrabold px-2.5 py-1 rounded-lg">
              {currentWeekRosters.length} vị trí phân công
            </span>
          </div>

          {currentWeekRosters.length === 0 ? (
            <div class="p-12 text-center text-slate-400 space-y-3">
              <AlertCircle className="w-12 h-12 mx-auto text-slate-300" />
              <p class="text-sm font-medium">Chưa có lớp nào được phân công trực trong Tuần {activeWeek}.</p>
              <p class="text-xs">Hãy sử dụng form bên cạnh để lên lịch phân công.</p>
            </div>
          ) : (
            <div class="divide-y divide-slate-100">
              {currentWeekRosters.map((item) => {
                const assignedClass = classes.find(c => c.id === item.classId);
                return (
                  <div key={item.id} class="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                    <div class="space-y-1">
                      <div class="flex items-center gap-2">
                        <span class="text-sm font-bold text-slate-800">
                          {assignedClass ? assignedClass.name : 'Chi đội không rõ'}
                        </span>
                        <span class="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full">
                          GVCN: {assignedClass?.teacher || 'Chưa rõ'}
                        </span>
                      </div>
                      <p class="text-xs text-slate-600 font-medium">
                        📍 Khu vực: <span class="text-blue-600 font-bold">{item.area}</span>
                      </p>
                      {item.notes && (
                        <p class="text-xs text-slate-400 italic">
                          📝 Ghi chú: {item.notes}
                        </p>
                      )}
                    </div>
                    
                    <button
                      onClick={() => onDeleteRoster(item.id)}
                      class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Xóa phân công"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Cột phải: Form thêm phân công mới */}
      <div class="space-y-6">
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div class="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
            <Plus className="w-5 h-5 text-blue-600" />
            <h4 class="font-sans font-bold text-sm text-slate-800">Phân Công Trực Mới</h4>
          </div>

          <form onSubmit={handleSubmit} class="space-y-4">
            {error && (
              <div class="p-3 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Chọn chi đội */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Chi đội trực tuần:
              </label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300 cursor-pointer"
              >
                <option value="">-- Chọn Chi Đội trực --</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.teacher})
                  </option>
                ))}
              </select>
            </div>

            {/* Khu vực phân công */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Khu vực phân công:
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Ví dụ: Cổng trường & Sân A"
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
              />
            </div>

            {/* Ghi chú chỉ đạo */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Yêu cầu / Ghi chú chỉ đạo:
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ví dụ: Kiểm tra kỹ nề nếp trang phục và khăn quàng đầu giờ."
                rows={3}
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
              />
            </div>

            <button
              type="submit"
              class="w-full bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold py-3 px-4 rounded-xl shadow-md transition-colors"
            >
              Phân công ngay
            </button>
          </form>
        </div>

        {/* Cán bộ Sao Đỏ hiện hành */}
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h4 class="font-sans font-bold text-xs text-slate-400 uppercase tracking-widest mb-3">
            ĐỘI VIÊN SAO ĐỎ CHỦ CHỐT
          </h4>
          <div class="space-y-3">
            {classes.slice(0, 3).map(cls => (
              <div key={cls.id} class="text-xs flex items-start justify-between border-b border-slate-50 pb-2.5">
                <div>
                  <p class="font-bold text-slate-800">{cls.name}</p>
                  <p class="text-[10px] text-slate-400 mt-0.5">Sao Đỏ: {cls.saoDoMembers.join(', ')}</p>
                </div>
                <span class="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                  Kế hoạch Đội
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
