import { ChatWindow } from "@/components/ChatWindow";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[var(--background)] flex flex-col selection:bg-[var(--ink)] selection:text-[var(--background)]">
      <ChatWindow />
    </div>
  );
}
