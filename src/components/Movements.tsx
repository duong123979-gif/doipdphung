import React, { useState, useMemo } from 'react';
import { Sparkles, Trophy, Plus, Trash2, Calendar, ShieldAlert, CheckCircle, Award } from 'lucide-react';
import { ClassItem, MovementRecord } from '../types';

interface MovementsProps {
  classes: ClassItem[];
  movements: MovementRecord[];
  onAddMovement: (movement: Omit<MovementRecord, 'id'>) => void;
  onDeleteMovement: (id: string) => void;
}

export default function Movements({ classes, movements, onAddMovement, onDeleteMovement }: MovementsProps) {
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState('');
  const [points, setPoints] = useState<number>(10);
  const [type, setType] = useState<'bonus' | 'penalty'>('bonus');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Sắp xếp phong trào: Mới nhất lên đầu
  const sortedMovements = useMemo(() => {
    return [...movements].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [movements]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!classId) {
      setError('Vui lòng chọn Chi đội tham gia.');
      return;
    }
    if (!title.trim()) {
      setError('Vui lòng nhập tên hoạt động phong trào.');
      return;
    }
    if (points <= 0) {
      setError('Điểm số phải lớn hơn 0.');
      return;
    }

    // Nhân số điểm với -1 nếu là điểm phạt (penalty)
    const finalPoints = type === 'bonus' ? points : -Math.abs(points);

    onAddMovement({
      classId,
      title: title.trim(),
      points: finalPoints,
      date,
      type,
      note: note.trim()
    });

    // Reset Form
    setClassId('');
    setTitle('');
    setPoints(10);
    setNote('');
    setSuccess('Đã cộng/trừ điểm phong trào thành công!');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Cột trái: Form ghi nhận điểm phong trào (5/12 cột) */}
      <div class="lg:col-span-5 space-y-6">
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div class="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
            <Trophy className="w-5 h-5 text-amber-500 fill-amber-100" />
            <div>
              <h3 class="font-sans font-bold text-sm text-slate-800">
                Ghi Nhận Điểm Phong Trào
              </h3>
              <p class="text-xs text-slate-400 font-medium">Cộng hoặc trừ điểm trực tiếp theo quyết định thi đua</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} class="space-y-4">
            {error && (
              <div class="p-3 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div class="p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Chọn chi đội */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Chi đội tham gia:
              </label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300 cursor-pointer"
              >
                <option value="">-- Chọn Chi Đội hưởng điểm --</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name} - {c.teacher}</option>
                ))}
              </select>
            </div>

            {/* Tên phong trào */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Tên phong trào / Hoạt động:
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Thi kéo co 26/3, Kế hoạch nhỏ..."
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
              />
            </div>

            {/* Loại hình ghi nhận (Cộng/Trừ) */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Phương thức ghi nhận:
              </label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType('bonus')}
                  class={`py-2 px-3.5 rounded-xl border text-xs font-bold transition-all-300 flex items-center justify-center gap-1.5 ${
                    type === 'bonus' 
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700' 
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Điểm Cộng (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType('penalty')}
                  class={`py-2 px-3.5 rounded-xl border text-xs font-bold transition-all-300 flex items-center justify-center gap-1.5 ${
                    type === 'penalty' 
                      ? 'bg-rose-50 border-rose-300 text-rose-700' 
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Điểm Phạt (-)</span>
                </button>
              </div>
            </div>

            {/* Số điểm thi đua */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Số điểm thi đua quyết định:
              </label>
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(Math.max(1, Number(e.target.value)))}
                min="1"
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
              />
            </div>

            {/* Ngày quyết định */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Ngày quyết định:
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
              />
            </div>

            {/* Chi tiết minh chứng */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Chi tiết / Minh chứng hoạt động:
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập ghi chú thêm (ví dụ: Quyết định khen thưởng số 25, đạt Huy chương Vàng kéo co...)"
                rows={2}
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
              />
            </div>

            <button
              type="submit"
              class="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-sans text-xs font-bold py-3 px-4 rounded-xl shadow-md transition-colors"
            >
              Ghi danh điểm phong trào
            </button>
          </form>
        </div>
      </div>

      {/* Cột phải: Dòng thời gian lịch sử phong trào (7/12 cột) */}
      <div class="lg:col-span-7 space-y-6">
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div class="flex items-center justify-between border-b border-slate-50 pb-3 mb-4">
            <div class="flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              <h4 class="font-sans font-bold text-sm text-slate-800">Bảng Vàng Khen Thưởng & Kỷ Luật Phong Trào</h4>
            </div>
            <span class="text-xs text-slate-400 font-bold">Tổng số: {movements.length}</span>
          </div>

          {sortedMovements.length === 0 ? (
            <div class="p-12 text-center text-slate-400 space-y-3">
              <Calendar className="w-12 h-12 mx-auto text-slate-300" />
              <p class="text-sm font-medium">Chưa có ghi nhận phong trào nào.</p>
              <p class="text-xs">Các hoạt động đột xuất ngoài giờ sẽ được lưu tại đây.</p>
            </div>
          ) : (
            <div class="space-y-4 max-h-[600px] overflow-y-auto pr-1">
              {sortedMovements.map((mov) => {
                const targetCls = classes.find(c => c.id === mov.classId);
                const isBonus = mov.type === 'bonus';

                return (
                  <div 
                    key={mov.id} 
                    class={`p-4 rounded-xl border flex items-start justify-between gap-4 transition-all-300 ${
                      isBonus 
                        ? 'bg-emerald-50/20 border-emerald-100' 
                        : 'bg-rose-50/20 border-rose-100'
                    }`}
                  >
                    <div class="space-y-1">
                      <div class="flex items-center gap-2">
                        <span class={`w-2.5 h-2.5 rounded-full ${isBonus ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span class="text-xs font-extrabold text-slate-900">
                          {targetCls ? targetCls.name : 'Chi đội không rõ'}
                        </span>
                        <span class="text-[9px] text-slate-400 font-mono">
                          ({mov.date})
                        </span>
                      </div>
                      <h5 class="text-xs font-bold text-slate-800 leading-snug">{mov.title}</h5>
                      
                      {mov.note && (
                        <p class="text-xs text-slate-400 italic">
                          " {mov.note} "
                        </p>
                      )}
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      <span class={`text-xs font-black px-2.5 py-1 rounded-lg ${
                        isBonus 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {isBonus ? `+${mov.points}đ` : `${mov.points}đ`}
                      </span>
                      
                      <button
                        onClick={() => onDeleteMovement(mov.id)}
                        class="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                        title="Xóa quyết định"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
