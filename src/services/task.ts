import { z } from "zod";

// 1. Định nghĩa kiểu dữ liệu
export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

// Giả lập Database in-memory
const tasks: Task[] = [];

// 2. Zod Schemas để validate đầu vào từ AI
export const CreateTaskSchema = z.object({
  title: z.string().min(1, "Tiêu đề không được để trống"),
});

export const CompleteTaskSchema = z.object({
  id: z.string(),
});

// 3. Handlers (Hàm xử lý thực tế)
export const TaskService = {
  getTasks: (): Task[] => {
    return tasks;
  },

  createTask: (title: string): Task => {
    const newTask: Task = { id: Date.now().toString(), title, completed: false };
    tasks.push(newTask);
    return newTask;
  },

  completeTask: (id: string): Task => {
    const task = tasks.find(t => t.id === id);
    if (!task) throw new Error(`Không tìm thấy task với ID: ${id}`);
    task.completed = true;
    return task;
  }
};