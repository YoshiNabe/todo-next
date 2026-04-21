"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { useTodos, Filter } from "@/hooks/useTodos";

export default function TodoApp() {
  const {
    todos,
    allTodos,
    filter,
    setFilter,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo,
    clearCompleted,
    toggleAll,
    activeCount,
    completedCount,
    hydrated,
  } = useTodos();

  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const editRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    if (!input.trim()) return;
    addTodo(input);
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleAdd();
  };

  const startEdit = (id: string, text: string) => {
    setEditingId(id);
    setEditingText(text);
    setTimeout(() => editRef.current?.focus(), 0);
  };

  const commitEdit = (id: string) => {
    editTodo(id, editingText);
    setEditingId(null);
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key === "Enter") commitEdit(id);
    if (e.key === "Escape") setEditingId(null);
  };

  const FILTERS: { key: Filter; label: string }[] = [
    { key: "all", label: "すべて" },
    { key: "active", label: "未完了" },
    { key: "completed", label: "完了済み" },
  ];

  const totalCount = allTodos.length;

  return (
    <div className="w-full max-w-lg">
      {/* Header */}
      <h1 className="text-4xl font-bold text-center text-indigo-600 dark:text-indigo-400 mb-8 tracking-tight">
        TODO
      </h1>

      {/* Input */}
      <div className="flex gap-2 mb-4">
        {totalCount > 0 && (
          <button
            onClick={toggleAll}
            title="すべて切り替え"
            className="px-3 text-zinc-400 hover:text-indigo-500 transition-colors text-xl"
          >
            ⌄
          </button>
        )}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="新しい TODO を入力… (Enter で追加)"
          className="flex-1 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm"
        />
        <button
          onClick={handleAdd}
          className="px-4 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-medium shadow-sm transition-colors"
        >
          追加
        </button>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-md overflow-hidden">
        {!hydrated ? (
          <p className="py-12 text-center text-zinc-400 text-sm">読み込み中…</p>
        ) : todos.length === 0 ? (
          <p className="py-12 text-center text-zinc-400 text-sm">
            {filter === "completed" ? "完了済みの TODO はありません" : "TODO はありません 🎉"}
          </p>
        ) : (
          <ul>
            {todos.map((todo, i) => (
              <li
                key={todo.id}
                className={`flex items-center gap-3 px-4 py-3 group ${
                  i !== todos.length - 1 ? "border-b border-zinc-100 dark:border-zinc-700" : ""
                }`}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                    todo.completed
                      ? "bg-indigo-500 border-indigo-500 text-white"
                      : "border-zinc-300 dark:border-zinc-600 hover:border-indigo-400"
                  }`}
                  aria-label={todo.completed ? "未完了にする" : "完了にする"}
                >
                  {todo.completed && (
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>

                {/* Text / Edit input */}
                {editingId === todo.id ? (
                  <input
                    ref={editRef}
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => handleEditKeyDown(e, todo.id)}
                    onBlur={() => commitEdit(todo.id)}
                    className="flex-1 px-2 py-0.5 rounded border border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:bg-zinc-700 dark:text-zinc-100 text-sm"
                  />
                ) : (
                  <span
                    onDoubleClick={() => startEdit(todo.id, todo.text)}
                    className={`flex-1 text-sm cursor-text select-none ${
                      todo.completed
                        ? "line-through text-zinc-400 dark:text-zinc-500"
                        : "text-zinc-700 dark:text-zinc-200"
                    }`}
                  >
                    {todo.text}
                  </span>
                )}

                {/* Delete button */}
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-500 transition-all ml-1 text-lg leading-none flex-shrink-0"
                  aria-label="削除"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Footer */}
        {hydrated && totalCount > 0 && (
          <div className="flex items-center justify-between px-4 py-2 border-t border-zinc-100 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-500">
            <span>{activeCount} 件未完了</span>
            <div className="flex gap-1">
              {FILTERS.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    filter === key
                      ? "bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 font-medium"
                      : "hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {completedCount > 0 ? (
              <button
                onClick={clearCompleted}
                className="hover:text-red-500 transition-colors"
              >
                完了済みを削除
              </button>
            ) : (
              <span className="invisible">完了済みを削除</span>
            )}
          </div>
        )}
      </div>

      {/* Hint */}
      {hydrated && todos.length > 0 && (
        <p className="text-center text-xs text-zinc-400 mt-3">
          ダブルクリックで編集 · Enter で確定 · Esc でキャンセル
        </p>
      )}
    </div>
  );
}
