import React, { useState, useEffect } from 'react';
import { 
  Download, Smartphone, Laptop, Info, Check, 
  ArrowRight, Share2, PlusSquare, HelpCircle, Package, ArrowDown 
} from 'lucide-react';
import { AppData } from '../types';

interface DownloadAppProps {
  appData: AppData;
}

export default function DownloadApp({ appData }: DownloadAppProps) {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [activePlatform, setActivePlatform] = useState<'android' | 'ios' | 'pc'>('android');

  useEffect(() => {
    // Kiểm tra xem ứng dụng đã được chạy dưới dạng Standalone (đã cài đặt) chưa
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    // Lắng nghe sự kiện beforeinstallprompt từ trình duyệt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) {
      alert('Ứng dụng đã sẵn sàng! Nếu nút cài đặt không phản hồi, bạn có thể tự cài đặt bằng cách bấm vào biểu tượng "Tải xuống" (hình mũi tên hoặc dấu cộng) trên thanh địa chỉ của trình duyệt Chrome/Edge, hoặc chọn "Thêm vào màn hình chính" trong menu cài đặt của trình duyệt.');
      return;
    }
    
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      setIsInstalled(true);
    }
  };

  // Hàm tải tệp tin sao lưu dữ liệu (.json)
  const handleDownloadBackup = () => {
    try {
      const dataStr = JSON.stringify(appData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `LienDoi_THCS_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu sao lưu:", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Khối chính: Banner giới thiệu tải app */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Lớp nền mờ */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full translate-x-20 -translate-y-20 blur-2xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full -translate-x-10 translate-y-20 blur-xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-4 text-center md:text-left max-w-lg">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-bold tracking-wide text-blue-100 uppercase">
              ✨ Ứng dụng Offline mượt mà
            </span>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">
              Cài đặt ứng dụng lên Điện thoại & Máy tính
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Tải ứng dụng về màn hình chính để sử dụng mượt mà như app bản địa. Hoạt động hoàn hảo ngay cả khi không có mạng (Offline), cực kỳ tiện lợi cho Sao Đỏ và Giáo viên khi chấm thi đua trong trường học.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-center gap-3">
            <button
              onClick={handleInstallClick}
              className="w-full md:w-auto flex items-center justify-center gap-2.5 px-7 py-4 bg-white text-blue-700 hover:bg-blue-50 font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <Download className="w-5 h-5 animate-bounce" />
              <span>Cài đặt Ứng dụng ngay</span>
            </button>
            <p className="text-xs text-blue-200 text-center">
              Dung lượng cực nhẹ • Không cần App Store / Play Store
            </p>
          </div>
        </div>
      </div>

      {/* Grid thông tin chi tiết */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Cột trái: Hướng dẫn cài đặt chi tiết */}
        <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-extrabold text-slate-800">Hướng dẫn cài đặt thủ công</h3>
            <p className="text-xs text-slate-500">Nếu trình duyệt của bạn không hỗ trợ cài đặt tự động bằng nút ở trên, vui lòng làm theo hướng dẫn dưới đây:</p>
          </div>

          {/* Selector hệ điều hành */}
          <div className="flex bg-slate-50 p-1 rounded-xl gap-1">
            <button
              onClick={() => setActivePlatform('android')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                activePlatform === 'android' 
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Smartphone className="w-4 h-4 text-green-500" />
              <span>Android (Samsung, Xiaomi, Oppo)</span>
            </button>
            <button
              onClick={() => setActivePlatform('ios')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                activePlatform === 'ios' 
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Smartphone className="w-4 h-4 text-slate-700" />
              <span>iOS (iPhone, iPad)</span>
            </button>
            <button
              onClick={() => setActivePlatform('pc')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                activePlatform === 'pc' 
                  ? 'bg-white text-blue-600 shadow-sm border border-slate-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Laptop className="w-4 h-4 text-blue-500" />
              <span>Máy tính (PC, Laptop, Macbook)</span>
            </button>
          </div>

          {/* Nội dung tương ứng từng hệ điều hành */}
          <div className="space-y-4">
            {activePlatform === 'android' && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Mở ứng dụng bằng trình duyệt Google Chrome</p>
                    <p className="text-[11px] text-slate-500">Đảm bảo bạn đang xem trang web này bằng trình duyệt Chrome trên điện thoại Android của bạn.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Nhấn vào biểu tượng Ba dấu chấm (⋮)</p>
                    <p className="text-[11px] text-slate-500">Biểu tượng nằm ở góc trên bên phải thanh địa chỉ của Google Chrome.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính"</p>
                    <p className="text-[11px] text-slate-500">Chọn tiếp "Cài đặt" trong bảng thông báo hiện ra. Ứng dụng sẽ xuất hiện trên màn hình điện thoại của bạn ngay lập tức.</p>
                  </div>
                </div>
              </div>
            )}

            {activePlatform === 'ios' && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Bắt buộc mở ứng dụng bằng Safari</p>
                    <p className="text-[11px] text-slate-500">Mở trình duyệt Safari mặc định trên iPhone và truy cập vào đường dẫn trang web này.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Chạm vào nút "Chia sẻ" (Share icon)</p>
                    <p className="text-[11px] text-slate-500">Biểu tượng hình vuông có mũi tên chỉ lên nằm ở thanh menu dưới cùng của Safari.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Cuộn xuống dưới và chọn "Thêm vào màn hình chính" (Add to Home Screen)</p>
                    <p className="text-[11px] text-slate-500">Nhấn tiếp vào nút "Thêm" (Add) ở góc trên bên phải. Ứng dụng sẽ được tạo lối tắt như một ứng dụng thật trên màn hình chính iPhone.</p>
                  </div>
                </div>
              </div>
            )}

            {activePlatform === 'pc' && (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Sử dụng Google Chrome, Microsoft Edge hoặc Brave</p>
                    <p className="text-[11px] text-slate-500">Đảm bảo bạn đang sử dụng trình duyệt máy tính có hỗ trợ PWA.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Tìm biểu tượng màn hình kèm mũi tên tải xuống ở thanh địa chỉ</p>
                    <p className="text-[11px] text-slate-500">Biểu tượng này nằm ở góc phải của thanh nhập địa chỉ trang web (URL).</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-slate-50 transition-all">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">Click vào biểu tượng và chọn "Cài đặt" (Install)</p>
                    <p className="text-[11px] text-slate-500">Ứng dụng sẽ mở ra trong một cửa sổ riêng biệt hoàn toàn sạch sẽ, không có thanh địa chỉ rườm rà, và tạo icon khởi động trên Desktop của bạn.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cột phải: Tính năng nâng cao, tải mã nguồn, sao lưu dữ liệu */}
        <div className="space-y-6">
          
          {/* Box Offline Data */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-400" />
              <h4 className="text-xs font-black tracking-widest text-indigo-300 uppercase">Lưu trữ ngoại tuyến</h4>
            </div>
            
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Dữ liệu thi đua, sổ sao đỏ, lịch trực tuần và kết quả huấn luyện được tự động lưu trữ an toàn trong bộ nhớ thiết bị của bạn. Không sợ mất dữ liệu ngay cả khi đóng trình duyệt hoặc tắt nguồn máy!
            </p>

            <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
              <button
                onClick={handleDownloadBackup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Sao lưu dữ liệu về máy (.json)</span>
              </button>
            </div>
          </div>

          {/* Box Lợi ích cài đặt */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">Ưu điểm khi cài đặt</h4>
            
            <ul className="space-y-3 text-[11px] text-slate-600">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                <span>Khởi động siêu tốc không độ trễ</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                <span>Toàn màn hình không bị che bởi thanh địa chỉ trình duyệt</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                <span>Bảo mật tuyệt đối, hoạt động offline 100%</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                <span>Có lối tắt biểu tượng trên màn hình chính điện thoại / desktop</span>
              </li>
            </ul>
          </div>

          {/* Box tải mã nguồn */}
          <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <h4 className="text-xs font-black tracking-wider text-blue-900 uppercase">Xuất Mã nguồn Dự án (.ZIP)</h4>
              <p className="text-[11px] text-blue-700 leading-relaxed">
                Tải toàn bộ mã nguồn lập trình của ứng dụng này (gồm React, Express, Vite, CSS, v.v.) để bạn có thể chạy nội bộ hoặc lưu trữ.
              </p>
            </div>
            
            <a
              href="/api/download-zip"
              download="LienDoi_THCS_SourceCode.zip"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-center"
            >
              <Download className="w-4 h-4 animate-pulse" />
              <span>Tải toàn bộ file ZIP</span>
            </a>
          </div>

        </div>
      </div>
      
    </div>
  );
}
