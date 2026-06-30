import React, { useState, useEffect, useRef } from 'react';
import { Award, BookOpen, Clock, Flame, Sparkles, CheckCircle, XCircle, RotateCcw, AlertCircle, HelpCircle, ArrowRight, FileCheck } from 'lucide-react';
import { TrainingSubject, TrainingQuestion, TrainingSession, Progress } from '../types';
import { callGemini } from '../geminiService';

interface TrainingProps {
  subjects: TrainingSubject[];
  questions: TrainingQuestion[];
  sessions: TrainingSession[];
  progress: Progress;
  onSaveSession: (session: TrainingSession, newProgress: Progress) => void;
  onNavigateToAI: (initialPrompt: string) => void;
}

export default function Training({
  subjects, questions, sessions, progress, onSaveSession, onNavigateToAI
}: TrainingProps) {
  // Quiz states
  const [stage, setStage] = useState<'hub' | 'quiz' | 'result'>('hub');
  const [selectedSubject, setSelectedSubject] = useState<TrainingSubject | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<TrainingQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({}); // Mapping questionId -> selectedOption
  const [isSubmitted, setIsSubmitted] = useState<Record<string, boolean>>({}); // Mapping questionId -> true
  const [score, setScore] = useState(0);

  // Timer states
  const [timeLeft, setTimeLeft] = useState(60); // 60s tổng thời gian bài thi
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // AI Tutor states
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  // 1. Bắt đầu Quiz
  const handleStartQuiz = (subject: TrainingSubject) => {
    setSelectedSubject(subject);
    const subQuestions = questions.filter(q => q.subjectId === subject.id);
    
    // Đảo ngẫu nhiên câu hỏi (hoặc lấy tối đa 4 câu)
    const sorted = [...subQuestions].slice(0, 4);
    setQuizQuestions(sorted);
    
    setCurrentIdx(0);
    setAnswers({});
    setIsSubmitted({});
    setStage('quiz');
    setTimeLeft(90); // Cho 90 giây làm bài
    setAiAnalysis('');
    
    startTimeRef.current = Date.now();
  };

  // 2. Chạy đồng hồ đếm ngược
  useEffect(() => {
    if (stage === 'quiz' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleAutoSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [stage, timeLeft]);

  // 3. Chọn đáp án
  const handleSelectOption = (questionId: string, option: string) => {
    if (isSubmitted[questionId]) return; // Đã xác nhận đáp án câu này rồi

    setAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));

    // Ghi nhận là đã submit đáp án của câu này để hiển thị sửa lỗi trực quan ngay
    setIsSubmitted(prev => ({
      ...prev,
      [questionId]: true
    }));
  };

  // 4. Hết giờ, tự động nộp bài
  const handleAutoSubmitQuiz = () => {
    handleFinishQuiz();
  };

  // 5. Kết thúc bài thi & tính điểm
  const handleFinishQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    let correctCount = 0;
    quizQuestions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const finalScore = Math.round((correctCount / quizQuestions.length) * 10); // Thang điểm 10
    const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000);

    setScore(finalScore);
    setStage('result');

    // Lưu phiên huấn luyện mới vào lịch sử
    if (selectedSubject) {
      const newSession: TrainingSession = {
        id: 'sess_' + Date.now(),
        subjectId: selectedSubject.id,
        score: finalScore,
        totalQuestions: quizQuestions.length,
        correctAnswers: correctCount,
        timeSpent,
        date: new Date().toISOString().split('T')[0]
      };

      // Cập nhật tiến độ của học sinh
      const newTotalAttempts = progress.totalAttempts + 1;
      const newAverageScore = Number(((progress.averageScore * progress.totalAttempts + finalScore) / newTotalAttempts).toFixed(2));
      const isStreakMaintained = true; // Giả lập duy trì streak
      const newStreakDays = isStreakMaintained ? progress.streakDays + 1 : 1;

      // Nhận diện chủ đề yếu nếu điểm thi dưới 8
      let newWeakTopics = [...progress.weakTopics];
      if (finalScore < 8 && !newWeakTopics.includes(selectedSubject.name)) {
        newWeakTopics.push(selectedSubject.name);
      } else if (finalScore >= 8 && newWeakTopics.includes(selectedSubject.name)) {
        newWeakTopics = newWeakTopics.filter(t => t !== selectedSubject.name);
      }

      onSaveSession(newSession, {
        totalAttempts: newTotalAttempts,
        averageScore: newAverageScore,
        streakDays: newStreakDays,
        weakTopics: newWeakTopics
      });
    }
  };

  // 6. Gemini AI Phân tích bài thi (AI Tutor)
  const handleAskAITutor = async () => {
    if (!selectedSubject) return;

    setIsLoadingAI(true);
    setAiAnalysis('');

    const wrongQuestions = quizQuestions.filter(q => answers[q.id] !== q.correctAnswer);
    const wrongCount = wrongQuestions.length;

    let quizSummaryText = `Tôi vừa hoàn thành bài trắc nghiệm nghiệp vụ Đội chủ đề **${selectedSubject.name}**.\n`;
    quizSummaryText += `Kết quả: Đúng ${quizQuestions.length - wrongCount}/${quizQuestions.length} câu. Đạt ${score}/10 điểm.\n\n`;

    if (wrongCount > 0) {
      quizSummaryText += `Các câu tôi đã trả lời SAI là:\n`;
      wrongQuestions.forEach((q, idx) => {
        quizSummaryText += `${idx + 1}. Câu hỏi: "${q.content}"\n`;
        quizSummaryText += `   - Đáp án tôi chọn: "${answers[q.id] || 'Chưa trả lời'}"\n`;
        quizSummaryText += `   - Đáp án đúng phải là: "${q.correctAnswer}"\n`;
        quizSummaryText += `   - Giải thích trong sách hướng dẫn: "${q.explanation}"\n\n`;
      });
    } else {
      quizSummaryText += `Tuyệt vời! Tôi đã trả lời đúng tất cả các câu hỏi.\n\n`;
    }

    const systemPrompt = "Bạn là Trợ lý AI Giáo viên Tổng phụ trách Đội trường THCS (AI Tutor). Hãy nhận xét về kết quả kiểm tra của học sinh, giải thích cặn kẽ vì sao họ sai và động viên họ tiếp tục học tập bằng giọng điệu gần gũi, ấm áp của người thầy.";
    const userPrompt = `${quizSummaryText}\nHãy giải thích ngắn gọn, dễ hiểu từng câu tôi đã làm sai và gợi ý mẹo ghi nhớ để lần sau tôi đạt điểm tối đa 10/10 nhé!`;

    try {
      const response = await callGemini(userPrompt, undefined, systemPrompt);
      setAiAnalysis(response.text);
    } catch (err: any) {
      setAiAnalysis("Rất tiếc, Trợ lý AI Tutor bận chút việc nên chưa phản hồi. Bạn có thể nhấn thử lại!");
    } finally {
      setIsLoadingAI(false);
    }
  };

  return (
    <div class="space-y-6">
      
      {/* 1. MÀN HÌNH CHÍNH (HUB KHU VỰC HUẤN LUYỆN) */}
      {stage === 'hub' && (
        <div class="space-y-6 animate-fade-in">
          
          {/* Dashboard tiến độ học tập */}
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Header giới thiệu */}
            <div class="md:col-span-1 space-y-2 flex flex-col justify-center border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0 md:pr-6">
              <div class="bg-gradient-to-tr from-blue-600 to-indigo-600 w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 class="font-sans font-bold text-base text-slate-800">Sát Hạch Nghiệp Vụ</h3>
              <p class="text-xs text-slate-400 font-medium leading-relaxed">Trang bị kiến thức điều lệ Đội và kỹ năng Sao Đỏ cho đội cờ đỏ.</p>
            </div>

            {/* Chỉ số 1: Chuỗi ngày */}
            <div class="flex items-center gap-4 bg-amber-50/50 p-4 rounded-xl border border-amber-100/30">
              <Flame className="w-10 h-10 text-amber-500 fill-amber-400" />
              <div>
                <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Ngày học liên tục</span>
                <span class="text-2xl font-black text-amber-700 block">{progress.streakDays} ngày</span>
              </div>
            </div>

            {/* Chỉ số 2: Số lần thi */}
            <div class="flex items-center gap-4 bg-blue-50/50 p-4 rounded-xl border border-blue-100/30">
              <Award className="w-10 h-10 text-blue-500" />
              <div>
                <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Số bài thi đã làm</span>
                <span class="text-2xl font-black text-blue-700 block">{progress.totalAttempts} bài</span>
              </div>
            </div>

            {/* Chỉ số 3: Điểm trung bình */}
            <div class="flex items-center gap-4 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/30">
              <CheckCircle className="w-10 h-10 text-emerald-500" />
              <div>
                <span class="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Điểm thi trung bình</span>
                <span class="text-2xl font-black text-emerald-700 block">{progress.averageScore} / 10</span>
              </div>
            </div>

          </div>

          {/* Cảnh báo chủ đề yếu (nếu có) */}
          {progress.weakTopics.length > 0 && (
            <div class="bg-rose-50 border border-rose-100 rounded-xl p-4 flex gap-3 text-rose-800">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div class="text-xs font-semibold">
                <p class="font-bold text-rose-900">⚠️ Chủ đề cần cải thiện thêm:</p>
                <p class="mt-1 text-rose-700 font-medium">Bạn có điểm sát hạch hơi thấp ở chủ đề: <span class="font-bold underline">{progress.weakTopics.join(', ')}</span>. Hãy ôn luyện lại để nâng cao nghiệp vụ chấm điểm nhé!</p>
              </div>
            </div>
          )}

          {/* GRID DANH SÁCH CHỦ ĐỀ SÁT HẠCH */}
          <div>
            <h4 class="font-sans font-bold text-sm text-slate-700 uppercase tracking-widest mb-4">Các môn học / Chủ đề huấn luyện</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              {subjects.map((sub) => {
                // Đếm số lần đã làm chủ đề này
                const attemptsCount = sessions.filter(s => s.subjectId === sub.id).length;
                return (
                  <div key={sub.id} class="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between hover:border-blue-200 transition-all-300">
                    <div class="space-y-3">
                      <div class="flex items-center justify-between">
                        <div class="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <span class="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                          {attemptsCount} lần thi
                        </span>
                      </div>

                      <div class="space-y-1">
                        <h5 class="text-sm font-bold text-slate-800">{sub.name}</h5>
                        <p class="text-xs text-slate-400 font-medium leading-relaxed">{sub.description}</p>
                      </div>
                    </div>

                    <div class="mt-5 pt-4 border-t border-slate-50 flex items-center justify-between">
                      <span class="text-xs font-bold text-blue-600 font-mono">
                        {sub.questionsCount} câu hỏi chuẩn
                      </span>
                      
                      <button
                        onClick={() => handleStartQuiz(sub)}
                        class="flex items-center gap-1.5 bg-blue-600 text-white font-sans text-xs font-bold py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <span>Bắt đầu</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lịch sử sát hạch gần đây */}
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h4 class="font-sans font-bold text-xs text-slate-400 uppercase tracking-widest mb-4">LỊCH SỬ HUẤN LUYỆN GẦN ĐÂY</h4>
            {sessions.length === 0 ? (
              <p class="text-xs text-slate-400 font-medium text-center py-6">Chưa có bài kiểm tra nào được lưu.</p>
            ) : (
              <div class="space-y-3">
                {sessions.map((sess) => {
                  const sub = subjects.find(s => s.id === sess.subjectId);
                  return (
                    <div key={sess.id} class="flex items-center justify-between p-3 rounded-xl border border-slate-50 hover:bg-slate-50/50 text-xs">
                      <div class="flex items-center gap-3">
                        <div class="w-2 h-2 rounded-full bg-emerald-500" />
                        <div>
                          <p class="font-bold text-slate-800">{sub ? sub.name : 'Chủ đề'}</p>
                          <p class="text-[10px] text-slate-400 mt-0.5">Ngày làm: {sess.date} • Thời gian: {sess.timeSpent} giây</p>
                        </div>
                      </div>
                      <div class="flex items-center gap-3">
                        <span class="text-slate-400 font-medium">Đúng {sess.correctAnswers}/{sess.totalQuestions}</span>
                        <span class="font-extrabold text-blue-700 bg-blue-50 px-2 py-1 rounded">
                          {sess.score} / 10
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* 2. MÀN HÌNH LÀM BÀI TRẮC NGHIỆM */}
      {stage === 'quiz' && selectedSubject && (
        <div class="max-w-2xl mx-auto space-y-6 animate-fade-in">
          
          {/* Header thi: Tiến độ & Đồng hồ đếm ngược */}
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold text-slate-500 uppercase">Chủ đề:</span>
              <span class="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">{selectedSubject.name}</span>
            </div>

            {/* Đồng hồ đếm ngược */}
            <div class={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold font-mono ${
              timeLeft <= 15 ? 'bg-rose-50 border-rose-200 text-rose-700 animate-pulse' : 'bg-slate-50 border-slate-100 text-slate-700'
            }`}>
              <Clock className="w-4 h-4 shrink-0" />
              <span>Thời gian: {timeLeft} giây</span>
            </div>
          </div>

          {/* Tiến độ câu hỏi */}
          <div class="w-full bg-slate-100 rounded-full h-2">
            <div 
              class="bg-blue-600 h-2 rounded-full transition-all-300"
              style={{ width: `${((currentIdx + 1) / quizQuestions.length) * 100}%` }}
            />
          </div>

          {/* Câu hỏi Card hiện tại */}
          {quizQuestions.length > 0 && (
            <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
              
              {/* Question metadata */}
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-blue-600 uppercase tracking-widest">
                  CÂU HỎI {currentIdx + 1} / {quizQuestions.length}
                </span>
                <span class={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                  quizQuestions[currentIdx].difficulty === 'easy' ? 'bg-emerald-50 text-emerald-700' :
                  quizQuestions[currentIdx].difficulty === 'medium' ? 'bg-amber-50 text-amber-700' :
                  'bg-rose-50 text-rose-700'
                }`}>
                  Độ khó: {quizQuestions[currentIdx].difficulty === 'easy' ? 'Dễ' : quizQuestions[currentIdx].difficulty === 'medium' ? 'Vừa' : 'Khó'}
                </span>
              </div>

              {/* Nội dung câu hỏi */}
              <h4 class="font-sans font-extrabold text-base text-slate-800 leading-snug">
                {quizQuestions[currentIdx].content}
              </h4>

              {/* Danh sách Lựa chọn đáp án */}
              <div class="space-y-3 pt-2">
                {quizQuestions[currentIdx].options.map((opt, idx) => {
                  const qId = quizQuestions[currentIdx].id;
                  const isSelected = answers[qId] === opt;
                  const hasSubmitted = isSubmitted[qId];
                  const isCorrectAnswer = opt === quizQuestions[currentIdx].correctAnswer;

                  let optStyle = 'border-slate-100 hover:bg-slate-50/50';
                  let iconElement = null;

                  if (hasSubmitted) {
                    if (isCorrectAnswer) {
                      optStyle = 'border-emerald-200 bg-emerald-50/30 text-emerald-800 font-semibold';
                      iconElement = <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />;
                    } else if (isSelected) {
                      optStyle = 'border-rose-200 bg-rose-50/30 text-rose-800 font-semibold';
                      iconElement = <XCircle className="w-4 h-4 text-rose-600 shrink-0" />;
                    } else {
                      optStyle = 'border-slate-50 opacity-60';
                    }
                  } else if (isSelected) {
                    optStyle = 'border-blue-300 bg-blue-50/30 text-blue-800 font-semibold';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={hasSubmitted}
                      onClick={() => handleSelectOption(qId, opt)}
                      class={`w-full p-4 rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-3 transition-all-300 ${optStyle}`}
                    >
                      <span>{opt}</span>
                      {iconElement}
                    </button>
                  );
                })}
              </div>

              {/* Giải thích trực quan khi học sinh đã chọn câu này */}
              {isSubmitted[quizQuestions[currentIdx].id] && (
                <div class="bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-xs text-blue-800 leading-relaxed">
                  <div class="flex items-center gap-1.5 font-bold mb-1 text-blue-900">
                    <HelpCircle className="w-4 h-4 text-blue-600" />
                    <span>Giải thích nghiệp vụ Đội:</span>
                  </div>
                  <p>{quizQuestions[currentIdx].explanation}</p>
                </div>
              )}

              {/* Nút điều hướng tiếp theo */}
              <div class="pt-4 border-t border-slate-50 flex justify-end">
                {currentIdx < quizQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIdx(prev => prev + 1)}
                    disabled={!isSubmitted[quizQuestions[currentIdx].id]}
                    class="flex items-center gap-1.5 bg-blue-600 text-white font-sans text-xs font-bold py-2.5 px-4 rounded-xl shadow-md hover:bg-blue-700 disabled:opacity-40 transition-colors"
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleFinishQuiz}
                    disabled={!isSubmitted[quizQuestions[currentIdx].id]}
                    class="flex items-center gap-1.5 bg-emerald-600 text-white font-sans text-xs font-bold py-2.5 px-4 rounded-xl shadow-md hover:bg-emerald-700 disabled:opacity-40 transition-colors"
                  >
                    <span>Hoàn thành bài thi</span>
                    <CheckCircle className="w-4 h-4" />
                  </button>
                )}
              </div>

            </div>
          )}
        </div>
      )}

      {/* 3. MÀN HÌNH BẢNG ĐIỂM KẾT QUẢ & TRỢ LÝ AI TUTOR */}
      {stage === 'result' && selectedSubject && (
        <div class="max-w-2xl mx-auto space-y-6 animate-fade-in">
          
          {/* Bảng điểm chính */}
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center space-y-5 relative overflow-hidden">
            <div class="absolute -right-12 -top-12 bg-blue-600/5 w-40 h-40 rounded-full" />
            
            <div class="p-3 bg-blue-50 text-blue-600 rounded-2xl w-12 h-12 mx-auto flex items-center justify-center">
              <Award className="w-6 h-6 text-blue-600" />
            </div>

            <div class="space-y-1">
              <h3 class="font-sans font-bold text-lg text-slate-800">Hoàn Thành Sát Hạch!</h3>
              <p class="text-xs text-slate-400 font-medium">Chủ đề: {selectedSubject.name}</p>
            </div>

            <div class="py-4">
              <span class="text-5xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {score} <span class="text-xs text-slate-400 font-normal">/ 10 điểm</span>
              </span>
              <p class="text-xs font-semibold text-slate-500 mt-2">
                Trả lời đúng {quizQuestions.filter(q => answers[q.id] === q.correctAnswer).length} trên tổng số {quizQuestions.length} câu hỏi.
              </p>
            </div>

            {/* Các tùy chọn nút */}
            <div class="flex items-center justify-center gap-3">
              <button
                onClick={() => setStage('hub')}
                class="flex items-center gap-1.5 bg-slate-50 text-slate-700 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Về trang chủ</span>
              </button>

              <button
                onClick={() => handleStartQuiz(selectedSubject)}
                class="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                <span>Làm lại đề này</span>
              </button>
            </div>
          </div>

          {/* PHẦN TRỢ LÝ AI TUTOR GIẢI THÍCH LỖI SAI */}
          <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            
            <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-amber-50/10">
              <div class="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-200" />
                <div>
                  <h4 class="font-sans font-bold text-sm text-slate-800">Phản hồi thông minh của AI Tutor</h4>
                  <p class="text-[11px] text-slate-400 font-medium">Trợ lý AI phân tích lỗi sai và đề xuất phương án ôn thi</p>
                </div>
              </div>

              {!aiAnalysis && (
                <button
                  onClick={() => handleAskAITutor()}
                  disabled={isLoadingAI}
                  class="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isLoadingAI ? 'Đang phân tích...' : 'AI giải thích lỗi sai'}
                </button>
              )}
            </div>

            {/* Khung hiển thị phân tích */}
            {(isLoadingAI || aiAnalysis) && (
              <div class="p-5 space-y-4">
                {isLoadingAI ? (
                  <div class="space-y-3 py-4">
                    <div class="flex items-center gap-2 text-xs font-semibold text-slate-500 animate-pulse">
                      <Clock className="w-4 h-4 animate-spin text-blue-500" />
                      <span>AI đang đọc bài thi của bạn và biên soạn giáo án giải thích...</span>
                    </div>
                    <div class="h-4 bg-slate-100 rounded w-5/6 animate-pulse" />
                    <div class="h-4 bg-slate-100 rounded w-full animate-pulse" />
                    <div class="h-4 bg-slate-100 rounded w-2/3 animate-pulse" />
                  </div>
                ) : (
                  <div class="prose prose-sm text-xs leading-relaxed text-slate-700 whitespace-pre-wrap font-medium">
                    {aiAnalysis}
                  </div>
                )}
              </div>
            )}

            {/* Trực quan hóa gợi ý học tập sâu */}
            <div class="bg-slate-50 p-4 border-t border-slate-100 text-xs font-medium text-slate-600 flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Gợi ý: Bạn có thể sao chép phần phân tích này hoặc chuyển trực tiếp cuộc hội thoại sang Tab Chat AI!</span>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
