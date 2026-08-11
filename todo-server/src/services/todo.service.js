import Todo from '../models/Todo.js';

export async function getTodos() {
  return await Todo.find().sort({ createdAt: -1 });
}

export async function getTodo(id) {
  return await Todo.findById(id);
}

export async function createTodo(title, description = '') {
  return await Todo.create({
    title,
    description,
  });
}

export async function updateTodo(id, data) {
  return await Todo.findByIdAndUpdate(
    id,
    data,
    {
      new: true,
      runValidators: true,
    }
  );
}

export async function completeTodo(id) {
  return await Todo.findByIdAndUpdate(
    id,
    { completed: true },
    {
      new: true,
      runValidators: true,
    }
  );
}

export async function deleteTodo(id) {
  return await Todo.findByIdAndDelete(id);
}