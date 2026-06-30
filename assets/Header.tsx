import React, { useState, useEffect } from 'react';
import { School, Settings, Volume2, VolumeX, ShieldAlert, Check, AlertCircle, Sparkles } from 'lucide-react';
import { AppSettings } from '../types';

interface HeaderProps {
    settings: AppSettings;
    onChangeSettings: (settings: AppSettings) => void;
    activeWeek: number;
    onChangeWeek: (week: number) => void;
}

export default function Header({ settings, onChangeSettings, activeWeek, onChangeWeek }: HeaderProps) {
    const [showKeyModal, setShowKeyModal] = useState(false);
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [hasApiKey, setHasApiKey] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [serverHealth, setServerHealth] = useState<'checking' | 'connected' | 'static'>('checking');

    // Cập nhật đồng hồ thời gian thực
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Kiểm tra kết nối API proxy server
    useEffect(() => {
        const checkHealth = async () => {
            try {
                const res = await fetch('/api/health');
                if (res.ok) {
                    setServerHealth('connected');
                } else {
                    setServerHealth('static');
                }
            } catch (err) {
                setServerHealth('static');
            }
        };
        checkHealth();
    }, [showKeyModal]);

    // Lấy API key từ localStorage
    useEffect(() => {
        const key = localStorage.getItem('gemini_api_key') || '';
        setApiKeyInput(key);
        setHasApiKey(!!key);

        // Nếu chưa có key thì bắt buộc mở modal
        if (!key) {
            setShowKeyModal(true);
        }
    }, []); // Chỉ chạy 1 lần khi mount

    const handleSaveApiKey = () => {
        const newKey = apiKeyInput.trim();
        localStorage.setItem('gemini_api_key', newKey);
        setHasApiKey(!!newKey);
        setShowKeyModal(false);
        window.dispatchEvent(new Event('storage'));
    };

    const toggleSound = () => {
        onChangeSettings({
            ...settings,
            soundEnabled: !settings.soundEnabled
        });
    };

    return (
        <>
            <header id="app-header" class="no-print bg-white border-b border-slate-100 shadow-sm sticky top-0 z-40 px-4 py-3 md:px-6">
                <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

                    {/* Logo & Brand Name */}
                    <div class="flex items-center gap-3">
                        <div class="bg-gradient-to-tr from-blue-600 to-amber-500 p-2.5 rounded-xl text-white shadow-md shadow-blue-100">
                            <School className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 class="font-sans font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-600 to-amber-500 bg-clip-text text-transparent">
                                LIÊN ĐỘI THCS
                            </h1>
                            <p class="font-sans text-xs text-slate-500 font-medium">Hệ thống Quản lý Thi đua & Trợ lý Đội viên</p>
                        </div>
                    </div>

                    {/* Quick Info & Controls */}
                    <div class="flex flex-wrap items-center justify-center md:justify-end gap-3 w-full md:w-auto">

                        {/* Live Clock */}
                        <div class="hidden sm:flex items-center bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-xs font-mono text-slate-600">
                            {currentTime.toLocaleDateString('vi-VN')} {currentTime.toLocaleTimeString('vi-VN')}
                        </div>

                        {/* Week Selector */}
                        <div class="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                            <span class="text-xs font-semibold px-2 text-slate-500">Tuần thi đua:</span>
                            <select
                                value={activeWeek}
                                onChange={(e) => onChangeWeek(Number(e.target.value))}
                                class="bg-white border border-slate-200 rounded text-xs font-bold py-1 px-2 text-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                            >
                                {[...Array(10)].map((_, i) => (
                                    <option key={i + 1} value={i + 1}>
                                        Tuần {i + 1}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Health Status Indicator */}
                        <div
                            class={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${serverHealth === 'connected'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                    : 'bg-amber-50 text-amber-700 border-amber-100'
                                }`}
                            title={serverHealth === 'connected' ? 'Đã kết nối qua API Server bảo mật' : 'Chạy ở chế độ Static (Dùng API Key cá nhân)'}
                        >
                            <span class={`w-2 h-2 rounded-full ${serverHealth === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                            <span class="hidden lg:inline">
                                {serverHealth === 'connected' ? 'Máy chủ Gemini' : 'Chế độ Cục bộ'}
                            </span>
                        </div>

                        {/* Sound Toggle Button */}
                        <button
                            onClick={toggleSound}
                            class="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
                            title={settings.soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
                        >
                            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        </button>

                        {/* API Key settings Button */}
                        <button
                            onClick={() => setShowKeyModal(true)}
                            class={`flex items-center gap-1.5 font-sans text-xs font-bold py-2 px-3.5 rounded-lg shadow-sm transition-colors ${!hasApiKey
                                    ? 'bg-rose-100 text-rose-700 hover:bg-rose-200 border border-rose-300'
                                    : 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700'
                                }`}
                        >
                            <Settings className="w-4 h-4" />
                            <span>
                                {!hasApiKey ? 'Lấy API key để sử dụng app' : 'Cấu hình AI'}
                            </span>
                        </button>

                    </div>
                </div>
            </header>

            {/* Modal Cấu hình API Key */}
            {showKeyModal && (
                <div class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div class="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-100 overflow-hidden animate-slide-up">

                        {/* Title banner */}
                        <div class="bg-gradient-to-r from-blue-600 to-amber-500 p-5 text-white">
                            <div class="flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300" />
                                <h3 class="font-sans font-bold text-lg">Cấu hình Trợ lý Đội viên AI</h3>
                            </div>
                            <p class="text-white/80 text-xs mt-1">Cài đặt API Key của Google để kích hoạt tính năng thông minh.</p>
                        </div>

                        {/* Form body */}
                        <div class="p-6 space-y-4">
                            <div class="text-xs text-slate-600 leading-relaxed space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                <p class="font-semibold text-slate-800">💡 Hướng dẫn lấy Gemini API Key miễn phí:</p>
                                <ol class="list-decimal list-inside space-y-1">
                                    <li>Truy cập <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline font-bold">Google AI Studio</a></li>
                                    <li>Đăng nhập tài khoản Gmail của bạn</li>
                                    <li>Click vào nút <strong class="text-amber-600">"Get API key"</strong> và copy khóa của bạn</li>
                                    <li>Dán khóa vào trường bên dưới và lưu lại</li>
                                </ol>
                                <div class="flex items-start gap-1.5 mt-2 pt-2 border-t border-slate-200 text-blue-600">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    <p>Hệ thống tự động sử dụng khóa API trên máy chủ nếu có. Nhập khóa cá nhân giúp ứng dụng chạy được độc lập trên mọi trình duyệt.</p>
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                    Khóa Gemini API Key cá nhân:
                                </label>
                                <div class="relative">
                                    <input
                                        type={showKey ? 'text' : 'password'}
                                        value={apiKeyInput}
                                        onChange={(e) => setApiKeyInput(e.target.value)}
                                        placeholder="AIzaSy..."
                                        class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowKey(!showKey)}
                                        class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 hover:text-blue-600"
                                    >
                                        {showKey ? 'Ẩn' : 'Hiện'}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                    Dòng Model AI Khuyên dùng:
                                </label>
                                <select
                                    value={settings.geminiModel}
                                    onChange={(e) => onChangeSettings({ ...settings, geminiModel: e.target.value })}
                                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
                                >
                                    <option value="gemini-3-flash-preview">gemini-3-flash-preview (Default - Nhanh & Tối ưu)</option>
                                    <option value="gemini-3-pro-preview">gemini-3-pro-preview (Lập luận sâu sắc - Premium)</option>
                                    <option value="gemini-2.5-flash">gemini-2.5-flash (Chuẩn ổn định)</option>
                                </select>
                            </div>
                        </div>

                        {/* Footer Buttons */}
                        <div class="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-100">
                            {hasApiKey && (
                                <button
                                    type="button"
                                    onClick={() => setShowKeyModal(false)}
                                    class="font-sans text-xs font-bold text-slate-500 hover:text-slate-800 px-4 py-2"
                                >
                                    Hủy bỏ
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={handleSaveApiKey}
                                class="flex items-center gap-1.5 bg-blue-600 text-white font-sans text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm hover:bg-blue-700 transition-colors"
                            >
                                <Check className="w-4 h-4" />
                                <span>Lưu cấu hình</span>
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </>
    );
}
