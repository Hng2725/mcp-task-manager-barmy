import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { TaskService, CreateTaskSchema, CompleteTaskSchema } from "./services/task.js";

// Khởi tạo MCP Server
export const server = new Server(
  { name: "task-manager-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// Đăng ký danh sách Tools cho Claude biết Server này làm được gì
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_tasks",
        description: "Lấy danh sách tất cả các công việc hiện tại.",
        inputSchema: { type: "object", properties: {} },
      },
      {
        name: "create_task",
        description: "Tạo một công việc mới.",
        inputSchema: {
          type: "object",
          properties: {
            title: { type: "string", description: "Tiêu đề của công việc" },
          },
          required: ["title"],
        },
      },
      {
        name: "complete_task",
        description: "Đánh dấu công việc đã hoàn thành.",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID của công việc cần hoàn thành" },
          },
          required: ["id"],
        },
      },
    ],
  };
});

// Xử lý khi Claude yêu cầu gọi một Tool
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params;

    if (name === "get_tasks") {
      const tasks = TaskService.getTasks();
      return { content: [{ type: "text", text: JSON.stringify(tasks, null, 2) }] };
    }

    if (name === "create_task") {
      const parsedArgs = CreateTaskSchema.parse(args); // Validate chặt chẽ
      const newTask = TaskService.createTask(parsedArgs.title);
      return { content: [{ type: "text", text: `Đã tạo: ${JSON.stringify(newTask)}` }] };
    }

    if (name === "complete_task") {
      const parsedArgs = CompleteTaskSchema.parse(args);
      const updatedTask = TaskService.completeTask(parsedArgs.id);
      return { content: [{ type: "text", text: `Đã hoàn thành: ${JSON.stringify(updatedTask)}` }] };
    }

    throw new Error(`Tool không tồn tại: ${name}`);
  } catch (error: any) {
    // Error Handling chuyên nghiệp: Trả về cờ isError = true thay vì crash app
    return {
      content: [{ type: "text", text: `Lỗi thực thi: ${error.message}` }],
      isError: true,
    };
  }
});

// Hàm khởi chạy Transport
export async function startServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Task Manager MCP Server is running on stdio"); // Dùng console.error để không làm hỏng luồng stdio
}