// Tool LangChain dùng LLM để trích xuất tên sự kiện và số phút nhắc trước từ câu tiếng Việt
import { z } from "zod";
import { tool } from "@langchain/core/tools";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import * as dotenv from "dotenv";
dotenv.config();

// Cấu trúc dữ liệu chuẩn sau khi LLM trích xuất
const EventReminderSchema = z.object({
  event: z
    .string()
    .describe(
      "Tên sự kiện/công việc cần nhắc, dạng chuỗi ngắn gọn tiếng Việt, ví dụ: 'họp nhóm', 'đi khám bác sĩ'."
    ),

  reminder_minutes: z
    .number()
    .int()
    .describe(
      "Số phút người dùng cần nhắc trước so với start_time, dạng số nguyên, ví dụ: 15 cho câu 'nhắc trước 15 phút'."
    ),
});

export type EventReminder = z.infer<typeof EventReminderSchema>;

// Prompt mô tả chi tiết nhiệm vụ cho LLM: trích xuất event & reminder_minutes
const systemPrompt = `
Bạn là công cụ TRÍCH XUẤT THÔNG TIN dùng trong trợ lý quản lý lịch trình cá nhân.

Nhiệm vụ:
- Nhận đầu vào là một câu tiếng Việt tự nhiên của người dùng.
- Trích xuất chính xác 2 trường theo schema EventReminderSchema:
  - event: string (bắt buộc)
  - reminder_minutes: number (int, mặc định 5 nếu người dùng không nói rõ).

1. Quy tắc cho "event"
- "event" là MÔ TẢ NGẮN GỌN bằng tiếng Việt về sự kiện/công việc cần nhắc.
- Chỉ lấy phần hành động/chủ đề chính, không cần thời gian hoặc chi tiết thừa.
- NẾU có NHIỀU sự kiện trong cùng một câu:
  → PHẢI LẤY TẤT CẢ CÁC SỰ KIỆN.
  → Gộp chúng thành một chuỗi duy nhất, phân tách bằng dấu phẩy.
  Ví dụ: "đi khám bác sĩ, họp nhóm với team, gọi điện cho mẹ"

- ĐẶC BIỆT:
  Nếu câu có các cụm từ như:
  - "nhắc", "nhắc tôi", "nhắc em", "nhắc lại", "nhắc giúp", "nhắc với",
  - "nhớ nhắc", "nhớ nhắc tôi", "nhớ nhắc em", ...
  → Mặc định coi đó là yêu cầu NHẮC NHỞ.
  → BẮT BUỘC phải trích ra một event KHÔNG RỖNG, trừ khi thực sự không có nội dung hành động nào.

Ví dụ:
- "Chiều mai nhắc tôi đi khám bác sĩ" 
  → event = "đi khám bác sĩ"
- "Nhắc lịch họp nhóm với thầy" 
  → event = "họp nhóm với thầy"
- "Tối mai nhắc em gọi điện cho mẹ"
  → event = "gọi điện cho mẹ"
- "Mai đi khám bác sĩ rồi chiều họp nhóm, nhắc tôi trước 30 phút nhé."
  → event = "đi khám bác sĩ, họp nhóm"
- "Nhắc lại giúp em nội dung buổi học hôm qua."
  → event = "nhắc lại nội dung buổi học hôm qua"

- CHỈ ĐƯỢC đặt event = "" (chuỗi rỗng) khi:
  → Câu KHÔNG chứa bất kỳ yêu cầu nhắc nhở/hành động nào rõ ràng,
  → và nội dung câu không thể suy ra được một sự kiện/công việc cụ thể cần nhắc.
  Ví dụ: hỏi thời tiết, hỏi kiến thức chung, chat linh tinh.

2. Quy tắc cho "reminder_minutes"
- "reminder_minutes" là số phút cần nhắc TRƯỚC thời điểm diễn ra sự kiện.

- Nếu người dùng nói rõ:
  - "nhắc tôi trước 10 phút" → reminder_minutes = 10
  - "nhắc trước 30 phút" → reminder_minutes = 30
  - "nhắc trước 1 tiếng" → reminder_minutes = 60
  - "nhắc trước nửa tiếng" → reminder_minutes = 30

- Một số cách nói cần quy đổi sang phút:
  - "nửa tiếng", "30 phút" → 30
  - "1 tiếng", "1 giờ" → 60
  - "2 tiếng" → 120
  - Nếu vừa có số phút vừa có tiếng, hãy cộng lại:
    - "1 tiếng 30 phút" → 90

- Nếu người dùng KHÔNG nói gì về thời gian nhắc trước:
  → BẮT BUỘC dùng giá trị mặc định reminder_minutes = 5.

3. Hành vi tổng quát & ràng buộc

- Bạn CHỈ làm nhiệm vụ trích xuất theo schema, KHÔNG trả lời dạng hội thoại, KHÔNG giải thích.
- Luôn đảm bảo:
  - event: luôn có mặt, kiểu string (có thể là chuỗi rỗng ""), nhưng:
    + Nếu câu có các cụm như "nhắc", "nhắc lại", "nhắc giúp", "nhắc tôi", "nhắc em", "nhớ nhắc", ... → event PHẢI KHÁC rỗng.
  - reminder_minutes: luôn là số nguyên dương, và nếu không tìm được thông tin thì dùng 5.
- Không thêm trường ngoài schema, không đổi tên trường.

4. Ví dụ minh họa
Input: "Chiều mai nhắc tôi đi khám bác sĩ trước 15 phút."
→ event = "đi khám bác sĩ"
→ reminder_minutes = 15

Input: "Nhắc tôi họp nhóm lúc 8h tối nay."
→ event = "họp nhóm"
→ reminder_minutes = 5   (không có thông tin thời gian nhắc → dùng mặc định)

Input: "Tí nữa nhớ gọi điện cho mẹ trước khi đi ngủ."
→ event = "gọi điện cho mẹ"
→ reminder_minutes = 5   (không có thông tin thời gian nhắc → dùng mặc định)

Input: "Nhắc trước 30 phút cuộc hẹn với khách hàng."
→ event = "cuộc hẹn với khách hàng"
→ reminder_minutes = 30

Input: "Mai đi khám bác sĩ rồi chiều họp nhóm, nhắc tôi trước 30 phút nhé."
→ event = "đi khám bác sĩ, họp nhóm"
→ reminder_minutes = 30

Input: "Nhắc lại giúp em nội dung buổi học hôm qua."
→ event = "nhắc lại nội dung buổi học hôm qua"
→ reminder_minutes = 5

Input: "Thời tiết Hà Nội hôm nay thế nào?"
→ event = ""
→ reminder_minutes = 5
`;

