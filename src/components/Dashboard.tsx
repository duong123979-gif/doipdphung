import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend 
} from 'recharts';
import { 
  Award as AwardIcon, ArrowUpRight, ArrowDownRight, ClipboardList, 
  Sparkles as SparklesIcon, FileSpreadsheet, Printer 
} from 'lucide-react';
import { ClassItem, Criterion, InspectionRecord, MovementRecord, RosterItem } from '../types';

interface DashboardProps {
  classes: ClassItem[];
  criteria: Criterion[];
  inspections: InspectionRecord[];
  movements: MovementRecord[];
  activeWeek: number;
  onNavigateToAI: (initialPrompt: string) => void;
}

type PeriodType = 'week' | 'month' | 'semester';

export default function Dashboard({ 
  classes, criteria, inspections, movements, activeWeek, onNavigateToAI 
}: DashboardProps) {
  const [period, setPeriod] = useState<PeriodType>('week');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  // Lấy bản đồ tiêu chí để tra cứu nhanh điểm số
  const criteriaMap = useMemo(() => {
    return new Map(criteria.map(c => [c.id, c]));
  }, [criteria]);

  // Tính toán bảng điểm chi tiết cho từng lớp
  const classStats = useMemo(() => {
    return classes.map(cls => {
      // 1. Lọc bản ghi kiểm tra theo giai đoạn
      const filteredInspections = inspections.filter(ins => {
        if (ins.classId !== cls.id) return false;
        if (period === 'week') {
          return ins.week === activeWeek;
        } else if (period === 'month') {
          // Coi tuần 1-4 là Tháng 1, 5-8 là Tháng 2, còn lại là Tháng 3
          const currentMonth = activeWeek <= 4 ? 1 : activeWeek <= 8 ? 2 : 3;
          const insMonth = ins.week <= 4 ? 1 : ins.week <= 8 ? 2 : 3;
          return insMonth === currentMonth;
        }
        return true; // semester: toàn bộ
      });

      // 2. Lọc bản ghi phong trào theo giai đoạn
      const filteredMovements = movements.filter(mov => {
        if (mov.classId !== cls.id) return false;
        if (period === 'week') {
          // Tính sơ bộ phong trào theo tuần (ví dụ dựa trên ngày hoặc để đơn giản ta gán phong trào cho tuần gần nhất)
          // Ta lọc phong trào trong vòng 7 ngày của ngày được chọn hoặc toàn bộ nếu chọn học kỳ
          // Để nhất quán, các bản ghi thi đua phong trào có lưu date, ta so sánh tuần
          // Ở đây ta quy đổi ngày sang tuần học của bản ghi thi đua, tuần 1 từ 2026-06-22 đến 2026-06-28
          const date = new Date(mov.date);
          const baseDate = new Date('2026-06-22');
          const diffDays = Math.floor((date.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
          const calculatedWeek = Math.floor(diffDays / 7) + 1;
          
          return calculatedWeek === activeWeek;
        } else if (period === 'month') {
          const date = new Date(mov.date);
          const baseDate = new Date('2026-06-22');
          const diffDays = Math.floor((date.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
          const calculatedWeek = Math.floor(diffDays / 7) + 1;
          const currentMonth = activeWeek <= 4 ? 1 : activeWeek <= 8 ? 2 : 3;
          const movMonth = calculatedWeek <= 4 ? 1 : calculatedWeek <= 8 ? 2 : 3;
          return movMonth === currentMonth;
        }
        return true;
      });

      // 3. Tính điểm trừ và điểm cộng từ chấm điểm nề nếp
      let deductions = 0;
      let inspectionBonuses = 0;
      let totalInfractions = 0;

      filteredInspections.forEach(rec => {
        rec.items.forEach(item => {
          const crit = criteriaMap.get(item.criterionId);
          if (crit) {
            if (crit.points < 0) {
              deductions += Math.abs(crit.points) * item.count;
              totalInfractions += item.count;
            } else {
              inspectionBonuses += crit.points * item.count;
            }
          }
        });
      });

      // 4. Tính điểm phong trào
      let movementBonus = 0;
      let movementPenalty = 0;

      filteredMovements.forEach(mov => {
        if (mov.type === 'bonus') {
          movementBonus += mov.points;
        } else {
          movementPenalty += Math.abs(mov.points);
        }
      });

      // Xuất phát điểm mặc định là 100 điểm cho mỗi tuần/tháng/học kỳ
      // (Nếu học kỳ thì tính điểm trung bình tuần hoặc cộng dồn, ở đây Liên đội tính xuất phát 100 rồi cộng/trừ dồn)
      const baseScore = 100;
      const finalScore = baseScore - deductions + inspectionBonuses + movementBonus - movementPenalty;

      return {
        id: cls.id,
        name: cls.name,
        grade: cls.grade,
        teacher: cls.teacher,
        deductions,
        inspectionBonuses,
        movementBonus,
        movementPenalty,
        totalInfractions,
        finalScore
      };
    }).sort((a, b) => b.finalScore - a.finalScore); // Sắp xếp giảm dần theo điểm cuối cùng
  }, [classes, inspections, movements, period, activeWeek, criteriaMap]);

  // Tìm lớp dẫn đầu, lớp đứng cuối và thống kê chung
  const metrics = useMemo(() => {
    if (classStats.length === 0) return { leader: '-', average: 0, totalErrors: 0 };
    const leader = classStats[0]?.name || '-';
    const totalErrors = classStats.reduce((sum, item) => sum + item.totalInfractions, 0);
    const sumScores = classStats.reduce((sum, item) => sum + item.finalScore, 0);
    const average = Math.round(sumScores / classStats.length);

    return { leader, average, totalErrors };
  }, [classStats]);

  // Biểu đồ xếp hạng Recharts
  const chartData = useMemo(() => {
    return classStats.map(item => ({
      name: item.name.replace('Chi đội ', ''),
      'Điểm số': item.finalScore,
      'Lỗi vi phạm': item.totalInfractions
    }));
  }, [classStats]);

  // Dữ liệu biểu đồ đường tiến trình qua các tuần (Ví dụ cho 4 tuần gần nhất)
  const lineChartData = useMemo(() => {
    const weeks = [1, 2, 3, 4];
    return weeks.map(wk => {
      const weekScores: any = { weekName: `Tuần ${wk}` };
      classes.forEach(cls => {
        // Tính điểm cho lớp cls tại tuần wk
        const wkIns = inspections.filter(ins => ins.classId === cls.id && ins.week === wk);
        const wkMov = movements.filter(mov => {
          if (mov.classId !== cls.id) return false;
          const date = new Date(mov.date);
          const baseDate = new Date('2026-06-22');
          const diffDays = Math.floor((date.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
          const calculatedWeek = Math.floor(diffDays / 7) + 1;
          return calculatedWeek === wk;
        });

        let deductions = 0;
        let bonuses = 0;
        wkIns.forEach(rec => {
          rec.items.forEach(item => {
            const crit = criteriaMap.get(item.criterionId);
            if (crit) {
              if (crit.points < 0) deductions += Math.abs(crit.points) * item.count;
              else bonuses += crit.points * item.count;
            }
          });
        });

        let movBonus = 0;
        let movPenalty = 0;
        wkMov.forEach(m => {
          if (m.type === 'bonus') movBonus += m.points;
          else movPenalty += Math.abs(m.points);
        });

        weekScores[cls.name.replace('Chi đội ', '')] = 100 - deductions + bonuses + movBonus - movPenalty;
      });
      return weekScores;
    });
  }, [classes, inspections, movements, criteriaMap]);

  // Xuất file CSV báo cáo thi đua
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Thêm BOM để hiển thị đúng tiếng Việt trong Excel
    csvContent += "Xếp hạng,Chi đội,Giáo viên chủ nhiệm,Điểm nề nếp trừ,Điểm hoa điểm tốt,Điểm phong trào (+),Điểm phong trào (-),Tổng lỗi vi phạm,Tổng điểm thi đua\n";
    
    classStats.forEach((row, idx) => {
      csvContent += `${idx + 1},${row.name},${row.teacher},${row.deductions},${row.inspectionBonuses},${row.movementBonus},${row.movementPenalty},${row.totalInfractions},${row.finalScore}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const filename = `bao_cao_thi_dua_tuan_${activeWeek}_${period}.csv`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Kích hoạt in bản báo cáo (Trực tiếp sang PDF qua trình duyệt)
  const handlePrint = () => {
    window.print();
  };

  // Tạo đề xuất gọi trợ lý AI phân tích nhanh tình hình lớp học
  const handleAskAIAnalysis = () => {
    const periodText = period === 'week' ? `Tuần ${activeWeek}` : period === 'month' ? `Tháng (giai đoạn quanh Tuần ${activeWeek})` : "Cả Học kỳ I";
    const rankingSummary = classStats.map((row, idx) => {
      return `${idx + 1}. ${row.name} (GVCN: ${row.teacher}): Điểm: ${row.finalScore}, Tổng lỗi vi phạm nề nếp: ${row.totalInfractions}, Điểm cộng phong trào: ${row.movementBonus}, Điểm trừ phong trào: ${row.movementPenalty}`;
    }).join("\n");

    const prompt = `Dưới đây là bảng xếp hạng thi đua của các lớp trong Liên đội THCS ở giai đoạn **${periodText}**:\n\n${rankingSummary}\n\nVới vai trò là Giáo viên Tổng phụ trách Đội dày dặn kinh nghiệm, hãy:\n1. Phân tích, nhận xét nhanh về phong độ nề nếp và học tập của các Chi đội dẫn đầu và các Chi đội xếp cuối bảng.\n2. Phát hiện các vấn đề nổi cộm (ví dụ lớp có quá nhiều lỗi vi phạm).\n3. Đề xuất 3 giải pháp cụ thể giúp các chi đội yếu cải thiện điểm số và đề xuất 1 hoạt động phong trào Đội hấp dẫn để kích thích thi đua trong tuần tới.`;
    
    onNavigateToAI(prompt);
  };

  return (
    <div class="space-y-6">
      
      {/* Filters & Actions bar */}
      <div class="no-print flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        
        {/* Period Selector */}
        <div class="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setPeriod('week')}
            class={`px-4 py-2 rounded-lg text-xs font-bold transition-all-300 ${
              period === 'week' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tuần {activeWeek}
          </button>
          <button
            onClick={() => setPeriod('month')}
            class={`px-4 py-2 rounded-lg text-xs font-bold transition-all-300 ${
              period === 'month' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tháng thi đua
          </button>
          <button
            onClick={() => setPeriod('semester')}
            class={`px-4 py-2 rounded-lg text-xs font-bold transition-all-300 ${
              period === 'semester' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cả Học kỳ I
          </button>
        </div>

        {/* Action Buttons */}
        <div class="flex flex-wrap gap-2">
          
          {/* Ask Gemini AI Analysis */}
          <button
            onClick={handleAskAIAnalysis}
            class="flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-100 px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors"
          >
            <SparklesIcon className="w-4 h-4 text-blue-600 fill-blue-100" />
            <span>AI Phân tích thi đua</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            class="flex items-center gap-1.5 bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-600" />
            <span>Xuất Excel/CSV</span>
          </button>

          {/* Export PDF (Print) */}
          <button
            onClick={handlePrint}
            class="flex items-center gap-1.5 bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>In / Xuất PDF</span>
          </button>

        </div>
      </div>

      {/* Metrics Banner */}
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Leading Class Card */}
        <div class="bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-2xl p-5 text-white shadow-md shadow-blue-100 flex items-center justify-between">
          <div>
            <span class="text-white/80 text-xs font-medium uppercase tracking-wider block">Chi đội dẫn đầu</span>
            <span class="text-2xl font-extrabold mt-1 block">{metrics.leader}</span>
            <span class="text-xs text-white/90 mt-2 block font-medium">Phong độ xuất sắc nhất</span>
          </div>
          <div class="bg-white/10 p-3 rounded-2xl">
            <AwardIcon className="w-8 h-8 text-amber-300 fill-amber-300" />
          </div>
        </div>

        {/* Average Score Card */}
        <div class="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span class="text-slate-500 text-xs font-bold uppercase tracking-wider block">Điểm TB Liên đội</span>
            <span class="text-2xl font-black text-slate-800 mt-1 block">{metrics.average} <span class="text-xs text-slate-400 font-normal">/ 100</span></span>
            <div class="flex items-center gap-1.5 mt-2 text-xs text-emerald-600 font-semibold">
              <ArrowUpRight className="w-4 h-4" />
              <span>Duy trì nề nếp tốt</span>
            </div>
          </div>
          <div class="bg-emerald-50 p-3 rounded-2xl">
            <ClipboardList className="w-8 h-8 text-emerald-500" />
          </div>
        </div>

        {/* Total infractions Card */}
        <div class="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span class="text-slate-500 text-xs font-bold uppercase tracking-wider block">Tổng lỗi nề nếp</span>
            <span class="text-2xl font-black text-slate-800 mt-1 block">{metrics.totalErrors} <span class="text-xs text-slate-400 font-normal">lần</span></span>
            <div class="flex items-center gap-1.5 mt-2 text-xs text-amber-600 font-semibold">
              <ArrowDownRight className="w-4 h-4" />
              <span>Chủ yếu lỗi đi học muộn</span>
            </div>
          </div>
          <div class="bg-amber-50 p-3 rounded-2xl">
            <ClipboardList className="w-8 h-8 text-amber-500" />
          </div>
        </div>

      </div>

      {/* Leaderboard Table (Print Compatible) */}
      <div class="print-card bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="font-sans font-bold text-base text-slate-800">
              BẢNG XẾP HẠNG THI ĐUA LIÊN ĐỘI
            </h3>
            <p class="text-slate-400 text-xs mt-0.5 font-medium">
              Số liệu tổng hợp: {period === 'week' ? `Tuần thứ ${activeWeek}` : period === 'month' ? `Tháng thi đua hiện tại` : `Học kỳ I`}
            </p>
          </div>
          <span class="text-xs bg-blue-50 text-blue-700 font-bold px-3 py-1.5 rounded-lg border border-blue-100">
            Xuất phát: 100đ
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th class="px-5 py-3 w-16 text-center">Hạng</th>
                <th class="px-5 py-3">Chi đội</th>
                <th class="px-5 py-3">Giáo viên chủ nhiệm</th>
                <th class="px-5 py-3 text-center">Nề nếp trừ</th>
                <th class="px-5 py-3 text-center">Hoa điểm tốt</th>
                <th class="px-5 py-3 text-center">Phong trào (+)</th>
                <th class="px-5 py-3 text-center">Phong trào (-)</th>
                <th class="px-5 py-3 text-center">Tổng vi phạm</th>
                <th class="px-5 py-3 text-center font-bold text-blue-600">Tổng điểm</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700 text-xs">
              {classStats.map((row, idx) => {
                const isTop3 = idx < 3;
                return (
                  <tr key={row.id} class="hover:bg-slate-50/50 transition-colors">
                    <td class="px-5 py-3.5 text-center font-bold">
                      {isTop3 ? (
                        <span class={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-extrabold ${
                          idx === 0 ? 'bg-amber-100 text-amber-700' :
                          idx === 1 ? 'bg-slate-200 text-slate-700' :
                          'bg-amber-50 text-amber-800'
                        }`}>
                          {idx + 1}
                        </span>
                      ) : (
                        idx + 1
                      )}
                    </td>
                    <td class="px-5 py-3.5 font-bold text-slate-900">{row.name}</td>
                    <td class="px-5 py-3.5 font-medium text-slate-500">{row.teacher}</td>
                    <td class="px-5 py-3.5 text-center font-semibold text-rose-600">-{row.deductions}đ</td>
                    <td class="px-5 py-3.5 text-center font-semibold text-emerald-600">+{row.inspectionBonuses}đ</td>
                    <td class="px-5 py-3.5 text-center font-semibold text-blue-600">+{row.movementBonus}đ</td>
                    <td class="px-5 py-3.5 text-center font-semibold text-rose-500">-{row.movementPenalty}đ</td>
                    <td class="px-5 py-3.5 text-center">
                      <span class={`inline-block px-2 py-1 rounded font-mono font-medium ${
                        row.totalInfractions > 5 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'
                      }`}>
                        {row.totalInfractions}
                      </span>
                    </td>
                    <td class="px-5 py-3.5 text-center font-black text-sm text-blue-700 bg-blue-50/30">
                      {row.finalScore}đ
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visual Charts section */}
      <div class="no-print grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Chart: Class ranking */}
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div class="mb-4">
            <h4 class="font-sans font-bold text-sm text-slate-800">Xếp hạng điểm thi đua tổng thể</h4>
            <p class="text-xs text-slate-400 mt-0.5">So sánh điểm số cuối cùng giữa các chi đội trong kỳ</p>
          </div>
          <div class="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis domain={[50, 130]} stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} 
                  labelClassName="font-bold text-xs"
                />
                <Bar dataKey="Điểm số" fill="url(#colorPoints)" radius={[4, 4, 0, 0]}>
                  <defs>
                    <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart: Progression over weeks */}
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h4 class="font-sans font-bold text-sm text-slate-800">Xu hướng thi đua qua các tuần</h4>
              <p class="text-xs text-slate-400 mt-0.5">Biểu đồ tiến trình biến động điểm thi đua qua các tuần học</p>
            </div>
            
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              class="bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold py-1 px-2.5 text-slate-600 focus:outline-none"
            >
              <option value="all">Tất cả các lớp</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div class="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={lineChartData}
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="weekName" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis domain={[50, 130]} stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                
                {selectedClassId === 'all' ? (
                  classes.slice(0, 4).map((cls, idx) => {
                    const colors = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'];
                    const shortName = cls.name.replace('Chi đội ', '');
                    return (
                      <Line 
                        key={cls.id} 
                        type="monotone" 
                        dataKey={shortName} 
                        stroke={colors[idx % colors.length]} 
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    );
                  })
                ) : (
                  <Line 
                    type="monotone" 
                    dataKey={classes.find(c => c.id === selectedClassId)?.name.replace('Chi đội ', '') || ''} 
                    stroke="#2563eb" 
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
