import React, { useRef, useState } from 'react';
import { Settings, Save, RefreshCw, Download, Upload, AlertCircle, CheckCircle2, ShieldAlert, Trash2 } from 'lucide-react';
import { AppData, AppSettings } from '../types';

import DataManagement from './DataManagement';

interface SettingsPanelProps {
  appData: AppData;
  settings: AppSettings;
  onChangeSettings: (settings: AppSettings) => void;
  onImportData: (data: AppData) => void;
  onResetData: () => void;
  onUpdateAppData: (newData: Partial<AppData>) => void;
}

export default function SettingsPanel({
  appData, settings, onChangeSettings, onImportData, onResetData, onUpdateAppData
}: SettingsPanelProps) {
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Xuất dữ liệu ra JSON (Export)
  const handleExportData = () => {
    try {
      const dataStr = JSON.stringify(appData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `quan_ly_cong_tac_doi_backup_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      setSuccessMsg('Đã xuất tập tin lưu trữ JSON thành công!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Gặp lỗi khi đóng gói dữ liệu JSON.');
    }
  };

  // 2. Nhập dữ liệu từ JSON file (Import)
  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    setSuccessMsg('');
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        
        // Kiểm tra tính đầy đủ của schema JSON backup
        if (!json.classes || !json.criteria || !json.inspections || !json.movements || !json.settings) {
          setErrorMsg('Tập tin JSON không khớp cấu trúc cơ sở dữ liệu của ứng dụng Quản lý công tác Đội THCS.');
          return;
        }

        onImportData(json as AppData);
        setSuccessMsg('Khôi phục và đồng bộ toàn bộ dữ liệu từ file JSON thành công!');
        setTimeout(() => setSuccessMsg(''), 4000);
        
        // Reset file input
        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch (err) {
        setErrorMsg('Lỗi định dạng tập tin JSON. Vui lòng kiểm tra lại cấu trúc file.');
      }
    };
    reader.readAsText(file);
  };

  // 3. Đặt lại dữ liệu gốc
  const handleConfirmReset = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sạch toàn bộ các chấm điểm mới và đặt lại hệ thống về trạng thái ban đầu (dữ liệu mẫu chuẩn) không?')) {
      onResetData();
      setSuccessMsg('Hệ thống đã được khôi phục về trạng thái dữ liệu mẫu mặc định!');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* TRÁI: Quản trị thông số settings và sao lưu khôi phục (7/12 cột) */}
      <div class="lg:col-span-7 space-y-6">
        
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
          <div class="flex items-center gap-2 border-b border-slate-50 pb-3">
            <Settings className="w-5 h-5 text-blue-600" />
            <div>
              <h3 class="font-sans font-bold text-base text-slate-800">Cấu Hình & Quản Trị Hệ Thống</h3>
              <p class="text-xs text-slate-400 font-medium">Bảo mật, sao lưu, phục hồi và tùy chọn âm thanh tự động</p>
            </div>
          </div>

          {errorMsg && (
            <div class="p-3 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div class="p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Thiết lập tiện ích nhanh */}
          <div class="space-y-4">
            <h4 class="font-sans font-bold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-1.5">
              Tùy chọn hoạt động
            </h4>

            {/* Bật âm thanh */}
            <div class="flex items-center justify-between py-1.5">
              <div>
                <p class="text-xs font-bold text-slate-800">Hiệu ứng âm thanh thông báo</p>
                <p class="text-[10px] text-slate-400 font-medium">Phát âm thanh nhỏ khi lưu chấm điểm thành công hoặc trả lời trắc nghiệm.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => onChangeSettings({ ...settings, soundEnabled: e.target.checked })}
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Tự động lưu */}
            <div class="flex items-center justify-between py-1.5">
              <div>
                <p class="text-xs font-bold text-slate-800">Tự động đồng bộ LocalStorage</p>
                <p class="text-[10px] text-slate-400 font-medium">Lưu trữ tự động mọi thay đổi vào bộ nhớ đệm trình duyệt ngay lập tức.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={(e) => onChangeSettings({ ...settings, autoSave: e.target.checked })}
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {/* KHỐI SAO LƯU & PHỤC HỒI (BACKUP & RESTORE) */}
          <div class="space-y-4 pt-4 border-t border-slate-50">
            <h4 class="font-sans font-bold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-1.5">
              Sao lưu & Khôi phục (JSON Database)
            </h4>

            <p class="text-xs text-slate-600 leading-relaxed font-medium bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              Vì toàn bộ dữ liệu được lưu trữ trực tiếp trong bộ nhớ cục bộ (LocalStorage) của trình duyệt của bạn, dữ liệu có thể bị xóa nếu bạn dọn dẹp cache. Hãy tải bản lưu trữ JSON thường xuyên để không bị mất thông tin.
            </p>

            <div class="flex flex-wrap gap-3">
              {/* Nút Export JSON */}
              <button
                onClick={handleExportData}
                class="flex items-center gap-1.5 bg-blue-600 text-white font-sans text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Xuất dữ liệu (.JSON)</span>
              </button>

              {/* Nút Import JSON */}
              <button
                onClick={() => fileInputRef.current?.click()}
                class="flex items-center gap-1.5 bg-slate-50 text-slate-700 border border-slate-200 font-sans text-xs font-bold py-2.5 px-4 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Nhập file dữ liệu (.JSON)</span>
              </button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFileChange}
                class="hidden"
              />
            </div>
          </div>

          {/* ĐẶT LẠI HỆ THỐNG */}
          <div class="space-y-4 pt-4 border-t border-slate-50">
            <h4 class="font-sans font-bold text-xs text-rose-500 uppercase tracking-widest border-b border-slate-50 pb-1.5">
              Vùng nguy hiểm
            </h4>

            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-rose-50 border border-rose-100 rounded-xl">
              <div>
                <p class="text-xs font-bold text-rose-950">Đặt lại toàn bộ dữ liệu gốc</p>
                <p class="text-[10px] text-rose-700 font-medium">Hành động này sẽ xóa sạch toàn bộ chấm điểm của Sao Đỏ, phong trào hiện có và ghi đè bằng cấu hình mẫu chuẩn ban đầu.</p>
              </div>
              <button
                onClick={handleConfirmReset}
                class="flex items-center gap-1.5 bg-rose-600 text-white font-sans text-xs font-bold py-2 px-3.5 rounded-lg shadow-sm hover:bg-rose-700 shrink-0 transition-colors"
              >
                <RefreshCw className="w-4 h-4 animate-spin-slow" />
                <span>Khôi phục gốc</span>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* PHẢI: Xem thống kê các lớp & danh sách tiêu chí có sẵn (5/12 cột) */}
      <div class="lg:col-span-5 space-y-6">
        
        {/* Xem danh sách lớp */}
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h4 class="font-sans font-bold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2.5 mb-3">
            DANH SÁCH CHI ĐỘI ({appData.classes.length})
          </h4>

          <div class="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {appData.classes.map(cls => (
              <div key={cls.id} class="flex items-center justify-between py-2 border-b border-slate-50 text-xs">
                <div class="font-bold text-slate-800">{cls.name}</div>
                <div class="text-slate-400 font-medium">GVCN: {cls.teacher}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Xem bộ tiêu chí thi đua Liên đội */}
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h4 class="font-sans font-bold text-xs text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2.5 mb-3">
            BỘ TIÊU CHÍ THI ĐUA LIÊN ĐỘI ({appData.criteria.length})
          </h4>

          <div class="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
            {appData.criteria.map(crit => (
              <div key={crit.id} class="py-2 border-b border-slate-50 text-xs">
                <div class="flex items-center justify-between font-bold text-slate-800">
                  <span>{crit.name}</span>
                  <span class={crit.points < 0 ? 'text-rose-600' : 'text-emerald-600'}>
                    {crit.points < 0 ? `${crit.points}đ` : `+${crit.points}đ`}
                  </span>
                </div>
                <p class="text-[10px] text-slate-400 mt-0.5 leading-relaxed font-medium">{crit.description}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* COMPONENT QUẢN LÝ DỮ LIỆU MỞ RỘNG (WEEKS, CLASSES, STUDENTS) */}
      <div class="col-span-1 lg:col-span-12">
        <DataManagement appData={appData} onUpdateAppData={onUpdateAppData} />
      </div>

    </div>
  );
}
