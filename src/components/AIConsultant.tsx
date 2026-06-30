import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, Brain, RefreshCw, Clipboard, Check, HelpCircle, ArrowRight } from 'lucide-react';
import { marked } from 'marked';
import { callGemini } from '../geminiService';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface AIConsultantProps {
  initialPrompt: string;
  onClearInitialPrompt: () => void;
}

const QUICK_PROMPTS = [
  {
    title: 'Phân tích thi đua',
    prompt: 'Hãy phân tích chung tình hình thi đua của các chi đội trong Liên đội, đề xuất 3 giải pháp giúp các lớp có điểm thấp cải thiện nề nếp kỷ luật.',
    desc: 'Đánh giá hoạt động & đề xuất hướng giải quyết'
  },
  {
    title: 'Gợi ý hoạt động phong trào',
    prompt: 'Hãy gợi ý 3 hoạt động phong trào Đội ý nghĩa, hấp dẫn cho học sinh THCS nhân kỷ niệm Ngày thành lập Đoàn 26/3, kèm theo tiêu chí chấm điểm thi đua cụ thể cho hoạt động này.',
    desc: 'Tăng động lực & nhiệt huyết học đường'
  },
  {
    title: 'Tập huấn Sao Đỏ',
    prompt: 'Hãy biên soạn một kịch bản tập huấn nhanh dài khoảng 5 tình huống khó xử cho Đội cờ đỏ/Sao Đỏ (ví dụ bạn khác cố tình trêu chọc, cãi lại, hoặc là bạn thân vi phạm). Hướng dẫn cách xử lý văn minh nhất.',
    desc: 'Nâng cao tác phong, kỹ năng Sao Đỏ'
  },
  {
    title: 'Mẫu báo cáo tuần',
    prompt: 'Hãy thiết kế một bản thảo mẫu Biên bản báo cáo sơ kết hoạt động Đội và thi đua tuần mẫu mực, khoa học cho Ban chỉ huy Liên đội sử dụng.',
    desc: 'Chuẩn hóa giấy tờ, văn bản Đội'
  }
];

