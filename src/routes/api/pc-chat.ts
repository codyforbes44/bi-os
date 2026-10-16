import { createFileRoute } from "@tanstack/react-router";
import { clearHistory, getHistory, handleChat } from "@/lib/pcchat/chat.server";

export const Route = createFileRoute("/api/pc-chat")({
  server: {
    handlers: {
      GET: ({ request }) => getHistory(request),
      POST: ({ request }) => handleChat(request),
      DELETE: ({ request }) => clearHistory(request),
    },
  },
});
