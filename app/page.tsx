import TodoApp from "@/components/TodoApp";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-zinc-900 dark:to-zinc-800 flex items-start justify-center pt-16 pb-16 px-4">
      <TodoApp />
    </main>
  );
}
