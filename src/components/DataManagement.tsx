import React, { useState, useRef } from 'react';
import { Download, Upload, Save, Calendar, Users, Edit, RefreshCw, School } from 'lucide-react';
import { AppData, ClassItem, SchoolWeek } from '../types';

interface DataManagementProps {
  appData: AppData;
  onUpdateAppData: (newData: Partial<AppData>) => void;
}

export default function DataManagement({ appData, onUpdateAppData }: DataManagementProps) {
  const [activeSubTab, setActiveSubTab] = useState<'classes' | 'students' | 'weeks'>('classes');
  
  // State for Weeks
  const [weeksData, setWeeksData] = useState<SchoolWeek[]>(appData.schoolWeeks);
  const [baseStartDate, setBaseStartDate] = useState(appData.schoolWeeks[0]?.startDate || '');

  // State for Students
  const [selectedClassId, setSelectedClassId] = useState<string>(appData.classes[0]?.id || '');
  const [studentsText, setStudentsText] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // === XỬ LÝ TUẦN HỌC ===
  const handleAutoGenerateWeeks = () => {
    if (!baseStartDate) return;
    const newWeeks = Array.from({ length: 36 }, (_, i) => {
      const sDate = new Date(baseStartDate);
      sDate.setDate(sDate.getDate() + i * 7);
      const eDate = new Date(sDate);
      eDate.setDate(eDate.getDate() + 6);

      const formatTime = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      };

      return {
        week: i + 1,
        startDate: formatTime(sDate),
        endDate: formatTime(eDate)
      };
    });
    setWeeksData(newWeeks);
  };

  const handleWeekChange = (index: number, field: 'startDate' | 'endDate', value: string) => {
    const updated = [...weeksData];
    updated[index] = { ...updated[index], [field]: value };
    setWeeksData(updated);
  };

  const saveWeeks = () => {
    onUpdateAppData({ schoolWeeks: weeksData });
    alert('Đã lưu cấu hình tuần học thành công!');
  };

  // === XỬ LÝ DANH SÁCH LỚP ===
  const exportClassesCSV = () => {
    const header = "ID Lớp,Tên Lớp,Khối,Giáo viên chủ nhiệm\n";
    const rows = appData.classes.map(c => `${c.id},${c.name},${c.grade},${c.teacher}`).join("\n");
    const blob = new Blob(["\ufeff" + header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "danh_sach_lop.csv";
    link.click();
  };

  const importClassesCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim() !== '');
      if (lines.length <= 1) return; // Bỏ qua header

      const newClasses = [...appData.classes];
      
      for (let i = 1; i < lines.length; i++) {
        const [id, name, grade, teacher] = lines[i].split(',').map(s => s?.trim());
        if (!id || !name) continue;

        const existingIndex = newClasses.findIndex(c => c.id === id);
        if (existingIndex >= 0) {
          newClasses[existingIndex] = { ...newClasses[existingIndex], name, grade: Number(grade) || 6, teacher: teacher || '' };
        } else {
          newClasses.push({
            id, name, grade: Number(grade) || 6, teacher: teacher || '', saoDoMembers: [], students: []
          });
        }
      }
      onUpdateAppData({ classes: newClasses });
      alert('Đã cập nhật danh sách lớp từ CSV!');
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  // === XỬ LÝ HỌC SINH ===
  const handleSelectClass = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cid = e.target.value;
    setSelectedClassId(cid);
    const cls = appData.classes.find(c => c.id === cid);
    if (cls) {
      setStudentsText((cls.students || []).join('\n'));
    }
  };

  const saveStudents = () => {
    if (!selectedClassId) return;
    const studentList = studentsText.split('\n').map(s => s.trim()).filter(s => s !== '');
    
    const updatedClasses = appData.classes.map(c => {
      if (c.id === selectedClassId) {
        return { ...c, students: studentList };
      }
      return c;
    });

    onUpdateAppData({ classes: updatedClasses });
    alert('Đã lưu danh sách học sinh thành công!');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mt-6">
      <h3 className="font-sans font-bold text-base text-slate-800 mb-4 border-b border-slate-50 pb-3">Quản lý Dữ liệu Mở rộng</h3>
      
      {/* Menu Sub-tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-100 pb-2">
        <button
          onClick={() => setActiveSubTab('classes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all-300 ${activeSubTab === 'classes' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <School className="w-4 h-4" /> Danh sách Lớp & GVCN
        </button>
        <button
          onClick={() => {
            setActiveSubTab('students');
            const cls = appData.classes.find(c => c.id === selectedClassId);
            if (cls) setStudentsText((cls.students || []).join('\n'));
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all-300 ${activeSubTab === 'students' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Users className="w-4 h-4" /> Danh sách Học sinh
        </button>
        <button
          onClick={() => setActiveSubTab('weeks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all-300 ${activeSubTab === 'weeks' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Calendar className="w-4 h-4" /> Cấu hình Tuần học (1-36)
        </button>
      </div>

      {/* Tab Nội dung */}
      <div className="space-y-4">
        
        {/* TAB: CLASSES */}
        {activeSubTab === 'classes' && (
          <div>
            <p className="text-xs text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
              Sử dụng file CSV để xuất và nhập nhanh danh sách Lớp học và Giáo viên chủ nhiệm. Giữ nguyên ID Lớp để cập nhật, thêm ID mới để tạo lớp.
            </p>
            <div className="flex gap-3 mb-6">
              <button onClick={exportClassesCSV} className="flex items-center gap-2 bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors">
                <Download className="w-4 h-4" /> Xuất CSV
              </button>
              <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 border border-slate-300 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">
                <Upload className="w-4 h-4" /> Nhập CSV
              </button>
              <input ref={fileInputRef} type="file" accept=".csv" onChange={importClassesCSV} className="hidden" />
            </div>

            <div className="max-h-[300px] overflow-y-auto pr-2">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="text-xs text-slate-400 uppercase bg-slate-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 rounded-tl-lg">ID</th>
                    <th className="px-4 py-2">Tên Lớp</th>
                    <th className="px-4 py-2">Khối</th>
                    <th className="px-4 py-2 rounded-tr-lg">Giáo Viên Chủ Nhiệm</th>
                  </tr>
                </thead>
                <tbody>
                  {appData.classes.map(cls => (
                    <tr key={cls.id} className="border-b border-slate-50">
                      <td className="px-4 py-2 font-mono">{cls.id}</td>
                      <td className="px-4 py-2 font-bold text-slate-800">{cls.name}</td>
                      <td className="px-4 py-2">{cls.grade}</td>
                      <td className="px-4 py-2">{cls.teacher}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: STUDENTS */}
        {activeSubTab === 'students' && (
          <div>
            <p className="text-xs text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
              Quản lý danh sách học sinh của từng lớp. Mỗi dòng là một tên học sinh. Có thể copy paste trực tiếp từ Excel hoặc Word vào ô văn bản bên dưới.
            </p>
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-700 mb-1">Chọn lớp:</label>
              <select value={selectedClassId} onChange={handleSelectClass} className="w-full sm:w-64 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500">
                {appData.classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-700 mb-1">Danh sách Học sinh (mỗi học sinh 1 dòng):</label>
              <textarea 
                value={studentsText} 
                onChange={(e) => setStudentsText(e.target.value)}
                className="w-full h-64 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="Nguyễn Văn A&#10;Trần Thị B&#10;..."
              />
            </div>
            
            <button onClick={saveStudents} className="flex items-center gap-2 bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              <Save className="w-4 h-4" /> Lưu danh sách
            </button>
          </div>
        )}

        {/* TAB: WEEKS */}
        {activeSubTab === 'weeks' && (
          <div>
            <p className="text-xs text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
              Thiết lập ngày tháng cho 36 tuần học. Có thể chọn "Ngày bắt đầu tuần 1" để sinh tự động, sau đó sửa tay những tuần bị lùi lịch (do nghỉ lễ, Tết...).
            </p>
            
            <div className="flex items-end gap-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ngày bắt đầu tuần 1:</label>
                <input 
                  type="date" 
                  value={baseStartDate} 
                  onChange={(e) => setBaseStartDate(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <button onClick={handleAutoGenerateWeeks} className="flex items-center gap-2 bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors">
                <RefreshCw className="w-4 h-4" /> Tự động tạo 36 Tuần
              </button>
            </div>

            <div className="max-h-[300px] overflow-y-auto pr-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-4">
              {weeksData.map((w, idx) => (
                <div key={w.week} className="border border-slate-200 p-3 rounded-xl bg-white shadow-sm">
                  <div className="text-xs font-bold text-blue-600 mb-2">Tuần {w.week}</div>
                  <div className="flex items-center justify-between text-xs gap-2">
                    <input 
                      type="date" 
                      value={w.startDate}
                      onChange={(e) => handleWeekChange(idx, 'startDate', e.target.value)}
                      className="w-full border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-blue-500 text-[11px]"
                    />
                    <span className="text-slate-400">-</span>
                    <input 
                      type="date" 
                      value={w.endDate}
                      onChange={(e) => handleWeekChange(idx, 'endDate', e.target.value)}
                      className="w-full border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-blue-500 text-[11px]"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button onClick={saveWeeks} className="flex items-center gap-2 bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              <Save className="w-4 h-4" /> Lưu cấu hình tuần
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
