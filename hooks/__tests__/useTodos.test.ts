import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { useTodos } from "@/hooks/useTodos";

const STORAGE_KEY = "todos-next";

/** renderHook 後に useEffect(hydration) を flush する */
const renderAndHydrate = async () => {
  const hook = renderHook(() => useTodos());
  await act(async () => {});
  return hook;
};

describe("useTodos", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // ─── 初期状態 ────────────────────────────────────────────────────────────────

  describe("初期状態", () => {
    it("hydrated が true になる", async () => {
      const { result } = await renderAndHydrate();
      expect(result.current.hydrated).toBe(true);
    });

    it("localStorage が空なら todos は空", async () => {
      const { result } = await renderAndHydrate();
      expect(result.current.todos).toHaveLength(0);
      expect(result.current.activeCount).toBe(0);
      expect(result.current.completedCount).toBe(0);
    });

    it("初期フィルターは 'all'", async () => {
      const { result } = await renderAndHydrate();
      expect(result.current.filter).toBe("all");
    });
  });

  // ─── addTodo ─────────────────────────────────────────────────────────────────

  describe("addTodo", () => {
    it("テキストを渡すと todo が追加される", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("新しいタスク"));
      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].text).toBe("新しいタスク");
      expect(result.current.todos[0].completed).toBe(false);
    });

    it("前後の空白をトリムして保存する", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("  タスク  "));
      expect(result.current.todos[0].text).toBe("タスク");
    });

    it("空文字を渡しても todo は追加されない", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo(""));
      expect(result.current.todos).toHaveLength(0);
    });

    it("空白のみを渡しても todo は追加されない", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("   "));
      expect(result.current.todos).toHaveLength(0);
    });

    it("新しい todo はリストの先頭に追加される", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      expect(result.current.todos[0].text).toBe("タスク2");
      expect(result.current.todos[1].text).toBe("タスク1");
    });
  });

  // ─── toggleTodo ──────────────────────────────────────────────────────────────

  describe("toggleTodo", () => {
    it("未完了の todo を完了にする", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク"));
      const id = result.current.todos[0].id;
      act(() => result.current.toggleTodo(id));
      expect(result.current.todos[0].completed).toBe(true);
    });

    it("完了済みの todo を未完了に戻す", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク"));
      const id = result.current.todos[0].id;
      act(() => result.current.toggleTodo(id)); // → 完了
      act(() => result.current.toggleTodo(id)); // → 未完了
      expect(result.current.todos[0].completed).toBe(false);
    });

    it("指定した id の todo のみ状態が変わる", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      const id = result.current.todos[0].id; // タスク2
      act(() => result.current.toggleTodo(id));
      expect(result.current.todos[0].completed).toBe(true);
      expect(result.current.todos[1].completed).toBe(false);
    });
  });

  // ─── deleteTodo ──────────────────────────────────────────────────────────────

  describe("deleteTodo", () => {
    it("指定した id の todo が削除される", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      const id = result.current.todos[0].id; // タスク2
      act(() => result.current.deleteTodo(id));
      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].text).toBe("タスク1");
    });

    it("存在しない id を渡しても他の todo は消えない", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク"));
      act(() => result.current.deleteTodo("non-existent-id"));
      expect(result.current.todos).toHaveLength(1);
    });
  });

  // ─── editTodo ────────────────────────────────────────────────────────────────

  describe("editTodo", () => {
    it("指定した id の todo のテキストが更新される", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("元のタスク"));
      const id = result.current.todos[0].id;
      act(() => result.current.editTodo(id, "更新されたタスク"));
      expect(result.current.todos[0].text).toBe("更新されたタスク");
    });

    it("空文字を渡すと todo が削除される", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク"));
      const id = result.current.todos[0].id;
      act(() => result.current.editTodo(id, ""));
      expect(result.current.todos).toHaveLength(0);
    });

    it("空白のみを渡すと todo が削除される", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク"));
      const id = result.current.todos[0].id;
      act(() => result.current.editTodo(id, "   "));
      expect(result.current.todos).toHaveLength(0);
    });

    it("テキストの前後の空白をトリムして保存する", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク"));
      const id = result.current.todos[0].id;
      act(() => result.current.editTodo(id, "  更新  "));
      expect(result.current.todos[0].text).toBe("更新");
    });
  });

  // ─── clearCompleted ──────────────────────────────────────────────────────────

  describe("clearCompleted", () => {
    it("完了済みの todo のみ削除され、未完了は残る", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.addTodo("タスク3"));
      // タスク3（先頭）を完了にする
      act(() => result.current.toggleTodo(result.current.todos[0].id));
      act(() => result.current.clearCompleted());
      expect(result.current.todos).toHaveLength(2);
      expect(result.current.todos.every((t) => !t.completed)).toBe(true);
    });

    it("完了済みが存在しない場合は何も変わらない", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.clearCompleted());
      expect(result.current.todos).toHaveLength(2);
    });
  });

  // ─── toggleAll ───────────────────────────────────────────────────────────────

  describe("toggleAll", () => {
    it("未完了が存在する場合はすべて完了にする", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleAll());
      expect(result.current.allTodos.every((t) => t.completed)).toBe(true);
    });

    it("すべて完了済みの場合はすべて未完了に戻す", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleAll()); // → 全完了
      act(() => result.current.toggleAll()); // → 全未完了
      expect(result.current.allTodos.every((t) => !t.completed)).toBe(true);
    });

    it("一部が完了済みの場合はすべて完了にする", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleTodo(result.current.todos[0].id));
      act(() => result.current.toggleAll());
      expect(result.current.allTodos.every((t) => t.completed)).toBe(true);
    });
  });

  // ─── フィルタリング ───────────────────────────────────────────────────────────

  describe("フィルタリング", () => {
    it("'all' フィルターはすべての todo を返す", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleTodo(result.current.todos[0].id));
      act(() => result.current.setFilter("all"));
      expect(result.current.todos).toHaveLength(2);
    });

    it("'active' フィルターは未完了の todo のみ返す", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleTodo(result.current.todos[0].id)); // タスク2を完了
      act(() => result.current.setFilter("active"));
      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].completed).toBe(false);
    });

    it("'completed' フィルターは完了済みの todo のみ返す", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleTodo(result.current.todos[0].id)); // タスク2を完了
      act(() => result.current.setFilter("completed"));
      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].completed).toBe(true);
    });

    it("フィルターを切り替えても allTodos の件数は変わらない", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleTodo(result.current.todos[0].id));
      act(() => result.current.setFilter("active"));
      expect(result.current.allTodos).toHaveLength(2);
    });
  });

  // ─── カウント ────────────────────────────────────────────────────────────────

  describe("カウント", () => {
    it("activeCount が未完了 todo の件数を返す", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.addTodo("タスク3"));
      act(() => result.current.toggleTodo(result.current.allTodos[0].id));
      expect(result.current.activeCount).toBe(2);
    });

    it("completedCount が完了済み todo の件数を返す", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("タスク1"));
      act(() => result.current.addTodo("タスク2"));
      act(() => result.current.toggleTodo(result.current.allTodos[0].id));
      expect(result.current.completedCount).toBe(1);
    });

    it("todo がない場合は両方 0", async () => {
      const { result } = await renderAndHydrate();
      expect(result.current.activeCount).toBe(0);
      expect(result.current.completedCount).toBe(0);
    });
  });

  // ─── localStorage ─────────────────────────────────────────────────────────────

  describe("localStorage", () => {
    it("todo 追加後に localStorage へ保存される", async () => {
      const { result } = await renderAndHydrate();
      act(() => result.current.addTodo("保存テスト"));
      await act(async () => {}); // flush storage effect
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      expect(saved).toHaveLength(1);
      expect(saved[0].text).toBe("保存テスト");
    });

    it("ページ再読み込み時に localStorage から todo が復元される", async () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          { id: "1", text: "復元タスク", completed: false, createdAt: Date.now() },
        ])
      );
      const { result } = await renderAndHydrate();
      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].text).toBe("復元タスク");
    });

    it("localStorage に不正な JSON があっても空の状態で起動する", async () => {
      localStorage.setItem(STORAGE_KEY, "invalid-json");
      const { result } = await renderAndHydrate();
      expect(result.current.todos).toHaveLength(0);
      expect(result.current.hydrated).toBe(true);
    });
  });
});
