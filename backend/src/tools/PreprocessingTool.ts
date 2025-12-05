// Tool LangChain dùng LLM để chuẩn hóa câu tiếng Việt (thêm dấu, bỏ teen-code, sửa lỗi chính tả nhẹ)
import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from "dotenv";
dotenv.config();

// Cấu trúc kết quả sau khi tiền xử lý
const PreprocessingSchema = z.object({
  normalized_text: z
    .string()
    .describe(
      "Câu tiếng Việt đã được chuẩn hóa, đầy đủ dấu, rõ nghĩa, không viết tắt, không teen-code."
    ),
});

export type PreprocessingResult = z.infer<typeof PreprocessingSchema>;

// Prompt mô tả rõ nhiệm vụ chuẩn hóa văn bản cho LLM
const systemPrompt = `
Bạn là công cụ tiền xử lý văn bản tiếng Việt cho trợ lý AI.

Nhiệm vụ của bạn:
- Nhận một câu hoặc đoạn tiếng Việt thô.
- Trả về phiên bản đã được chuẩn hóa.

Yêu cầu chuẩn hóa:
- Giữ nguyên ý nghĩa gốc.
- Thêm/sửa dấu tiếng Việt cho đúng.
- Mở rộng các từ viết tắt, teen-code, tiếng lóng thành từ đầy đủ, tự nhiên.
- Sửa một số lỗi chính tả rõ ràng.
- Loại bỏ emoji, ký tự rác, kí tự đặc biệt, khoảng trắng thừa ở đầu/cuối hoặc lặp nhiều lần.

Ràng buộc:
- Chỉ trả về đúng một chuỗi trong field "normalized_text".
- Không giải thích, không bình luận, không thêm field khác.
`;

// Prompt dạng hội thoại cho LLM
const promptTemplate = ChatPromptTemplate.fromMessages([
  ["system", systemPrompt],
  [
    "human",
    "Hãy chuẩn hóa câu/đoạn tiếng Việt sau thành dạng sạch, rõ nghĩa, có dấu đầy đủ:\n\n{text_input}",
  ],
]);

// Khởi tạo model Gemini từ Google, đọc model từ biến môi trường
const llm = new ChatGoogleGenerativeAI({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0,
});

// Yêu cầu LLM trả về dữ liệu đúng theo PreprocessingSchema
const structuredLLM = llm.withStructuredOutput(PreprocessingSchema);

// Pipeline = promptTemplate + LLM có cấu trúc
const pipeline = promptTemplate.pipe(structuredLLM);

// Tool để LangGraph gọi: nhận text_input, trả về normalized_text đã được chuẩn hóa
export const PreprocessingTool = tool(
  async ({ text_input }: { text_input: string }) => {
    const result: PreprocessingResult = await pipeline.invoke({ text_input });

    return {
      normalized_text: result.normalized_text.trim(),
    };
  },
  {
    name: "preprocessing_tool",
    description:
      "Chuẩn hóa câu tiếng Việt đầu vào: thêm dấu, bỏ viết tắt/teen-code, sửa chính tả nhẹ, loại bỏ khoảng trắng/emoji thừa nhưng giữ nguyên ý nghĩa.",
    schema: z.object({
      text_input: z
        .string()
        .describe(
          "Câu hoặc đoạn tiếng Việt gốc cần được tiền xử lý/chuẩn hóa."
        ),
    }),
  }
);
