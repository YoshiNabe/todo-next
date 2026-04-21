import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach } from "vitest";
import TodoApp from "@/components/TodoApp";

/** ハイドレーション完了まで待機してから user を返す */
const setup = async () => {
  const user = userEvent.setup();
  render(<TodoApp />);
  await waitFor(() =>
    expect(screen.queryByText("読み込み中…")).not.toBeInTheDocument()
  );
  return user;
};

const typeAndAdd = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  await user.type(screen.getByPlaceholderText("新しいタスクを入力..."), text);
  await user.click(screen.getByRole("button", { name: "追加" }));
};

describe("TodoApp", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // ─── 初期表示 ──────────────────────────────────────────────────────────────

  describe("初期表示", () => {
    it("タイトルとサブタイトルが表示される", async () => {
      await setup();
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("TODO");
      expect(screen.getByText("タスクを管理しましょう")).toBeInTheDocument();
    });

    it("空状態のメッセージが表示される", async () => {
      await setup();
      expect(
        screen.getByText("タスクがありません。新しいタスクを追加しましょう！")
      ).toBeInTheDocument();
    });

    it("フィルタータブが 3 つ表示される", async () => {
      await setup();
      expect(screen.getByRole("button", { name: "すべて" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "未完了" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "完了済み" })).toBeInTheDocument();
    });

    it("「残り 0 件」が表示される", async () => {
      await setup();
      expect(screen.getByText("残り 0 件")).toBeInTheDocument();
    });

    it("「完了済みを削除」ボタンは初期状態で無効", async () => {
      await setup();
      expect(screen.getByRole("button", { name: "完了済みを削除" })).toBeDisabled();
    });
  });

  // ─── todo 追加 ─────────────────────────────────────────────────────────────

  describe("todo 追加", () => {
    it("「追加」ボタンで todo を追加できる", async () => {
      const user = await setup();
      await typeAndAdd(user, "新しいタスク");
      expect(screen.getByText("新しいタスク")).toBeInTheDocument();
    });

    it("Enter キーで todo を追加できる", async () => {
      const user = await setup();
      await user.type(
        screen.getByPlaceholderText("新しいタスクを入力..."),
        "Enter タスク{Enter}"
      );
      expect(screen.getByText("Enter タスク")).toBeInTheDocument();
    });

    it("todo 追加後に入力欄がクリアされる", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク");
      expect(screen.getByPlaceholderText("新しいタスクを入力...")).toHaveValue("");
    });

    it("空文字では todo が追加されない", async () => {
      const user = await setup();
      await user.click(screen.getByRole("button", { name: "追加" }));
      expect(
        screen.getByText("タスクがありません。新しいタスクを追加しましょう！")
      ).toBeInTheDocument();
    });

    it("空白のみでは todo が追加されない", async () => {
      const user = await setup();
      await user.type(screen.getByPlaceholderText("新しいタスクを入力..."), "   ");
      await user.click(screen.getByRole("button", { name: "追加" }));
      expect(
        screen.getByText("タスクがありません。新しいタスクを追加しましょう！")
      ).toBeInTheDocument();
    });
  });

  // ─── todo 完了切り替え ─────────────────────────────────────────────────────

  describe("todo 完了切り替え", () => {
    it("チェックボタンをクリックすると完了状態になる", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク");
      await user.click(screen.getByRole("button", { name: "完了にする" }));
      expect(screen.getByRole("button", { name: "未完了にする" })).toBeInTheDocument();
    });

    it("完了状態のチェックボタンをクリックすると未完了に戻る", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク");
      await user.click(screen.getByRole("button", { name: "完了にする" }));
      await user.click(screen.getByRole("button", { name: "未完了にする" }));
      expect(screen.getByRole("button", { name: "完了にする" })).toBeInTheDocument();
    });
  });

  // ─── todo 削除 ─────────────────────────────────────────────────────────────

  describe("todo 削除", () => {
    it("削除ボタンで todo が消える", async () => {
      const user = await setup();
      await typeAndAdd(user, "削除するタスク");
      await user.click(screen.getByRole("button", { name: "削除" }));
      expect(screen.queryByText("削除するタスク")).not.toBeInTheDocument();
    });

    it("削除後に他の todo は残る", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク1");
      await typeAndAdd(user, "タスク2");
      const listItems = screen.getAllByRole("listitem");
      const deleteBtn = within(listItems[0]).getByRole("button", { name: "削除" });
      await user.click(deleteBtn);
      expect(screen.queryByText("タスク2")).not.toBeInTheDocument();
      expect(screen.getByText("タスク1")).toBeInTheDocument();
    });
  });

  // ─── todo 編集 ─────────────────────────────────────────────────────────────

  describe("todo 編集", () => {
    it("ダブルクリックで編集モードになる", async () => {
      const user = await setup();
      await typeAndAdd(user, "編集前タスク");
      await user.dblClick(screen.getByText("編集前タスク"));
      expect(screen.getByDisplayValue("編集前タスク")).toBeInTheDocument();
    });

    it("Enter キーで編集内容が確定される", async () => {
      const user = await setup();
      await typeAndAdd(user, "編集前タスク");
      await user.dblClick(screen.getByText("編集前タスク"));
      const editInput = screen.getByDisplayValue("編集前タスク");
      await user.clear(editInput);
      await user.type(editInput, "編集後タスク{Enter}");
      expect(screen.getByText("編集後タスク")).toBeInTheDocument();
      expect(screen.queryByText("編集前タスク")).not.toBeInTheDocument();
    });

    it("Esc キーで編集がキャンセルされ元のテキストが保持される", async () => {
      const user = await setup();
      await typeAndAdd(user, "元のタスク");
      await user.dblClick(screen.getByText("元のタスク"));
      const editInput = screen.getByDisplayValue("元のタスク");
      await user.clear(editInput);
      await user.type(editInput, "変更中{Escape}");
      expect(screen.getByText("元のタスク")).toBeInTheDocument();
      expect(screen.queryByText("変更中")).not.toBeInTheDocument();
    });

    it("空文字で編集確定すると todo が削除される", async () => {
      const user = await setup();
      await typeAndAdd(user, "消えるタスク");
      await user.dblClick(screen.getByText("消えるタスク"));
      const editInput = screen.getByDisplayValue("消えるタスク");
      await user.clear(editInput);
      await user.type(editInput, "{Enter}");
      expect(screen.queryByText("消えるタスク")).not.toBeInTheDocument();
    });
  });

  // ─── フィルタリング ───────────────────────────────────────────────────────

  describe("フィルタリング", () => {
    it("「未完了」フィルターで未完了 todo のみ表示される", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク1");
      await typeAndAdd(user, "タスク2");
      // タスク2 が先頭（後入れ先出し）→ 完了にする
      await user.click(screen.getAllByRole("button", { name: "完了にする" })[0]);
      await user.click(screen.getByRole("button", { name: "未完了" }));
      expect(screen.getByText("タスク1")).toBeInTheDocument();
      expect(screen.queryByText("タスク2")).not.toBeInTheDocument();
    });

    it("「完了済み」フィルターで完了済み todo のみ表示される", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク1");
      await typeAndAdd(user, "タスク2");
      await user.click(screen.getAllByRole("button", { name: "完了にする" })[0]); // タスク2を完了
      await user.click(screen.getByRole("button", { name: "完了済み" }));
      expect(screen.getByText("タスク2")).toBeInTheDocument();
      expect(screen.queryByText("タスク1")).not.toBeInTheDocument();
    });

    it("「すべて」フィルターですべての todo が表示される", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク1");
      await typeAndAdd(user, "タスク2");
      await user.click(screen.getAllByRole("button", { name: "完了にする" })[0]);
      await user.click(screen.getByRole("button", { name: "未完了" }));
      await user.click(screen.getByRole("button", { name: "すべて" }));
      expect(screen.getByText("タスク1")).toBeInTheDocument();
      expect(screen.getByText("タスク2")).toBeInTheDocument();
    });
  });

  // ─── フッター ──────────────────────────────────────────────────────────────

  describe("フッター", () => {
    it("「残り N 件」が todo 件数に応じて更新される", async () => {
      const user = await setup();
      expect(screen.getByText("残り 0 件")).toBeInTheDocument();
      await typeAndAdd(user, "タスク1");
      await typeAndAdd(user, "タスク2");
      expect(screen.getByText("残り 2 件")).toBeInTheDocument();
    });

    it("todo を完了すると「残り」件数が減る", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク1");
      await typeAndAdd(user, "タスク2");
      await user.click(screen.getAllByRole("button", { name: "完了にする" })[0]);
      expect(screen.getByText("残り 1 件")).toBeInTheDocument();
    });

    it("完了済み todo がある場合「完了済みを削除」が有効になる", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク");
      await user.click(screen.getByRole("button", { name: "完了にする" }));
      expect(screen.getByRole("button", { name: "完了済みを削除" })).toBeEnabled();
    });

    it("「完了済みを削除」で完了済み todo が一括削除される", async () => {
      const user = await setup();
      await typeAndAdd(user, "タスク1");
      await typeAndAdd(user, "タスク2");
      await user.click(screen.getAllByRole("button", { name: "完了にする" })[0]); // タスク2を完了
      await user.click(screen.getByRole("button", { name: "完了済みを削除" }));
      expect(screen.queryByText("タスク2")).not.toBeInTheDocument();
      expect(screen.getByText("タスク1")).toBeInTheDocument();
    });
  });
});
