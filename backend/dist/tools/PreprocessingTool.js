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
exports.PreprocessingTool = void 0;
const zod_1 = require("zod");
const tools_1 = require("@langchain/core/tools");
const prompts_1 = require("@langchain/core/prompts");
const google_genai_1 = require("@langchain/google-genai");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const PreprocessingSchema = zod_1.z.object({
    normalized_text: zod_1.z
        .string()
        .describe("Câu tiếng Việt đã được chuẩn hóa, đầy đủ dấu, rõ nghĩa, không viết tắt, không teen-code."),
});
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
const promptTemplate = prompts_1.ChatPromptTemplate.fromMessages([
    ["system", systemPrompt],
    [
        "human",
        "Hãy chuẩn hóa câu/đoạn tiếng Việt sau thành dạng sạch, rõ nghĩa, có dấu đầy đủ:\n\n{text_input}",
    ],
]);
const llm = new google_genai_1.ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    temperature: 0,
});
const structuredLLM = llm.withStructuredOutput(PreprocessingSchema);
const pipeline = promptTemplate.pipe(structuredLLM);
exports.PreprocessingTool = (0, tools_1.tool)((_a) => __awaiter(void 0, [_a], void 0, function* ({ text_input }) {
    const result = yield pipeline.invoke({ text_input });
    return {
        normalized_text: result.normalized_text.trim(),
    };
}), {
    name: "preprocessing_tool",
    description: "Chuẩn hóa câu tiếng Việt đầu vào: thêm dấu, bỏ viết tắt/teen-code, sửa chính tả nhẹ, loại bỏ khoảng trắng/emoji thừa nhưng giữ nguyên ý nghĩa.",
    schema: zod_1.z.object({
        text_input: zod_1.z
            .string()
            .describe("Câu hoặc đoạn tiếng Việt gốc cần được tiền xử lý/chuẩn hóa."),
    }),
});