export default function AIConsultant({ initialPrompt, onClearInitialPrompt }: AIConsultantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: `Xin chào! Tôi là **Trợ lý AI Tổng phụ trách Đội THCS** 🎓.\n\nTôi có thể giúp gì cho bạn hôm nay? Dưới đây là một số việc tôi thường làm:\n- **Phân tích dữ liệu thi đua** và đưa ra dự báo phong trào các lớp.\n- **Gợi ý sáng kiến, phong trào Đội** hấp dẫn và thiết thực.\n- **Đào tạo, tập huấn kỹ năng** nghiệp vụ Sao Đỏ, Nghi thức Đội.\n- **Biên soạn văn bản**, mẫu báo cáo tổng kết tuần, tháng, học kỳ.\n\nHãy nhập câu hỏi của bạn hoặc chọn các câu hỏi gợi ý bên dưới để bắt đầu!`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Cuộn xuống cuối khung chat khi có tin mới
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Nhận và tự động gửi prompt từ các màn hình khác chuyển sang
  useEffect(() => {
    if (initialPrompt) {
      handleSendMessage(initialPrompt);
      onClearInitialPrompt(); // Clear để không lặp lại khi chuyển tab
    }
  }, [initialPrompt]);

  // Gửi tin nhắn
  const handleSendMessage = async (textToSend: string) => {
    const prompt = textToSend.trim();
    if (!prompt) return;

    // Add tin nhắn của user
    const userMsg: Message = { role: 'user', content: prompt };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const systemInstruction = "Bạn là Trợ lý AI Giáo viên Tổng phụ trách Đội (Tổng phụ trách Liên đội THCS) có thâm niên, am hiểu sâu sắc về Điều lệ Đội TNCS Hồ Chí Minh, nghiệp vụ chấm điểm thi đua, phong trào Sao Đỏ và tâm lý học sinh THCS. Hãy trả lời bằng tiếng Việt một cách chuyên nghiệp, ân cần, thực tế và có cấu trúc rõ ràng.";

    try {
      const response = await callGemini(prompt, undefined, systemInstruction);
      const modelMsg: Message = { role: 'model', content: response.text };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error: any) {
      console.error(error);
      const errorMsgText = error.message && error.message.includes("api_key_required_vietnamese")
        ? "⚠️ **Lỗi:** Bạn chưa nhập khóa **Gemini API Key** hoặc khóa không hợp lệ. Vui lòng click vào nút **'Cấu hình AI'** ở thanh tiêu đề (Header) phía trên để nhập khóa API Key cá nhân của bạn để sử dụng tính năng thông minh này."
        : `⚠️ **Lỗi kết nối:** ${error.message || "Không thể nhận phản hồi từ Gemini AI. Vui lòng kiểm tra lại đường truyền."}`;
      
      setMessages(prev => [
        ...prev,
        { role: 'model', content: errorMsgText }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  // Copy tin nhắn AI vào clipboard
  const handleCopyMessage = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  // Trình hiển thị Markdown an toàn
  const renderHTML = (markdownText: string) => {
    try {
      const parsed = marked.parse(markdownText);
      return { __html: parsed as string };
    } catch (err) {
      return { __html: markdownText };
    }
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
      
      {/* CỘT TRÁI: Khung gợi ý câu hỏi (4/12 cột) - Ẩn trên mobile khi chat */}
      <div class="lg:col-span-4 space-y-6 flex flex-col h-full overflow-y-auto no-print">
        
        {/* Banner Trí Tuệ Nhân Tạo */}
        <div class="bg-gradient-to-tr from-blue-600 to-indigo-700 text-white rounded-2xl p-5 shadow-sm space-y-3 shrink-0">
          <div class="flex items-center gap-2">
            <Brain className="w-6 h-6 text-indigo-200 fill-indigo-200 animate-pulse" />
            <h3 class="font-sans font-extrabold text-sm tracking-wide">Trí Tuệ Nhân Tạo Gemini</h3>
          </div>
          <p class="text-xs text-indigo-100 leading-relaxed font-medium">
            Mô hình ngôn ngữ lớn thế hệ mới giúp thông minh hóa quản lý Liên đội, tự động phân tích hành vi thi đua và tư vấn sư phạm trực tuyến 24/7.
          </p>
        </div>

        {/* Khối danh sách câu hỏi mẫu */}
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex-1 space-y-4">
          <div class="flex items-center gap-2 border-b border-slate-50 pb-2.5">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-100" />
            <h4 class="font-sans font-bold text-xs text-slate-800 uppercase tracking-widest">Gợi ý chủ đề nhanh</h4>
          </div>

          <div class="space-y-3">
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(qp.prompt)}
                class="w-full text-left p-3 rounded-xl border border-slate-50 hover:border-blue-200 hover:bg-blue-50/20 text-xs transition-all-300 group"
              >
                <div class="flex items-center justify-between font-bold text-slate-800">
                  <span>{qp.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all-300" />
                </div>
                <p class="text-[10px] text-slate-400 mt-1 font-medium">{qp.desc}</p>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* CỘT PHẢI: Khung chat tương tác (8/12 cột) */}
      <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col h-full overflow-hidden">
        
        {/* Header chat */}
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/40">
          <div class="flex items-center gap-2.5">
            <div class="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <div>
              <h4 class="font-sans font-bold text-xs text-slate-800 uppercase tracking-wider">Phòng Hội Thảo Trực Tuyến</h4>
              <p class="text-[10px] text-slate-400 font-medium">Bạn và Trợ lý AI Giáo viên Tổng phụ trách</p>
            </div>
          </div>
        </div>

        {/* Khung chứa các tin nhắn */}
        <div class="flex-1 p-5 overflow-y-auto space-y-6 bg-slate-50/20">
          {messages.map((msg, idx) => {
            const isAI = msg.role === 'model';
            return (
              <div 
                key={idx} 
                class={`flex items-start gap-3.5 max-w-[85%] ${
                  isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'
                }`}
              >
                {/* Avatar */}
                <div class={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center font-bold text-sm shadow-sm ${
                  isAI 
                    ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white' 
                    : 'bg-gradient-to-tr from-amber-500 to-amber-600 text-white'
                }`}>
                  {isAI ? 'AI' : 'Tôi'}
                </div>

                {/* Bong bóng tin nhắn */}
                <div class="space-y-1.5 w-full">
                  <div class={`p-4 rounded-2xl shadow-sm border text-xs leading-relaxed ${
                    isAI 
                      ? 'bg-white border-slate-100 text-slate-800' 
                      : 'bg-blue-600 border-blue-500 text-white font-medium'
                  }`}>
                    {isAI ? (
                      <div 
                        class="markdown-body prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap font-medium"
                        dangerouslySetInnerHTML={renderHTML(msg.content)}
                      />
                    ) : (
                      <p class="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>

                  {/* Thanh tiện ích dưới bong bóng tin nhắn (chỉ cho AI) */}
                  {isAI && (
                    <div class="flex items-center gap-3 px-1 no-print">
                      <button
                        onClick={() => handleCopyMessage(msg.content, idx)}
                        class="text-[10px] font-bold text-slate-400 hover:text-blue-600 flex items-center gap-1 transition-colors"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span class="text-emerald-600">Đã sao chép</span>
                          </>
                        ) : (
                          <>
                            <Clipboard className="w-3.5 h-3.5" />
                            <span>Sao chép phản hồi</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Biểu tượng chờ phản hồi từ AI */}
          {isLoading && (
            <div class="flex items-start gap-3.5 mr-auto max-w-[80%]">
              <div class="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center font-bold text-sm bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-sm">
                AI
              </div>
              <div class="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm flex items-center gap-2 text-xs font-semibold text-slate-500">
                <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                <span>Trợ lý AI đang nghiên cứu tài liệu và trả lời...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Khung nhập tin nhắn phía dưới */}
        <div class="p-4 border-t border-slate-100 shrink-0 bg-white no-print">
          <form onSubmit={handleFormSubmit} class="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập thắc mắc hoặc câu hỏi của bạn về công tác Đội tại trường..."
              disabled={isLoading}
              class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all-300"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              class="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl disabled:opacity-40 shadow-md shadow-blue-50 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
