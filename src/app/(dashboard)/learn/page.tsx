import Link from "next/link";
import { LEARN_TOPICS } from "@/lib/demo/learn";

export default function LearnPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Learn</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Beginner-friendly lessons in plain English. Options can lose their
          entire premium.
        </p>
      </div>

      <div className="grid gap-3">
        {LEARN_TOPICS.map((topic) => (
          <Link
            key={topic.id}
            href={`/learn#${topic.id}`}
            className="rounded-2xl border border-border bg-card p-5 transition-colors hover:bg-accent/40"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">{topic.title}</h2>
              <span className="text-xs capitalize text-muted-foreground">
                {topic.level}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{topic.summary}</p>
          </Link>
        ))}
      </div>

      <div className="space-y-8 pt-4">
        {LEARN_TOPICS.map((topic) => (
          <article
            key={topic.id}
            id={topic.id}
            className="scroll-mt-24 rounded-2xl border border-border bg-card p-5"
          >
            <h2 className="text-xl font-semibold tracking-tight">
              {topic.title}
            </h2>
            <div className="mt-4 space-y-3">
              {topic.content.map((para) => (
                <p key={para} className="text-sm leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
