import express from "express";
import path from "path";
import fs from "fs";
import AdmZip from "adm-zip";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Cho phép parse JSON body
app.use(express.json({ limit: '10mb' }));

// Khởi tạo Gemini AI Client phía Server
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Server: Khởi tạo GoogleGenAI thành công với API Key hệ thống.");
  } catch (err) {
    console.error("Server: Lỗi khi khởi tạo GoogleGenAI:", err);
  }
} else {
  console.log("Server: Không thấy GEMINI_API_KEY trong env. Client sẽ sử dụng API Key lưu cục bộ.");
}

// Danh sách models hỗ trợ và dự phòng
const MODELS_FALLBACK = ['gemini-3-pro-preview', 'gemini-3-flash-preview', 'gemini-2.5-flash'];

// 1. API: Kiểm tra trạng thái máy chủ và kết nối Gemini
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasServerApiKey: !!apiKey,
    serverTime: new Date().toISOString()
  });
});

// 2. API: Gọi Gemini AI Proxy (Server-side)
app.post("/api/gemini/generate", async (req, res) => {
  const { prompt, model: requestedModel, systemInstruction } = req.body;

  if (!prompt) {
    res.status(400).json({ error: "Nội dung yêu cầu (prompt) không được để trống." });
    return;
  }

  // Nếu server chưa được cấu hình API Key, trả về mã lỗi cụ thể để Client biết và dùng API Key cá nhân
  if (!ai || !apiKey) {
    res.status(412).json({
      error: "server_missing_key",
      message: "Server chưa cấu hình GEMINI_API_KEY. Vui lòng cấu hình trên Settings của AI Studio hoặc nhập API Key cá nhân của bạn trong bảng Settings của ứng dụng."
    });
    return;
  }

  // Xác định danh sách models thử nghiệm (ưu tiên model được yêu cầu)
  const modelsToTry = requestedModel 
    ? [requestedModel, ...MODELS_FALLBACK.filter(m => m !== requestedModel)]
    : MODELS_FALLBACK;

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`Server: Đang gọi model ${modelName}...`);
      
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: systemInstruction ? { systemInstruction } : undefined
      });

      const responseText = response.text;
      if (responseText) {
        console.log(`Server: Gọi model ${modelName} thành công.`);
        res.json({
          text: responseText,
          modelUsed: modelName
        });
        return; // Đã thành công, thoát khỏi hàm
      }
    } catch (err: any) {
      console.error(`Server: Thử model ${modelName} thất bại:`, err.message || err);
      lastError = err;
      
      // Nếu là lỗi phân quyền (401/403) hoặc lỗi sai API key, trả về ngay chứ không cần thử tiếp
      const status = err.status || (err.response && err.response.status);
      if (status === 401 || status === 403) {
        res.status(status).json({
          error: "auth_error",
          message: "API Key được cấu hình trên server không hợp lệ hoặc không có quyền truy cập."
        });
        return;
      }
    }
  }

  // Nếu thử hết tất cả các model mà vẫn lỗi
  res.status(500).json({
    error: "gemini_error",
    message: lastError?.message || "Tất cả các model Gemini đều không phản hồi. Vui lòng kiểm tra lại quota hoặc thử lại sau.",
    details: lastError?.toString()
  });
});

// 3. API: Tải mã nguồn dự án dưới dạng file .ZIP trực tiếp
app.get("/api/download-zip", (req, res) => {
  try {
    console.log("Server: Bắt đầu nén toàn bộ thư mục dự án...");
    const zip = new AdmZip();
    const workspaceRoot = process.cwd();

    // Hàm đệ quy quét tất cả tệp tin và thư mục (loại trừ các thư mục rác, build và thư viện)
    const addLocalFolderRecursive = (localPath: string, zipPath: string) => {
      const items = fs.readdirSync(localPath);
      for (const item of items) {
        const fullPath = path.join(localPath, item);
        const stat = fs.statSync(fullPath);

        // Các thư mục hoặc tệp tin cần loại bỏ khi tải mã nguồn
        if (stat.isDirectory()) {
          if (
            item === "node_modules" || 
            item === "dist" || 
            item === ".git" || 
            item === ".aistudio" || 
            item === ".next"
          ) {
            continue;
          }
          addLocalFolderRecursive(fullPath, path.join(zipPath, item));
        } else {
          if (
            item.endsWith(".zip") || 
            item === "server.js" || 
            item === ".DS_Store"
          ) {
            continue;
          }
          const fileContent = fs.readFileSync(fullPath);
          zip.addFile(path.join(zipPath, item).replace(/\\/g, '/'), fileContent);
        }
      }
    };

    addLocalFolderRecursive(workspaceRoot, "");

    const zipBuffer = zip.toBuffer();
    
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename=LienDoi_THCS_SourceCode.zip');
    res.send(zipBuffer);
    console.log("Server: Gửi file ZIP mã nguồn thành công.");
  } catch (err: any) {
    console.error("Server: Lỗi khi tạo file ZIP mã nguồn:", err);
    res.status(500).json({ error: "Lỗi tạo file ZIP mã nguồn: " + err.message });
  }
});

// Tích hợp Vite làm middleware cho môi trường phát triển (Development)
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Server: Chạy ở chế độ DEVELOPMENT...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Server: Chạy ở chế độ PRODUCTION...");
    const distPath = path.join(process.cwd(), 'dist');
    // Phục vụ thư mục static build
    app.use(express.static(distPath));
    // Fallback cho React SPA
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server khởi động thất bại:", err);
});
