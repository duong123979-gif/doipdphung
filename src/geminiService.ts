// Trình quản lý cuộc gọi API Gemini (Dual-mode: Server proxy + Client direct fallback)

const MODELS = ['gemini-3-pro-preview', 'gemini-3-flash-preview', 'gemini-2.5-flash'];

export interface GeminiResponse {
  text: string;
  modelUsed: string;
}

/**
 * Gọi Gemini AI với cơ chế tự động chuyển vùng dự phòng và lựa chọn API Key
 */
export async function callGemini(
  prompt: string,
  requestedModel?: string,
  systemInstruction?: string,
  modelIndex: number = 0
): Promise<GeminiResponse> {
  // Model đang thử nghiệm
  const currentModel = requestedModel || MODELS[modelIndex];

  // Bước 1: Thử gọi Server-side Proxy trước
  try {
    const serverResponse = await fetch("/api/gemini/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        model: currentModel,
        systemInstruction
      })
    });

    if (serverResponse.ok) {
      const data = await serverResponse.json();
      return {
        text: data.text,
        modelUsed: data.modelUsed || currentModel
      };
    }

    // Nếu server trả về lỗi 412 (server_missing_key), tức là server không có API key trong env
    // thì chúng ta sẽ bỏ qua server và thử sang chế độ gọi trực tiếp từ Client-side.
    const errData = await serverResponse.json().catch(() => ({}));
    if (serverResponse.status === 412 || errData.error === "server_missing_key") {
      console.log("Server thiếu API Key. Chuyển sang chế độ gọi trực tiếp phía Client...");
      return callClientDirectGemini(prompt, currentModel, systemInstruction, modelIndex);
    }

    // Với các lỗi mạng 500, 503, 504 và chúng ta còn model trong danh sách dự phòng
    if ([500, 503, 504].includes(serverResponse.status) && modelIndex < MODELS.length - 1) {
      console.warn(`Server trả về lỗi ${serverResponse.status}. Thử model tiếp theo...`);
      return callGemini(prompt, requestedModel, systemInstruction, modelIndex + 1);
    }

    throw new Error(errData.message || `Lỗi từ Server: ${serverResponse.status}`);
  } catch (error: any) {
    // Nếu lỗi kết nối (ví dụ không chạy server mà chạy static html file), chuyển thẳng sang Client-side direct
    if (error.message && (error.message.includes("Failed to fetch") || error.message.includes("fetch failed"))) {
      console.log("Không kết nối được server (chế độ Static SPA). Gọi trực tiếp phía Client...");
      return callClientDirectGemini(prompt, currentModel, systemInstruction, modelIndex);
    }

    // Nếu đã là lỗi nghiêm trọng, thử dự phòng
    if (modelIndex < MODELS.length - 1) {
      return callGemini(prompt, requestedModel, systemInstruction, modelIndex + 1);
    }
    throw error;
  }
}

/**
 * Gọi trực tiếp API Gemini từ Client bằng API Key của cá nhân lưu ở LocalStorage
 */
async function callClientDirectGemini(
  prompt: string,
  model: string,
  systemInstruction?: string,
  modelIndex: number = 0
): Promise<GeminiResponse> {
  const localApiKey = localStorage.getItem('gemini_api_key');
  if (!localApiKey) {
    throw new Error("api_key_required_vietnamese"); // Lỗi chưa nhập API Key tiếng Việt
  }

  try {
    // Với gọi trực tiếp, ghép systemInstruction vào prompt vì một số mẫu cũ không hỗ trợ tham số config riêng
    let finalPrompt = prompt;
    if (systemInstruction) {
      finalPrompt = `[HƯỚNG DẪN HỆ THỐNG]: ${systemInstruction}\n\n[YÊU CẦU]: ${prompt}`;
    }

    console.log(`Client: Gọi trực tiếp tới model ${model}...`);
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${localApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: finalPrompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 4096 }
        })
      }
    );

    // Chuyển đổi sang model tiếp theo nếu lỗi server hoặc quá tải
    if ([500, 503, 504].includes(response.status) && modelIndex < MODELS.length - 1) {
      console.warn(`Client nhận lỗi ${response.status}. Thử model tiếp theo...`);
      return callClientDirectGemini(prompt, MODELS[modelIndex + 1], systemInstruction, modelIndex + 1);
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error("Khóa API Key của bạn không hợp lệ hoặc đã hết hạn.");
    }
    if (response.status === 429) {
      throw new Error("Tài khoản của bạn đã vượt quá giới hạn tốc độ hoặc hết quota của Google.");
    }
    if (!response.ok) {
      throw new Error(`Lỗi kết nối API Google: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    if (!text) {
      throw new Error("Không thể trích xuất văn bản trả về từ Gemini.");
    }

    return {
      text,
      modelUsed: model
    };
  } catch (error: any) {
    if (error.message === "api_key_required_vietnamese" || error.message.includes("không hợp lệ") || error.message.includes("quota")) {
      throw error; // Giữ nguyên lỗi bảo mật/cấu hình
    }
    
    // Thử model dự phòng tiếp theo
    if (modelIndex < MODELS.length - 1) {
      console.log(`Lỗi gọi trực tiếp: ${error.message}. Thử chuyển sang model tiếp theo...`);
      return callClientDirectGemini(prompt, MODELS[modelIndex + 1], systemInstruction, modelIndex + 1);
    }
    throw error;
  }
}
