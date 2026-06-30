import React, { useState, useMemo } from 'react';
import { CheckSquare, Plus, Minus, Trash2, Calendar, FileText, AlertCircle, CheckCircle, Sparkles, UserCheck } from 'lucide-react';
import { ClassItem, Criterion, InspectionRecord, InspectionItem } from '../types';

interface InspectionProps {
  classes: ClassItem[];
  criteria: Criterion[];
  inspections: InspectionRecord[];
  activeWeek: number;
  onAddInspection: (inspection: Omit<InspectionRecord, 'id'>) => void;
  onDeleteInspection: (id: string) => void;
}

export default function Inspection({
  classes, criteria, inspections, activeWeek, onAddInspection, onDeleteInspection
}: InspectionProps) {
  // Form States
  const [classId, setClassId] = useState('');
  const [inspectorClassId, setInspectorClassId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [items, setItems] = useState<Record<string, { count: number; note: string }>>({});
  const [generalNote, setGeneralNote] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Sắp xếp bản ghi chấm điểm: Mới nhất lên đầu
  const sortedInspections = useMemo(() => {
    return [...inspections]
      .filter(ins => ins.week === activeWeek)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [inspections, activeWeek]);

  // Phân loại bộ tiêu chí để hiển thị theo nhóm
  const categorizedCriteria = useMemo(() => {
    return {
      discipline: criteria.filter(c => c.category === 'discipline'),
      study: criteria.filter(c => c.category === 'study'),
      sanitation: criteria.filter(c => c.category === 'sanitation'),
      activity: criteria.filter(c => c.category === 'activity')
    };
  }, [criteria]);

  // Đổi nhãn tiếng Việt cho danh mục tiêu chí
  const categoryLabels = {
    discipline: 'Nền nếp & Tác phong',
    study: 'Học tập & Sổ đầu bài',
    sanitation: 'Vệ sinh & Cơ sở vật chất',
    activity: 'Hoạt động Tập thể & Đội'
  };

  // Cập nhật số lượng của tiêu chí
  const handleUpdateCount = (criterionId: string, delta: number) => {
    setItems(prev => {
      const current = prev[criterionId] || { count: 0, note: '' };
      const newCount = Math.max(0, current.count + delta);
      return {
        ...prev,
        [criterionId]: {
          ...current,
          count: newCount
        }
      };
    });
  };

  // Cập nhật ghi chú chi tiết cho tiêu chí
  const handleUpdateNote = (criterionId: string, text: string) => {
    setItems(prev => {
      const current = prev[criterionId] || { count: 0, note: '' };
      return {
        ...prev,
        [criterionId]: {
          ...current,
          note: text
        }
      };
    });
  };

  // Tính toán nháp điểm thi đua hiện tại dựa trên form
  const computedLiveScore = useMemo(() => {
    let totalDeduction = 0;
    let totalBonus = 0;

    (Object.entries(items) as [string, { count: number; note: string }][]).forEach(([critId, data]) => {
      if (data.count <= 0) return;
      const crit = criteria.find(c => c.id === critId);
      if (crit) {
        if (crit.points < 0) {
          totalDeduction += Math.abs(crit.points) * data.count;
        } else {
          totalBonus += crit.points * data.count;
        }
      }
    });

    const baseScore = 100;
    const finalScore = baseScore - totalDeduction + totalBonus;

    return { totalDeduction, totalBonus, finalScore };
  }, [items, criteria]);

  // Đăng ký chấm điểm
  const handleSaveInspection = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!classId) {
      setErrorMsg('Vui lòng chọn Chi đội bị chấm điểm.');
      return;
    }
    if (!inspectorClassId) {
      setErrorMsg('Vui lòng chọn Chi đội trực chấm (Sao Đỏ phụ trách).');
      return;
    }
    if (classId === inspectorClassId) {
      setErrorMsg('Một chi đội không thể tự chấm điểm chính mình.');
      return;
    }

    // Chuyển đổi trạng thái lưu trữ sang định dạng Schema
    const formattedItems: InspectionItem[] = (Object.entries(items) as [string, { count: number; note: string }][])
      .filter(([_, data]) => data.count > 0)
      .map(([critId, data]) => ({
        criterionId: critId,
        count: data.count,
        note: data.note.trim()
      }));

    onAddInspection({
      classId,
      inspectorClassId,
      date,
      week: activeWeek,
      items: formattedItems,
      totalDeduction: computedLiveScore.totalDeduction,
      totalBonus: computedLiveScore.totalBonus,
      finalScore: computedLiveScore.finalScore,
      note: generalNote.trim()
    });

    // Reset Form
    setClassId('');
    setInspectorClassId('');
    setItems({});
    setGeneralNote('');
    setSuccessMsg('Đã ghi nhận điểm chấm thi đua thành công!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div class="space-y-6">
      
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* PANEL TRÁI: Form chấm điểm thi đua (8/12 cột) */}
        <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          
          <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-indigo-50/10">
            <div class="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-blue-600" />
              <div>
                <h3 class="font-sans font-bold text-base text-slate-800">
                  Phiếu Chấm Điểm Sao Đỏ
                </h3>
                <p class="text-xs text-slate-400 font-medium">Nhập trực tuyến lỗi vi phạm nề nếp và thành tích học tập</p>
              </div>
            </div>
            
            {/* Live Score Counter Badge */}
            <div class="text-right">
              <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Điểm chấm nháp</span>
              <span class={`text-xl font-black ${
                computedLiveScore.finalScore >= 100 ? 'text-emerald-600' :
                computedLiveScore.finalScore >= 85 ? 'text-blue-600' : 'text-rose-600'
              }`}>
                {computedLiveScore.finalScore} <span class="text-xs text-slate-400 font-normal">điểm</span>
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveInspection} class="p-6 space-y-6">
            {errorMsg && (
              <div class="p-3 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div class="p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Khối khai báo thông tin hành chính */}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
              
              {/* Chọn lớp bị chấm */}
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Chi đội bị chấm:
                </label>
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer font-semibold text-slate-800"
                >
                  <option value="">-- Chọn Chi Đội --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Chọn lớp cờ đỏ trực */}
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Đội Sao Đỏ trực tuần:
                </label>
                <select
                  value={inspectorClassId}
                  onChange={(e) => setInspectorClassId(e.target.value)}
                  class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer font-semibold text-slate-800"
                >
                  <option value="">-- Chọn Chi Đội Trực --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Ngày chấm */}
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wider">
                  Ngày ghi nhận:
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  class="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold text-slate-800"
                />
              </div>

            </div>

            {/* Danh sách Tiêu chí chia theo tab/khối */}
            <div class="space-y-6">
              {(Object.entries(categorizedCriteria) as [string, Criterion[]][]).map(([catKey, critList]) => (
                <div key={catKey} class="space-y-3">
                  <h4 class="font-sans font-bold text-xs text-blue-700 uppercase tracking-widest border-b border-slate-100 pb-1.5">
                    {categoryLabels[catKey as keyof typeof categoryLabels]}
                  </h4>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {critList.map(crit => {
                      const itemVal = items[crit.id] || { count: 0, note: '' };
                      const hasCount = itemVal.count > 0;

                      return (
                        <div 
                          key={crit.id} 
                          class={`p-3 rounded-xl border transition-all-300 ${
                            hasCount 
                              ? 'bg-blue-50/30 border-blue-200 shadow-sm' 
                              : 'bg-white border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <div class="flex items-start justify-between gap-2">
                            <div>
                              <p class="text-xs font-bold text-slate-800 leading-tight">{crit.name}</p>
                              <span class={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mt-1.5 ${
                                crit.points < 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                              }`}>
                                {crit.points < 0 ? `${crit.points}đ` : `+${crit.points}đ`}
                              </span>
                            </div>

                            {/* Bộ đếm và nút */}
                            <div class="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg p-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleUpdateCount(crit.id, -1)}
                                class="p-1 text-slate-500 hover:bg-slate-200 rounded"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span class="text-xs font-mono font-bold w-5 text-center text-slate-800">
                                {itemVal.count}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateCount(crit.id, 1)}
                                class="p-1 text-slate-500 hover:bg-slate-200 rounded"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Ô nhập ghi chú cá nhân khi phát hiện vi phạm */}
                          {hasCount && (
                            <input
                              type="text"
                              value={itemVal.note}
                              onChange={(e) => handleUpdateNote(crit.id, e.target.value)}
                              placeholder="Nhập tên học sinh vi phạm hoặc chi tiết..."
                              class="w-full mt-2.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Ghi chú chung của Liên đội */}
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Ghi chú chung / Nhận xét tổng hợp buổi trực:
              </label>
              <textarea
                value={generalNote}
                onChange={(e) => setGeneralNote(e.target.value)}
                placeholder="Ví dụ: Giờ ra chơi hành lang tầng 2 còn hơi ồn ào, lớp trực nhật đã quét sạch sẽ..."
                rows={2}
                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
              />
            </div>

            {/* Nút lưu */}
            <div class="border-t border-slate-100 pt-4 flex items-center justify-between">
              <div class="text-xs text-slate-500 font-medium">
                Hãy kiểm tra kỹ thông tin lớp học trước khi lưu sổ trực tuần.
              </div>
              <button
                type="submit"
                class="bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold py-3 px-5 rounded-xl shadow-md transition-colors"
              >
                Lưu phiếu chấm điểm
              </button>
            </div>

          </form>
        </div>

        {/* PANEL PHẢI: Lịch sử chấm điểm tuần (4/12 cột) */}
        <div class="lg:col-span-4 space-y-6">
          
          {/* Box Thống kê Đội ngũ Sao đỏ */}
          <div class="bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white rounded-2xl p-5 shadow-sm">
            <div class="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-200" />
              <h4 class="font-sans font-bold text-sm">Góc Đội Viên Cờ Đỏ</h4>
            </div>
            <p class="text-xs text-indigo-100 mt-2 leading-relaxed font-medium">
              Bạn đang làm nhiệm vụ giám sát thi đua tuần. Hãy thực hiện đúng quyền hạn một cách công bằng, ghi sổ trung thực để các chi đội cải thiện văn hóa học đường.
            </p>
            <div class="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-indigo-200">
              <span>Đội cờ đỏ:</span>
              <span class="font-bold text-white">40 Đội viên</span>
            </div>
          </div>

          {/* Sổ ghi chép thi đua gần nhất */}
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div class="p-5 border-b border-slate-100">
              <h4 class="font-sans font-bold text-sm text-slate-800">
                Nhật Ký Chấm Điểm Tuần {activeWeek}
              </h4>
              <p class="text-xs text-slate-400 mt-0.5">Sắp xếp theo thứ tự mới nộp đến cũ hơn</p>
            </div>

            {sortedInspections.length === 0 ? (
              <div class="p-10 text-center text-slate-400 space-y-2">
                <AlertCircle className="w-10 h-10 mx-auto text-slate-300" />
                <p class="text-xs font-medium">Chưa có bản ghi chấm thi đua nào trong Tuần {activeWeek}.</p>
              </div>
            ) : (
              <div class="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {sortedInspections.map((ins) => {
                  const targetCls = classes.find(c => c.id === ins.classId);
                  const inspectorCls = classes.find(c => c.id === ins.inspectorClassId);
                  
                  return (
                    <div key={ins.id} class="p-4 space-y-2 hover:bg-slate-50/30 transition-colors">
                      <div class="flex items-start justify-between">
                        <div>
                          <p class="text-xs font-bold text-slate-900">
                            {targetCls ? targetCls.name : 'Chi đội không rõ'}
                          </p>
                          <p class="text-[10px] text-slate-400 font-mono mt-0.5">
                            {ins.date} • Tuần {ins.week}
                          </p>
                        </div>
                        <span class={`text-xs font-black px-2 py-1 rounded ${
                          ins.finalScore >= 100 ? 'bg-emerald-50 text-emerald-700' :
                          ins.finalScore >= 85 ? 'bg-blue-50 text-blue-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {ins.finalScore}đ
                        </span>
                      </div>

                      {/* Chi tiết lỗi */}
                      {ins.items.length > 0 ? (
                        <div class="bg-slate-50/70 rounded-lg p-2 space-y-1">
                          {ins.items.map((it, idx) => {
                            const crit = criteria.find(c => c.id === it.criterionId);
                            return (
                              <div key={idx} class="text-[10px] text-slate-600 flex justify-between gap-1">
                                <span class="font-medium shrink-0">• {crit?.name || 'Tiêu chí'}:</span>
                                <span class="font-bold text-slate-800 text-right">{it.count} lần ({it.note || 'Không ghi chú'})</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p class="text-[10px] text-emerald-600 font-bold">✨ Lớp đạt nề nếp tuyệt đối, 100 điểm!</p>
                      )}

                      {ins.note && (
                        <p class="text-[10px] text-slate-400 italic">
                          " {ins.note} "
                        </p>
                      )}

                      <div class="flex items-center justify-between pt-1 border-t border-slate-50">
                        <span class="text-[9px] text-slate-400">
                          Sao đỏ: {inspectorCls ? inspectorCls.name : 'Đội cờ đỏ'}
                        </span>
                        
                        <button
                          onClick={() => onDeleteInspection(ins.id)}
                          class="text-[10px] font-bold text-rose-600 hover:underline flex items-center gap-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hủy ghi nhận</span>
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

    </div>
  );
}
