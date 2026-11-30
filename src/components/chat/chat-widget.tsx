"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/ai/chat-schema";

const SUGGESTIONS = [
  "What is a CALL vs a PUT?",
  "What does WAIT mean?",
  "How can an option lose money?",
];

export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi — I’m the StrikeIQ assistant. I can explain CALL, PUT, WAIT, risk, and how to use the app. I won’t invent prices or guarantee trades.",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const symbolMatch = pathname?.match(/\/stock\/([A-Za-z.]+)/);
  const symbol = symbolMatch?.[1]?.toUpperCase();

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, loading]);

  async function send(content: string) {
    const trimmed = content.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(-12),
          symbol,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          typeof data?.error === "string" ? data.error : "Chat failed",
        );
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.isDemo
            ? `${data.reply}\n\n(Demo assistant reply)`
            : data.reply,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Chat request failed.";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: message.includes("OPENAI") || message.includes("OpenAI")
            ? message
            : `I couldn’t answer that just now: ${message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pointer-events-none fixed right-3 bottom-16 z-50 md:right-4 md:bottom-4">
      {open ? (
        <div className="pointer-events-auto mb-2 flex h-[min(440px,65dvh)] w-[min(340px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border border-border bg-background shadow-md">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <div>
              <p className="text-xs font-semibold">Assistant</p>
              <p className="text-[11px] text-muted-foreground">
                Educational
                {symbol ? ` · ${symbol}` : ""}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
            >
              <X className="size-3.5" />
            </Button>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto px-3 py-2.5">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={cn(
                  "max-w-[90%] rounded-md px-2.5 py-1.5 text-xs whitespace-pre-wrap",
                  message.role === "assistant"
                    ? "bg-muted text-foreground"
                    : "ml-auto bg-foreground text-background",
                )}
              >
                {message.content}
              </div>
            ))}
            {loading ? (
              <div className="w-fit rounded-md bg-muted px-2.5 py-1.5 text-xs text-muted-foreground">
                Thinking…
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>

          {messages.length < 3 ? (
            <div className="flex flex-wrap gap-1.5 border-t border-border px-2.5 py-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="rounded border border-border px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-muted"
                  onClick={() => void send(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

          <form
            className="flex items-center gap-1.5 border-t border-border p-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about options…"
              disabled={loading}
              className="h-8 text-xs"
            />
            <Button
              type="submit"
              size="icon-sm"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send className="size-3.5" />
            </Button>
          </form>
        </div>
      ) : null}

      <Button
        size="icon"
        className="pointer-events-auto size-10 rounded-full shadow-sm"
        aria-label={open ? "Close chat" : "Open chat"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="size-4" /> : <MessageCircle className="size-4" />}
      </Button>
    </div>
  );
}
