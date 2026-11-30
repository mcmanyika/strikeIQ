"use client";

import dynamic from "next/dynamic";

export const ChatWidgetLazy = dynamic(
  () => import("@/components/chat/chat-widget").then((m) => m.ChatWidget),
  { ssr: false },
);
