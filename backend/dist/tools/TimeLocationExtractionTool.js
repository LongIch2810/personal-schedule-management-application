"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeLocationExtractionTool = void 0;
const zod_1 = require("zod");
const tools_1 = require("@langchain/core/tools");
const prompts_1 = require("@langchain/core/prompts");
const google_genai_1 = require("@langchain/google-genai");
const dotenv = __importStar(require("dotenv"));
const utils_1 = require("../utils/utils");
dotenv.config();
const TimeLocationSchema = zod_1.z.object({
    start_time: zod_1.z
        .string()
        .describe("Thời gian bắt đầu sự kiện dưới dạng ISO8601 (không kèm múi giờ), ví dụ: '2025-11-01T10:00:00'."),
    end_time: zod_1.z
        .string()
        .describe("Thời gian kết thúc sự kiện dưới dạng ISO8601 (không kèm múi giờ), ví dụ: '2025-11-01T11:00:00'."),
    location: zod_1.z
        .string()
        .describe("Địa điểm diễn ra sự kiện, ví dụ: 'Bệnh viện Bạch Mai', 'Trường Đại học FPT',... Nếu không có trả về ''."),
});
const dateTimeNow = (0, utils_1.getVietnamNowISO)();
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
const promptTemplate = prompts_1.ChatPromptTemplate.fromMessages([
    ["system", systemPrompt],
    [
        "human",
        "Phân tích và trích xuất thông tin câu sau tiếng việt: {normalized_input}",
    ],
]);
const llm = new google_genai_1.ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    temperature: 0,
});
const structuredLLM = llm.withStructuredOutput(TimeLocationSchema);
const pipeline = promptTemplate.pipe(structuredLLM);
exports.TimeLocationExtractionTool = (0, tools_1.tool)((_a) => __awaiter(void 0, [_a], void 0, function* ({ normalized_input }) {
    const result = yield pipeline.invoke({ normalized_input });
    return {
        start_time: result.start_time && result.start_time.trim().length > 0
            ? result.start_time
            : null,
        end_time: result.end_time && result.end_time.trim().length > 0
            ? result.end_time
            : null,
        location: result.location && result.location.trim().length > 0
            ? result.location
            : null,
    };
}), {
    name: "time_location_extraction_tool",
    description: "Công cụ dùng LLM để phân tích câu tiếng Việt và trích xuất thời gian bắt đầu (start_time), thời gian kết thúc (end_time) dạng ISO8601 (YYYY-MM-DDThh:mm:ss, không kèm múi giờ) và địa điểm (location) của sự kiện, phục vụ trợ lý quản lý lịch trình cá nhân.",
    schema: zod_1.z.object({
        normalized_input: zod_1.z
            .string()
            .describe("Câu tiếng Việt cần phân tích và trích xuất thông tin thời gian/địa điểm."),
    }),
});
