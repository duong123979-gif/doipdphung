import React, { useState, useEffect } from 'react';
import { 
  BarChart2, Calendar, ClipboardCheck, Trophy, GraduationCap, 
  Sparkles, Settings as SettingsIcon, MessageSquareHeart, Download 
} from 'lucide-react';

import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Roster from './components/Roster';
import Inspection from './components/Inspection';
import Movements from './components/Movements';
import Training from './components/Training';
import AIConsultant from './components/AIConsultant';
import SettingsPanel from './components/SettingsPanel';
import DownloadApp from './components/DownloadApp';

import { AppData, AppSettings, ClassItem, Criterion, InspectionRecord, MovementRecord, RosterItem, TrainingSession, Progress, SchoolWeek } from './types';
import { INITIAL_CLASSES, INITIAL_CRITERIA, INITIAL_ROSTERS, INITIAL_INSPECTIONS, INITIAL_MOVEMENTS, INITIAL_SUBJECTS, INITIAL_QUESTIONS, INITIAL_SESSIONS, INITIAL_PROGRESS, INITIAL_WEEKS } from './mockData';

const LOCAL_STORAGE_KEY = 'school_youth_union_data';
const SETTINGS_STORAGE_KEY = 'school_youth_union_settings';

export default function App() {
  // Tab được chọn mặc định
  const [activeTab, setActiveTab] = useState<'dashboard' | 'roster' | 'inspection' | 'movements' | 'training' | 'ai' | 'download' | 'settings'>('dashboard');
  
  // Tuần hiện tại của năm học
  const [activeWeek, setActiveWeek] = useState<number>(1);
  
  // Trạng thái AI prompt chuyển tiếp giữa các màn hình
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string>('');

  // Cơ sở dữ liệu chính
  const [appData, setAppData] = useState<AppData>({
    classes: INITIAL_CLASSES,
    criteria: INITIAL_CRITERIA,
    rosters: INITIAL_ROSTERS,
    inspections: INITIAL_INSPECTIONS,
    movements: INITIAL_MOVEMENTS,
    subjects: INITIAL_SUBJECTS,
    questions: INITIAL_QUESTIONS,
    sessions: INITIAL_SESSIONS,
    progress: INITIAL_PROGRESS,
    schoolWeeks: INITIAL_WEEKS,
    settings: {
      theme: 'light',
      soundEnabled: true,
      autoSave: true,
      geminiModel: 'gemini-2.5-flash'
    }
  });

  // Load dữ liệu từ LocalStorage khi khởi động
  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.classes && parsed.criteria) {
          // Backward compatibility for old data without schoolWeeks
          if (!parsed.schoolWeeks) {
            parsed.schoolWeeks = INITIAL_WEEKS;
          }
          // Backward compatibility for old classes without students
          parsed.classes = parsed.classes.map((c: any) => ({
            ...c,
            students: c.students || []
          }));
          setAppData(parsed);
        }
      } catch (e) {
        console.error('Lỗi khi đọc LocalStorage, sử dụng dữ liệu mẫu.', e);
      }
    }
  }, []);

  // Đồng bộ LocalStorage bất cứ khi nào appData thay đổi
  useEffect(() => {
    if (appData.settings.autoSave) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(appData));
    }
  }, [appData]);

  // Bộ tổng hợp âm thanh Web Audio (Synthesizer hoàn toàn offline)
  const playSoundEffect = (type: 'success' | 'click' | 'correct' | 'incorrect') => {
    if (!appData.settings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
        gain.gain.setValueAtTime(0.07, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'correct') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'incorrect') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime); // A3
        osc.frequency.setValueAtTime(174.61, ctx.currentTime + 0.15); // F3
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (err) {
      console.warn('Web Audio Context chưa được cấp quyền từ trình duyệt.', err);
    }
  };

  // Click đổi tab
  const handleTabChange = (tab: typeof activeTab) => {
    playSoundEffect('click');
    setActiveTab(tab);
  };

  // Chuyển sang khung Tư vấn AI với câu lệnh soạn sẵn
  const handleNavigateToAI = (prompt: string) => {
    playSoundEffect('success');
    setAiInitialPrompt(prompt);
    setActiveTab('ai');
  };

  // THAO TÁC TRÊN PHÂN CÔNG (ROSTER)
  const handleAddRoster = (newRoster: Omit<RosterItem, 'id'>) => {
    const item: RosterItem = {
      ...newRoster,
      id: 'rost_' + Date.now()
    };
    setAppData(prev => ({
      ...prev,
      rosters: [...prev.rosters, item]
    }));
    playSoundEffect('success');
  };

  const handleDeleteRoster = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa phân công trực tuần này không?')) {
      setAppData(prev => ({
        ...prev,
        rosters: prev.rosters.filter(r => r.id !== id)
      }));
      playSoundEffect('click');
    }
  };

  // THAO TÁC TRÊN CHẤM ĐIỂM SAO ĐỎ (INSPECTION)
  const handleAddInspection = (newIns: Omit<InspectionRecord, 'id'>) => {
    const item: InspectionRecord = {
      ...newIns,
      id: 'ins_' + Date.now()
    };
    setAppData(prev => ({
      ...prev,
      inspections: [...prev.inspections, item]
    }));
    playSoundEffect('success');
  };

  const handleDeleteInspection = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn hủy kết quả chấm điểm này không?')) {
      setAppData(prev => ({
        ...prev,
        inspections: prev.inspections.filter(i => i.id !== id)
      }));
      playSoundEffect('click');
    }
  };

  // THAO TÁC TRÊN PHONG TRÀO (MOVEMENTS)
  const handleAddMovement = (newMov: Omit<MovementRecord, 'id'>) => {
    const item: MovementRecord = {
      ...newMov,
      id: 'mov_' + Date.now()
    };
    setAppData(prev => ({
      ...prev,
      movements: [...prev.movements, item]
    }));
    playSoundEffect('success');
  };

  const handleDeleteMovement = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn hủy quyết định ghi nhận này không?')) {
      setAppData(prev => ({
        ...prev,
        movements: prev.movements.filter(m => m.id !== id)
      }));
      playSoundEffect('click');
    }
  };

  // THAO TÁC TRÊN HUẤN LUYỆN (TRAINING)
  const handleSaveTrainingSession = (newSession: TrainingSession, newProgress: Progress) => {
    // Phát âm chuẩn theo kết quả kiểm tra
    if (newSession.score >= 8) {
      playSoundEffect('correct');
    } else {
      playSoundEffect('incorrect');
    }

    setAppData(prev => ({
      ...prev,
      sessions: [...prev.sessions, newSession],
      progress: newProgress
    }));
  };

  // CÀI ĐẶT HỆ THỐNG
  const handleUpdateSettings = (newSettings: AppSettings) => {
    setAppData(prev => ({
      ...prev,
      settings: newSettings
    }));
    playSoundEffect('success');
  };

  // KHÔI PHỤC CƠ SỞ DỮ LIỆU TỪ FILE BACKUP
  const handleImportBackup = (imported: AppData) => {
    setAppData(imported);
    playSoundEffect('success');
  };

  // ĐẶT LẠI DỮ LIỆU GỐC MẪU CHUẨN
  const handleResetDataToDefault = () => {
    const defaults: AppData = {
      classes: INITIAL_CLASSES,
      criteria: INITIAL_CRITERIA,
      rosters: INITIAL_ROSTERS,
      inspections: INITIAL_INSPECTIONS,
      movements: INITIAL_MOVEMENTS,
      subjects: INITIAL_SUBJECTS,
      questions: INITIAL_QUESTIONS,
      sessions: INITIAL_SESSIONS,
      progress: INITIAL_PROGRESS,
      schoolWeeks: INITIAL_WEEKS,
      settings: {
        theme: 'light',
        soundEnabled: true,
        autoSave: true,
        geminiModel: 'gemini-2.5-flash'
      }
    };
    setAppData(defaults);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    playSoundEffect('success');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-600/10 text-slate-700">
      
      {/* 1. Header chính ở trên */}
      <Header 
        settings={appData.settings}
        onChangeSettings={handleUpdateSettings}
        activeWeek={activeWeek}
        schoolWeeks={appData.schoolWeeks || INITIAL_WEEKS}
        onChangeWeek={(wk) => {
          playSoundEffect('click');
          setActiveWeek(wk);
        }}
      />

      {/* 2. Menu Điều Hướng (Tabs Menu) */}
      <nav className="bg-white border-b border-slate-100 py-3.5 px-4 md:px-8 flex items-center justify-between no-print overflow-x-auto gap-3 shrink-0">
        <div className="flex items-center gap-1.5 md:gap-3 flex-nowrap">
          
          <button
            onClick={() => handleTabChange('dashboard')}
            id="tab_dashboard"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>Bảng thi đua</span>
          </button>

          <button
            onClick={() => handleTabChange('roster')}
            id="tab_roster"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
              activeTab === 'roster' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Lịch trực tuần</span>
          </button>

          <button
            onClick={() => handleTabChange('inspection')}
            id="tab_inspection"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
              activeTab === 'inspection' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Sổ chấm Sao Đỏ</span>
          </button>

          <button
            onClick={() => handleTabChange('movements')}
            id="tab_movements"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
              activeTab === 'movements' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Điểm phong trào</span>
          </button>

          <button
            onClick={() => handleTabChange('training')}
            id="tab_training"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
              activeTab === 'training' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Huấn luyện nghiệp vụ</span>
          </button>

          <button
            onClick={() => handleTabChange('ai')}
            id="tab_ai"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
              activeTab === 'ai' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-300" />
            <span>Trợ lý AI Đội</span>
          </button>

          <button
            onClick={() => handleTabChange('download')}
            id="tab_download"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
              activeTab === 'download' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-50' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Tải ứng dụng</span>
          </button>

        </div>

        {/* Nút cài đặt */}
        <button
          onClick={() => handleTabChange('settings')}
          id="tab_settings"
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all-300 ${
            activeTab === 'settings' 
              ? 'bg-slate-800 text-white shadow-md' 
              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
          }`}
        >
          <SettingsIcon className="w-4 h-4" />
          <span>Hệ thống</span>
        </button>
      </nav>

      {/* 3. Khung nội dung chính */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        
        {activeTab === 'dashboard' && (
          <Dashboard
            classes={appData.classes}
            criteria={appData.criteria}
            inspections={appData.inspections}
            movements={appData.movements}
            activeWeek={activeWeek}
            onNavigateToAI={handleNavigateToAI}
          />
        )}

        {activeTab === 'roster' && (
          <Roster
            classes={appData.classes}
            rosters={appData.rosters}
            activeWeek={activeWeek}
            onAddRoster={handleAddRoster}
            onDeleteRoster={handleDeleteRoster}
          />
        )}

        {activeTab === 'inspection' && (
          <Inspection
            classes={appData.classes}
            criteria={appData.criteria}
            inspections={appData.inspections}
            activeWeek={activeWeek}
            onAddInspection={handleAddInspection}
            onDeleteInspection={handleDeleteInspection}
          />
        )}

        {activeTab === 'movements' && (
          <Movements
            classes={appData.classes}
            movements={appData.movements}
            onAddMovement={handleAddMovement}
            onDeleteMovement={handleDeleteMovement}
          />
        )}

        {activeTab === 'training' && (
          <Training
            subjects={appData.subjects}
            questions={appData.questions}
            sessions={appData.sessions}
            progress={appData.progress}
            onSaveSession={handleSaveTrainingSession}
            onNavigateToAI={handleNavigateToAI}
          />
        )}

        {activeTab === 'ai' && (
          <AIConsultant
            initialPrompt={aiInitialPrompt}
            onClearInitialPrompt={() => setAiInitialPrompt('')}
          />
        )}

        {activeTab === 'download' && (
          <DownloadApp
            appData={appData}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel
            appData={appData}
            settings={appData.settings}
            onChangeSettings={handleUpdateSettings}
            onImportData={handleImportBackup}
            onResetData={handleResetDataToDefault}
          />
        )}

      </main>

      {/* 4. Footer */}
      <footer className="py-4 text-center border-t border-slate-100 text-[10px] text-slate-400 no-print bg-white">
        © 2026 Hệ thống số hóa công tác Đội & Thi đua Liên đội THCS. Hỗ trợ kỹ thuật bởi Trí tuệ Nhân tạo Gemini.
      </footer>

    </div>
  );
}
