import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, RefreshCw, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FeedRow } from "@/components/FeedRow";
import { generateBriefing } from "@/lib/summary.functions";
import { rank, useWork } from "@/lib/work";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Dashboard · WorkRadar" }, { name: "description", content: "Your AI briefing and today's top priorities." },
    { property: "og:title", content: "Dashboard · WorkRadar" }, { property: "og:description", content: "Your AI briefing and today's top priorities." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Dashboard,
});

function Dashboard() {
  const { items } = useWork();
  const open = items.filter((i) => i.status === "open").sort((a, b) => rank[a.severity] - rank[b.severity]);
  const done = items.filter((i) => i.status === "done");
  const gen = useServerFn(generateBriefing);
  const brief = useMutation({ mutationFn: () => gen({ data: { items: items.map(({ title, summary, status, owner }) => ({ title, summary, status, owner })) } }) });
  const loading = brief.isPending || brief.isIdle;
  useEffect(() => { brief.mutate(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-widest text-muted-foreground">TUESDAY, DECEMBER 8</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight">Good morning, Alex</h1>
        <p className="mt-1 text-sm text-muted-foreground">Here's what needs your attention today.</p>
      </div>

      <section className="rounded-xl border border-primary/20 bg-briefing p-6">
        <div className="flex gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Sparkles className="size-5" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <p className="text-[11px] font-bold tracking-widest text-primary">YOUR AI BRIEFING</p>
              <span className="text-[11px] text-muted-foreground">{loading ? "Generating…" : "Generated just now"}</span>
              <Button variant="ghost" size="sm" className="ml-auto" disabled={loading} onClick={() => brief.mutate()}><RefreshCw className="size-4" />Regenerate</Button>
            </div>
            {loading ? (
              <div className="mt-3 space-y-2"><div className="h-5 w-2/3 animate-pulse rounded bg-primary/10" /><div className="h-4 w-full animate-pulse rounded bg-primary/10" /></div>
            ) : brief.data?.error || brief.isError ? (
              <p className="mt-2 text-sm text-destructive">{brief.data?.error ?? "Couldn't generate the briefing."} Try Regenerate.</p>
            ) : (
              <>
                <h2 className="mt-2 text-lg font-medium">{brief.data?.headline}</h2>
                <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{brief.data?.body}</p>
              </>
            )}
            <div className="mt-4 flex flex-wrap gap-6 text-xs text-muted-foreground">
              <span><b className="text-foreground">{open.filter((i) => i.severity === "critical" || i.severity === "high").length}</b> need your decision</span>
              <span><b className="text-foreground">1</b> teammate blocked</span>
              <span><b className="text-foreground">{done.length}</b> done today</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border bg-card">
          <div className="flex items-start justify-between border-b px-5 py-4">
            <div><h2 className="font-medium">Needs your attention</h2><p className="text-xs text-muted-foreground">Prioritized by impact and urgency</p></div>
            <Link to="/feed" className="flex items-center gap-1 text-xs font-medium text-primary">View all <ArrowRight className="size-3" /></Link>
          </div>
          {open.length ? open.slice(0, 4).map((i) => <FeedRow key={i.id} item={i} />) : <p className="p-8 text-center text-sm text-muted-foreground">All clear. Nothing needs you right now.</p>}
        </section>
        <div className="space-y-6">
          <section className="rounded-xl border bg-card">
            <div className="border-b px-5 py-4"><h2 className="font-medium">Team pulse</h2><p className="text-xs text-muted-foreground">Across 6 teammates</p></div>
            <div className="flex items-center gap-3 border-b px-5 py-3 text-sm"><AlertTriangle className="size-5 text-destructive" /><div><p className="font-medium">1 blocked</p><p className="text-xs text-muted-foreground">Maya is waiting on Platform</p></div></div>
            <div className="flex items-center gap-3 border-b px-5 py-3 text-sm"><Zap className="size-5 text-warning" /><div><p className="font-medium">3 in deep work</p><p className="text-xs text-muted-foreground">Low meeting load today</p></div></div>
            <div className="px-5 py-4 text-xs"><div className="mb-2 flex justify-between"><span>Team capacity</span><b>78%</b></div><Progress value={78} /></div>
          </section>
          <section className="rounded-xl border bg-card">
            <div className="border-b px-5 py-4"><h2 className="font-medium">What happened today</h2><p className="text-xs text-muted-foreground">Since 8:00 AM</p></div>
            {[{ t: "Analytics migration completed", s: "Production checks passed · Data platform" }, { t: "Mobile release moved to QA", s: "12 of 15 test cases passed · Mobile" }, ...done.map((d) => ({ t: d.title, s: `Marked done · ${d.project}` }))].map((e) => (
              <div key={e.t} className="flex gap-3 border-b px-5 py-3 last:border-0"><CheckCircle2 className="size-4 shrink-0 text-primary" /><div className="min-w-0"><p className="truncate text-xs font-medium">{e.t}</p><p className="text-[11px] text-muted-foreground">{e.s}</p></div></div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
