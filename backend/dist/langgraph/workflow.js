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
const dotenv = __importStar(require("dotenv"));
const langgraph_1 = require("@langchain/langgraph");
const EventReminderExtractionTool_1 = require("../tools/EventReminderExtractionTool");
const TimeLocationExtractionTool_1 = require("../tools/TimeLocationExtractionTool");
const PreprocessingTool_1 = require("../tools/PreprocessingTool");
dotenv.config();
const workflowState = langgraph_1.Annotation.Root({
    text_input: (0, langgraph_1.Annotation)(),
    normalized_text: (0, langgraph_1.Annotation)(),
    event: (0, langgraph_1.Annotation)(),
    start_time: (0, langgraph_1.Annotation)(),
    end_time: (0, langgraph_1.Annotation)(),
    location: (0, langgraph_1.Annotation)(),
    reminder_minutes: (0, langgraph_1.Annotation)(),
    missing_fields: (0, langgraph_1.Annotation)(),
    ready: (0, langgraph_1.Annotation)(),
    error: (0, langgraph_1.Annotation)(),
    final_result: (0, langgraph_1.Annotation)(),
});
function runTool(tool, args) {
    return __awaiter(this, void 0, void 0, function* () {
        const res = yield tool.invoke(args);
        return res;
    });
}
function PreProcessingNode(state) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`>>> [PreProcessingNode] đang xử lý chuẩn hóa câu ${state.text_input}`);
        const res = yield runTool(PreprocessingTool_1.PreprocessingTool, {
            text_input: state.text_input,
        });
        return { normalized_text: res.normalized_text };
    });
}
function EventReminderNode(state) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`>>> [EventReminderNode] đang trích xuất thông tin sự kiện và lời nhắc nhở trước bao nhiêu phút từ
     câu được chuẩn hóa ${state.normalized_text}`);
        const res = yield runTool(EventReminderExtractionTool_1.EventReminderExtractionTool, {
            normalized_input: state.normalized_text,
        });
        return { event: res.event, reminder_minutes: res.reminder_minutes };
    });
}
function TimeLocationNode(state) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`>>> [TimeLocationNode] đang trích xuất thông tin thời gian và địa điểm từ
     câu được chuẩn hóa ${state.normalized_text}`);
        const res = yield runTool(TimeLocationExtractionTool_1.TimeLocationExtractionTool, {
            normalized_input: state.normalized_text,
        });
        return {
            start_time: res.start_time,
            end_time: res.end_time,
            location: res.location,
        };
    });
}
function CheckCompletedInformationNode(state) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`>>> [CheckCompletedInformationNode] đang kiểm tra thông tin đã đẩy đủ chưa từ các trường cần thiết ${JSON.stringify(state)}`);
        const missing_fields = [];
        const error_details = [];
        if (!state.event) {
            missing_fields.push("event");
            error_details.push("Sự kiện là bắt buộc !");
        }
        if (!state.start_time) {
            missing_fields.push("start_time");
            error_details.push("Thời gian bắt đầu là bắt buộc và không được ở quá khứ !");
        }
        if (!state.location) {
            missing_fields.push("location");
            error_details.push("Địa điểm là bắt buộc !");
        }
        const error = error_details.length > 0 ? { code: 400, details: error_details } : null;
        return {
            missing_fields,
            ready: missing_fields.length === 0,
            error,
        };
    });
}
function ResultNode(state) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log(`>>> [ResultNode] đang đưa ra kết quả cuối cùng dựa trên state ${JSON.stringify(state)}`);
        if (state.missing_fields.length > 0 || state.error || !state.ready) {
            return { final_result: null };
        }
        return {
            final_result: {
                event: state.event,
                start_time: state.start_time,
                end_time: state.end_time,
                location: state.location,
                reminder_minutes: state.reminder_minutes,
            },
        };
    });
}
const workflow = new langgraph_1.StateGraph(workflowState)
    .addNode("PreprocessingNode", PreProcessingNode)
    .addNode("EventReminderNode", EventReminderNode)
    .addNode("TimeLocationNode", TimeLocationNode)
    .addNode("CheckCompletedInformationNode", CheckCompletedInformationNode)
    .addNode("ResultNode", ResultNode)
    .addEdge("__start__", "PreprocessingNode")
    .addEdge("PreprocessingNode", "EventReminderNode")
    .addEdge("PreprocessingNode", "TimeLocationNode")
    .addEdge("EventReminderNode", "CheckCompletedInformationNode")
    .addEdge("TimeLocationNode", "CheckCompletedInformationNode")
    .addConditionalEdges("CheckCompletedInformationNode", (state) => {
    return state.missing_fields.length > 0 || state.error || !state.ready
        ? "__end__"
        : "ResultNode";
})
    .addEdge("ResultNode", "__end__");
const workflowGraph = workflow.compile();
exports.default = workflowGraph;
