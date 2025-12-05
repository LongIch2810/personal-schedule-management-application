// Tool LangChain dùng LLM để trích xuất thời gian bắt đầu/kết thúc và địa điểm từ câu tiếng Việt
import { date, z } from "zod";
import { tool } from "@langchain/core/tools";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from "dotenv";
import { getVietnamNowISO } from "../utils/utils";
dotenv.config();

// Cấu trúc kết quả trích xuất thời gian & địa điểm
const TimeLocationSchema = z.object({
  start_time: z
    .string()
    .describe(
      "Thời gian bắt đầu sự kiện dưới dạng ISO8601 (không kèm múi giờ), ví dụ: '2025-11-01T10:00:00'."
    ),

  end_time: z
    .string()
    .describe(
      "Thời gian kết thúc sự kiện dưới dạng ISO8601 (không kèm múi giờ), ví dụ: '2025-11-01T11:00:00'."
    ),

  location: z
    .string()
    .describe(
      "Địa điểm diễn ra sự kiện, ví dụ: 'Bệnh viện Bạch Mai', 'Trường Đại học FPT',... Nếu không có trả về ''."
    ),
});

export type TimeLocation = z.infer<typeof TimeLocationSchema>;

// Lấy thời gian hiện tại theo giờ Việt Nam để làm mốc hiểu các câu "hôm nay", "mai", ...
const dateTimeNow = getVietnamNowISO();

// Prompt mô tả chi tiết nhiệm vụ trích xuất thời gian & địa điểm cho LLM
const systemPrompt = `
Bạn là công cụ trích xuất lịch trình.

- Thời gian hiện tại (giờ Việt Nam) dạng ISO8601: ${dateTimeNow}
- Input: một câu tiếng Việt của người dùng.
- Output: 3 trường theo TimeLocationSchema:
  - start_time: "YYYY-MM-DDThh:mm:ss" hoặc "".
  - end_time: "YYYY-MM-DDThh:mm:ss" hoặc "".
  - location: chuỗi, hoặc "".

Quy tắc:
1) Dùng ${dateTimeNow} làm mốc để hiểu "hôm nay", "mai", "thứ Hai", "cuối tuần", v.v.
2) Có NGÀY mà không có GIỜ → dùng giờ/phút/giây từ ${dateTimeNow}.
3) Có GIỜ mà không có NGÀY → dùng ngày (YYYY-MM-DD) từ ${dateTimeNow}.
4) Không có bất kỳ thông tin thời gian rõ ràng → start_time = "" và end_time = "".
5) Dùng ${dateTimeNow} làm mốc nếu thời gian bắt đầu bé hơn mốc -> start_time = "".
6) Nếu không thấy địa điểm → location = "".

Chỉ trả về đúng 3 trường: start_time, end_time, location. Không giải thích, không hội thoại.
`;

// Prompt dạng hội thoại cho LLM
const promptTemplate = ChatPromptTemplate.fromMessages([
  ["system", systemPrompt],
  [
    "human",
    "Phân tích và trích xuất thông tin câu sau tiếng việt: {normalized_input}",
  ],
]);

// Khởi tạo model Gemini từ Google, đọc model từ biến môi trường
const llm = new ChatGoogleGenerativeAI({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0,
});

// Yêu cầu LLM trả kết quả đúng theo TimeLocationSchema
const structuredLLM = llm.withStructuredOutput(TimeLocationSchema);

// Pipeline = promptTemplate + LLM
const pipeline = promptTemplate.pipe(structuredLLM);
// Tool để LangGraph gọi: nhận normalized_input, trả về start_time, end_time, location (hoặc null nếu không tìm được)
export const TimeLocationExtractionTool = tool(
  async ({ normalized_input }: { normalized_input: string }) => {
    const result: TimeLocation = await pipeline.invoke({ normalized_input });

    return {
      start_time:
        result.start_time && result.start_time.trim().length > 0
          ? result.start_time
          : null,
      end_time:
        result.end_time && result.end_time.trim().length > 0
          ? result.end_time
          : null,
      location:
        result.location && result.location.trim().length > 0
          ? result.location
          : null,
    };
  },
  {
    name: "time_location_extraction_tool",
    description:
      "Công cụ dùng LLM để phân tích câu tiếng Việt và trích xuất thời gian bắt đầu (start_time), thời gian kết thúc (end_time) dạng ISO8601 (YYYY-MM-DDThh:mm:ss, không kèm múi giờ) và địa điểm (location) của sự kiện, phục vụ trợ lý quản lý lịch trình cá nhân.",
    schema: z.object({
      normalized_input: z
        .string()
        .describe(
          "Câu tiếng Việt cần phân tích và trích xuất thông tin thời gian/địa điểm."
        ),
    }),
  }
);