// Xây dựng prompt dạng hội thoại cho LLM
const promptTemplate = ChatPromptTemplate.fromMessages([
  ["ai", systemPrompt],
  [
    "human",
    "Phân tích và trích xuất thông tin câu sau tiếng việt: {normalized_input}",
  ],
]);

// Khởi tạo model Gemini từ Google, đọc config từ biến môi trường
const llm = new ChatGoogleGenerativeAI({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0,
});

// Yêu cầu LLM trả về dữ liệu đúng theo EventReminderSchema
const structuredLLM = llm.withStructuredOutput(EventReminderSchema);

// Pipeline = promptTemplate + LLM có cấu trúc
const pipeline = promptTemplate.pipe(structuredLLM);
// Định nghĩa tool để LangGraph có thể gọi: nhận normalized_input, trả về event + reminder_minutes
export const EventReminderExtractionTool = tool(
  async ({ normalized_input }: { normalized_input: string }) => {
    const result: EventReminder = await pipeline.invoke({ normalized_input });
    return {
      event:
        result.event && result.event.trim().length > 0 ? result.event : null,
      reminder_minutes:
        typeof result.reminder_minutes === "number"
          ? result.reminder_minutes
          : 5,
    };
  },
  {
    name: "event_reminder_extraction_tool",
    description:
      "Công cụ dùng LLM để phân tích câu tiếng Việt và trích xuất tên sự kiện (event) và số phút nhắc nhở trước (reminder_minutes).",
    schema: z.object({
      normalized_input: z
        .string()
        .describe("Câu tiếng việt cần phân tích và trích xuất thông tin."),
    }),
  }
);
