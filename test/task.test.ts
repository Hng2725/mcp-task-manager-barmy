import { expect, test, describe } from 'vitest';
import { TaskService, CreateTaskSchema } from '../src/services/task.js';

describe('Task Service Unit Tests', () => {
  test('Tạo và lấy task thành công', () => {
    const task = TaskService.createTask('Học MCP Protocol');
    expect(task.title).toBe('Học MCP Protocol');
    expect(task.completed).toBe(false);

    const tasks = TaskService.getTasks();
    expect(tasks.length).toBeGreaterThan(0);
  });

  test('Hoàn thành task thành công', () => {
    const task = TaskService.createTask('Test Vitest');
    const updated = TaskService.completeTask(task.id);
    expect(updated.completed).toBe(true);
  });

  test('Báo lỗi nếu ID không tồn tại', () => {
    expect(() => TaskService.completeTask('fake-id')).toThrowError(/Không tìm thấy/);
  });

  test('Zod Schema bắt lỗi dữ liệu đầu vào', () => {
    const result = CreateTaskSchema.safeParse({ title: "" }); // Chuỗi rỗng
    expect(result.success).toBe(false);
  });
});