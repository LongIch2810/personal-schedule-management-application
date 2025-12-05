// Định nghĩa workflow LangGraph gồm nhiều node dùng các tool LLM để xử lý text_input
import * as dotenv from "dotenv";
import { Annotation, StateGraph } from "@langchain/langgraph";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { EventReminderExtractionTool } from "../tools/EventReminderExtractionTool";
import { TimeLocationExtractionTool } from "../tools/TimeLocationExtractionTool";
import { Error, Reminder } from "../shared/types";
import { PreprocessingTool } from "../tools/PreprocessingTool";

dotenv.config();

// Định nghĩa "state" dùng chung cho toàn bộ workflow, các node sẽ đọc/ghi vào đây
const workflowState = Annotation.Root({
  // Câu tiếng Việt gốc người dùng nhập vào
  text_input: Annotation<string>(),
  // Câu sau khi đã được chuẩn hóa (thêm dấu, sửa chính tả, bỏ teen-code,...)
  normalized_text: Annotation<string>(),
  // Tên sự kiện/công việc
  event: Annotation<string>(),
  // Thời gian bắt đầu/kết thúc sự kiện (ISO string)
  start_time: Annotation<string>(),
  end_time: Annotation<string>(),
  // Địa điểm diễn ra sự kiện
  location: Annotation<string>(),
  // Số phút nhắc trước
  reminder_minutes: Annotation<number>(),
  // Danh sách các trường còn thiếu sau khi trích xuất
  missing_fields: Annotation<string[]>(),
  // Cờ đánh dấu đã đủ dữ liệu để tạo reminder hay chưa
  ready: Annotation<boolean>(),
  // Thông tin lỗi nếu có (thiếu trường bắt buộc, dữ liệu không hợp lệ,...)
  error: Annotation<Error | null>(),
  // Kết quả cuối cùng: object Reminder đầy đủ (đã sẵn sàng để lưu DB)
  final_result: Annotation<Reminder | null>(),
});

// Helper gọi 1 tool LangChain bất kỳ với tham số tương ứng
async function runTool<T extends DynamicStructuredTool>(
  tool: T,
  args: Record<string, any>
) {
  const res = await tool.invoke(args);
  return res;
}

// Node 1: tiền xử lý câu gốc -> normalized_text
async function PreProcessingNode(state: typeof workflowState.State) {
  console.log(
    `>>> [PreProcessingNode] đang xử lý chuẩn hóa câu ${state.text_input}`
  );
  const res = await runTool(PreprocessingTool, {
    text_input: state.text_input,
  });

  return { normalized_text: res.normalized_text };
}

// Node 2: trích xuất event và reminder_minutes từ normalized_text
async function EventReminderNode(state: typeof workflowState.State) {
  console.log(
    `>>> [EventReminderNode] đang trích xuất thông tin sự kiện và lời nhắc nhở trước bao nhiêu phút từ
     câu được chuẩn hóa ${state.normalized_text}`
  );
  const res = await runTool(EventReminderExtractionTool, {
    normalized_input: state.normalized_text,
  });

  return { event: res.event, reminder_minutes: res.reminder_minutes };
}

// Node 3: trích xuất start_time, end_time, location từ normalized_text
async function TimeLocationNode(state: typeof workflowState.State) {
  console.log(
    `>>> [TimeLocationNode] đang trích xuất thông tin thời gian và địa điểm từ
     câu được chuẩn hóa ${state.normalized_text}`
  );
  const res = await runTool(TimeLocationExtractionTool, {
    normalized_input: state.normalized_text,
  });

  return {
    start_time: res.start_time,
    end_time: res.end_time,
    location: res.location,
  };
}

// Node 4: kiểm tra các trường bắt buộc đã đủ chưa, nếu thiếu thì set error
async function CheckCompletedInformationNode(
  state: typeof workflowState.State
) {
  console.log(
    `>>> [CheckCompletedInformationNode] đang kiểm tra thông tin đã đẩy đủ chưa từ các trường cần thiết ${JSON.stringify(
      state
    )}`
  );
  // Các trường còn thiếu sẽ được lưu tại đây để dùng cho nhánh quyết định sau
  const missing_fields = [];
  const error_details = [];
  if (!state.event) {
    missing_fields.push("event");
    error_details.push("Sự kiện là bắt buộc !");
  }

  if (!state.start_time) {
    missing_fields.push("start_time");
    error_details.push(
      "Thời gian bắt đầu là bắt buộc và không được ở quá khứ !"
    );
  }

  if (!state.location) {
    missing_fields.push("location");
    error_details.push("Địa điểm là bắt buộc !");
  }

  const error =
    error_details.length > 0 ? { code: 400, details: error_details } : null;

  return {
    missing_fields,
    ready: missing_fields.length === 0,
    error,
  };
}

// Node 5: dựng kết quả cuối cùng nếu mọi thứ đã sẵn sàng (ready & không có lỗi)
async function ResultNode(state: typeof workflowState.State) {
  console.log(
    `>>> [ResultNode] đang đưa ra kết quả cuối cùng dựa trên state ${JSON.stringify(
      state
    )}`
  );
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
}

// Khai báo đồ thị workflow gồm các node và thứ tự chạy
const workflow = new StateGraph(workflowState)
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

export default workflowGraph;
