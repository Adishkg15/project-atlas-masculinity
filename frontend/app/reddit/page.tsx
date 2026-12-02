"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FileText,
  PlaySquare,
  Link2,
  Sparkles,
  MessageSquare,
  Layers,
  TrendingUp,
  Scale,
  ShieldAlert,
  LayoutGrid,
  SlidersHorizontal,
  Smile,
  CheckSquare,
  ArrowUp,
  CheckCircle2,
  Quote,
  Download,
  Info,
  X,
  Send,
  ChevronRight,
  Upload,
} from "lucide-react";
import type {
  RedditAnalysisResult,
  RedditMode,
} from "@/app/api/analyze-reddit/route";

interface JeffMessage {
  id: string;
  sender: "jeff" | "user";
  text: string;
}

const ZERO_REDDIT_STATE: RedditAnalysisResult = {
  mode: "post",
  subreddit: "r/AskMen",
  timeAgo: "Ready",
  postTitle: "No Reddit post or video analyzed yet",
  upvotesDisplay: "0",
  commentsAnalyzed: 0,
  masculinityRelatedPct: 0,
  reinforcingPct: 0,
  challengingPct: 0,
  harmfulDiscoursePct: 0,
  intensityScore: 0,
  intensityLabel: "None",
  aiSummary:
    "Enter a Reddit post URL, thread text, or Reddit video link/file above and click Analyze to generate the thread summary and discourse insights.",
  radar: {
    emotionalStoicism: 0,
    protectorInstinct: 0,
    dominanceAuthority: 0,
    providerIdentity: 0,
    materialStatus: 0,
    competitionGrind: 0,
    physicalEnhancement: 0,
    misogynyPolicing: 0,
    homophobiaNonConformity: 0,
    hyperIndependence: 0,
  },
  topThemes: [
    { name: "Emotional Stoicism", pct: 0, key: "stoicism" },
    { name: "Dominance & Authority", pct: 0, key: "dominance" },
    { name: "Physical Enhancement", pct: 0, key: "physical" },
    { name: "Competition & Grind", pct: 0, key: "grind" },
    { name: "Provider Identity", pct: 0, key: "provider" },
  ],
  allCodes: [
    { name: "Emotional Stoicism", score: 0, key: "stoicism" },
    { name: "Dominance & Authority", score: 0, key: "dominance" },
    { name: "Physical Enhancement & Body Image", score: 0, key: "physical" },
    { name: "Competition & Grind", score: 0, key: "grind" },
    { name: "Provider Identity", score: 0, key: "provider" },
    { name: "Protector Instinct", score: 0, key: "protector" },
    { name: "Hyper-Independence", score: 0, key: "independence" },
    { name: "Material Status", score: 0, key: "material" },
    { name: "Misogyny & Policing", score: 0, key: "policing" },
    { name: "Homophobia & Non-Conformity", score: 0, key: "nonconformity" },
  ],
  sentiment: { positive: 0, negative: 0, neutral: 0 },
  keywords: [],
  evidence: [],
};

type RedditTab = "overview" | "themes" | "sentiment" | "evidence";

function clampScore(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function useCountUp(target: number, durationMs = 600, decimals = 0): number {
  const [value, setValue] = useState<number>(target);

  useEffect(() => {
    if (target === 0) {
      setValue(0);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = target * eased;
      const factor = Math.pow(10, decimals);
      setValue(Math.round(current * factor) / factor);
      if (p < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, decimals]);

  return value;
}

function buildRedditJeffReply(
  prompt: string,
  data: RedditAnalysisResult,
  isAnalyzed: boolean
): string {
  const q = prompt.trim().toLowerCase();

  if (!isAnalyzed) {
    return "I don't have an analyzed Reddit post or video yet. Paste a Reddit post URL/text or a Reddit video link/file and hit Analyze first—then I can break down the thread stats, community pushback, blind spots, and healthier alternatives with you.";
  }

  const lead = data.topThemes[0];
  const second = data.topThemes[1];

  if (q.includes("summar") || q.includes("tldr") || q.includes("overview")) {
    return `In ${data.subreddit} ("${data.postTitle}"), ${data.commentsAnalyzed.toLocaleString()} comments were analyzed with a ${data.intensityScore.toFixed(1)}/10 intensity score (${data.intensityLabel}). ${data.reinforcingPct}% of signals reinforce traditional norms while ${data.challengingPct}% challenge them, led by ${lead?.name || "top themes"} (${lead?.pct ?? 0}%) and ${second?.name || "secondary themes"} (${second?.pct ?? 0}%).`;
  }

  if (q.includes("alternat") || q.includes("healthier") || q.includes("blind")) {
    return `For "${data.postTitle}" in ${data.subreddit}, a common blind spot is treating comment-section consensus as absolute truth rather than a snapshot of who showed up to reply. A grounded alternative around ${lead?.name || "this theme"} is keeping steady discipline without equating emotional restraint or status with your entire worth.`;
  }

  return `Looking at "${data.postTitle}" (${data.subreddit}, ${data.commentsAnalyzed.toLocaleString()} comments): intensity is ${data.intensityScore.toFixed(1)}/10, sentiment is ${data.sentiment.positive}% positive / ${data.sentiment.negative}% negative / ${data.sentiment.neutral}% neutral, and harmful discourse is ${data.harmfulDiscoursePct}%. Ask me for a summary, blind spots, alternatives, or tell me how the thread felt to read.`;
}

export default function RedditAnalysisPage() {
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<RedditMode>("post");
  const [inputValue, setInputValue] = useState<string>("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<RedditTab>("overview");
  const [showAllEvidence, setShowAllEvidence] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isAnalyzed, setIsAnalyzed] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [data, setData] = useState<RedditAnalysisResult>(ZERO_REDDIT_STATE);

  const [hoveredAxis, setHoveredAxis] = useState<{
    label: string;
    value: number;
    x: number;
    y: number;
  } | null>(null);

  const [isJeffOpen, setIsJeffOpen] = useState<boolean>(false);
  const [jeffInput, setJeffInput] = useState<string>("");
  const [jeffMessages, setJeffMessages] = useState<JeffMessage[]>([
    {
      id: "reddit-jeff-welcome",
      sender: "jeff",
      text: "Hey, I'm Jeff. Analyze a Reddit post or Reddit video and we can talk through the thread stats, pushback vs. consensus, blind spots, or how the discussion lands with you.",
    },
  ]);

  useEffect(() => {
    if (isJeffOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [jeffMessages, isJeffOpen]);

  const handleModeSwitch = (nextMode: RedditMode) => {
    setMode(nextMode);
    setErrorMsg(null);
  };

  const handleAnalyze = async () => {
    if (!inputValue.trim() && !videoFile) {
      setErrorMsg(
        mode === "post"
          ? "Paste a Reddit post URL or post/thread text first."
          : "Paste a Reddit video URL/text or upload a video clip first."
      );
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const fd = new FormData();
      fd.append("mode", mode);
      fd.append("input", inputValue.trim());
      if (videoFile) fd.append("video", videoFile);

      const res = await fetch("/api/analyze-reddit", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as RedditAnalysisResult & {
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Reddit analysis failed");

      setData(json);
      setIsAnalyzed(true);
      setShowAllEvidence(false);

      setJeffMessages((prev) => [
        ...prev,
        {
          id: `jeff-r-${Date.now()}`,
          sender: "jeff",
          text: `Analysis is ready for "${json.postTitle}" in ${json.subreddit} (${json.intensityScore.toFixed(1)}/10 intensity across ${json.commentsAnalyzed.toLocaleString()} comments). Want a summary, blind spots, or healthier alternatives?`,
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to analyze");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadReport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = (data.postTitle || "reddit-analysis")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    a.download = `${slug}-reddit-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJeffSend = (customText?: string) => {
    const text = (customText ?? jeffInput).trim();
    if (!text) return;
    const userMsg: JeffMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
    };
    const replyText = buildRedditJeffReply(text, data, isAnalyzed);
    setJeffMessages((prev) => [
      ...prev,
      userMsg,
      { id: `j-${Date.now() + 1}`, sender: "jeff", text: replyText },
    ]);
    if (!customText) setJeffInput("");
  };

  const animComments = useCountUp(data.commentsAnalyzed, 600, 0);
  const animMasculinity = useCountUp(data.masculinityRelatedPct, 600, 0);
  const animReinforcing = useCountUp(data.reinforcingPct, 600, 0);
  const animChallenging = useCountUp(data.challengingPct, 600, 0);
  const animHarmful = useCountUp(data.harmfulDiscoursePct, 600, 0);
  const animIntensity = useCountUp(data.intensityScore, 650, 1);

  const radarAxes = [
    { label: "Emotional Stoicism", value: data.radar.emotionalStoicism },
    { label: "Protector Instinct", value: data.radar.protectorInstinct },
    { label: "Dominance & Authority", value: data.radar.dominanceAuthority },
    { label: "Provider Identity", value: data.radar.providerIdentity },
    { label: "Material Status", value: data.radar.materialStatus },
    { label: "Competition & Grind", value: data.radar.competitionGrind },
    { label: "Physical Enhancement", value: data.radar.physicalEnhancement },
    { label: "Misogyny & Policing", value: data.radar.misogynyPolicing },
    {
      label: "Homophobia & Non-Conformity",
      value: data.radar.homophobiaNonConformity,
    },
    { label: "Hyper-Independence", value: data.radar.hyperIndependence },
  ];

  const cx = 175;
  const cy = 150;
  const maxR = 84;
  const polygonPts = radarAxes
    .map((axis, idx) => {
      const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
      const r = (clampScore(axis.value, 0, 10) / 10) * maxR;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(
        cy +
        r * Math.sin(angle)
      ).toFixed(1)}`;
    })
    .join(" ");

  const gaugeR = 68;
  const gaugeArc = Math.PI * gaugeR;
  const gaugeFill = (clampScore(data.intensityScore, 0, 10) / 10) * gaugeArc;

  const donutR = 46;
  const donutC = 2 * Math.PI * donutR;
  const posDash = (data.sentiment.positive / 100) * donutC;
  const negDash = (data.sentiment.negative / 100) * donutC;
  const neuDash = (data.sentiment.neutral / 100) * donutC;

  const visibleEvidence = showAllEvidence
    ? data.evidence
    : data.evidence.slice(0, 2);

  return (
    <div className="min-h-screen bg-[#090c14] text-[#f8fafc] pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-7 space-y-5">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ff4500] shadow-lg shadow-[#ff4500]/25 ring-1 ring-white/15">
              <span className="font-display text-lg font-extrabold text-white">
                r/
              </span>
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Reddit Analysis
              </h1>
              <p className="text-xs sm:text-sm text-[#9aa6b2] mt-0.5">
                Analyze Reddit posts and videos to uncover masculinity discourse, themes, and sentiment.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsJeffOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/35 bg-[#121826] px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:border-indigo-400/70 hover:bg-[#182134] transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            <span>Ask Jeff</span>
          </button>
        </div>

        {/* Dual Mode Switcher: Post / Discussion vs Video (Reddit) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleModeSwitch("post")}
            className={`flex items-center justify-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition ${
              mode === "post"
                ? "border-indigo-400/60 bg-[#231b46] text-white shadow-md shadow-indigo-950/60"
                : "border-[#232b3d] bg-[#101522] text-[#9aa6b2] hover:text-white"
            }`}
          >
            <FileText className="h-4 w-4 text-indigo-300" />
            <span>Post / Discussion</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch("video")}
            className={`flex items-center justify-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition ${
              mode === "video"
                ? "border-indigo-400/60 bg-[#231b46] text-white shadow-md shadow-indigo-950/60"
                : "border-[#232b3d] bg-[#101522] text-[#9aa6b2] hover:text-white"
            }`}
          >
            <PlaySquare className="h-4 w-4 text-indigo-300" />
            <span>Video (Reddit)</span>
          </button>
        </div>

        {/* Mode-Specific Input Box */}
        <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-3 shadow-xl space-y-2">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1 flex items-center rounded-xl border border-[#252e42] bg-[#0b0f19] px-3.5 py-2.5 focus-within:border-indigo-500/60">
              <Link2 className="h-4 w-4 text-[#7c889b] mr-2.5 shrink-0" />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  mode === "post"
                    ? "https://www.reddit.com/r/_____/comments/_____ or paste Reddit post/thread text..."
                    : "https://www.reddit.com/r/_____/comments/_____ (Reddit video) or paste clip context..."
                }
                className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-[#5d697c] focus:outline-none"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => setInputValue("")}
                  className="ml-2 text-[#7c889b] hover:text-white"
                  title="Clear input"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {mode === "video" && (
              <>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2d374d] bg-[#161e30] px-3.5 py-2.5 text-xs font-medium text-[#d2dce8] hover:border-indigo-400/50 transition"
                >
                  <Upload className="h-3.5 w-3.5 text-indigo-300" />
                  <span>{videoFile ? videoFile.name : "Upload Clip"}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df5] to-[#7c3aed] hover:from-[#695cf8] hover:to-[#8b4cf6] disabled:opacity-50 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isAnalyzing ? "Analyzing..." : "Analyze"}</span>
            </button>
          </div>

          {errorMsg && (
            <p className="px-1 text-xs text-rose-400">{errorMsg}</p>
          )}
        </div>

        {/* Thread Metadata & Status Bar */}
        <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff4500] text-white font-display font-bold text-sm">
              r/
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#ff4500]/15 border border-[#ff4500]/35 px-2.5 py-0.5 font-semibold text-[#ff7a45]">
                  {data.subreddit}
                </span>
                <span className="text-[#7c889b]">• {data.timeAgo}</span>
                <span className="rounded bg-[#1a2234] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#9aa6b2]">
                  {mode === "post" ? "Post / Discussion" : "Video (Reddit)"}
                </span>
              </div>
              <h2 className="font-display text-sm sm:text-base font-semibold text-white truncate">
                {data.postTitle}
              </h2>
              <div className="flex items-center gap-4 text-xs text-[#9aa6b2]">
                <span className="inline-flex items-center gap-1">
                  <ArrowUp className="h-3.5 w-3.5 text-[#ff6a33]" />
                  {data.upvotesDisplay}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5 text-[#7c889b]" />
                  {animComments.toLocaleString()} comments
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
            {isAnalyzed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Analysis Complete
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#273147] bg-[#161e30] px-3 py-1 text-xs font-medium text-[#9aa6b2]">
                Awaiting Analysis
              </span>
            )}
            <span className="text-[11px] text-[#7c889b]">
              {animComments.toLocaleString()} comments analyzed
            </span>
          </div>
        </div>

        {/* 5 KPI Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-xl border border-[#232b3d] bg-[#101522] p-3.5 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-white">
                {animComments.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#8d99ab]">Comments Analyzed</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#232b3d] bg-[#101522] p-3.5 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-white">
                {animMasculinity}%
              </div>
              <div className="text-[11px] text-[#8d99ab]">Masculinity-Related</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#232b3d] bg-[#101522] p-3.5 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-rose-400">
                {animReinforcing}%
              </div>
              <div className="text-[11px] text-[#8d99ab]">Reinforcing Norms</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#232b3d] bg-[#101522] p-3.5 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Scale className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-emerald-400">
                {animChallenging}%
              </div>
              <div className="text-[11px] text-[#8d99ab]">Challenging / Critical</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#232b3d] bg-[#101522] p-3.5 flex items-center gap-3 col-span-2 sm:col-span-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 text-purple-400">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-purple-300">
                {animHarmful}%
              </div>
              <div className="text-[11px] text-[#8d99ab]">Harmful Discourse</div>
            </div>
          </div>
        </div>

        {/* 4 Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#1d2536] pb-2.5">
          {[
            { id: "overview", label: "Overview", icon: LayoutGrid },
            { id: "themes", label: "Themes & Scores", icon: SlidersHorizontal },
            { id: "sentiment", label: "Sentiment", icon: Smile },
            { id: "evidence", label: "Evidence", icon: CheckSquare },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as RedditTab)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium transition ${
                  active
                    ? "bg-[#221d47] text-indigo-200 border border-indigo-500/45"
                    : "text-[#8d99ab] hover:text-white hover:bg-[#101522]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              {/* 10-Axis Discourse Profile Radar */}
              <div className="relative rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-5">
                <h3 className="font-display text-sm sm:text-base font-semibold text-white mb-2">
                  Masculinity Discourse Profile
                </h3>
                <div className="relative flex justify-center">
                  <svg viewBox="0 0 350 300" className="w-full max-w-[360px]">
                    {[2, 4, 6, 8, 10].map((lvl) => {
                      const r = (lvl / 10) * maxR;
                      const pts = radarAxes
                        .map((_, i) => {
                          const a = (Math.PI * 2 * i) / radarAxes.length - Math.PI / 2;
                          return `${(cx + r * Math.cos(a)).toFixed(1)},${(
                            cy +
                            r * Math.sin(a)
                          ).toFixed(1)}`;
                        })
                        .join(" ");
                      return (
                        <polygon
                          key={lvl}
                          points={pts}
                          fill="none"
                          stroke="#222b3e"
                          strokeWidth="1"
                        />
                      );
                    })}

                    {[2, 4, 6, 8, 10].map((lvl) => (
                      <text
                        key={`tick-${lvl}`}
                        x={cx + 4}
                        y={cy - (lvl / 10) * maxR + 2}
                        className="fill-[#667387] text-[8px] font-mono"
                      >
                        {lvl}
                      </text>
                    ))}

                    {radarAxes.map((axis, i) => {
                      const a = (Math.PI * 2 * i) / radarAxes.length - Math.PI / 2;
                      const x2 = cx + maxR * Math.cos(a);
                      const y2 = cy + maxR * Math.sin(a);
                      const lx = cx + (maxR + 30) * Math.cos(a);
                      const ly = cy + (maxR + 22) * Math.sin(a);
                      const rVal = (clampScore(axis.value, 0, 10) / 10) * maxR;
                      const px = cx + rVal * Math.cos(a);
                      const py = cy + rVal * Math.sin(a);

                      return (
                        <g key={axis.label}>
                          <line
                            x1={cx}
                            y1={cy}
                            x2={x2}
                            y2={y2}
                            stroke="#222b3e"
                            strokeWidth="1"
                          />
                          <text
                            x={lx}
                            y={ly}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="fill-[#9aa6b2] text-[8px]"
                          >
                            {axis.label}
                          </text>
                          <circle
                            cx={px}
                            cy={py}
                            r="3.5"
                            fill="#a78bfa"
                            className="cursor-pointer"
                            onMouseEnter={() =>
                              setHoveredAxis({
                                label: axis.label,
                                value: axis.value,
                                x: px,
                                y: py,
                              })
                            }
                            onMouseLeave={() => setHoveredAxis(null)}
                          />
                        </g>
                      );
                    })}

                    <polygon
                      points={polygonPts}
                      fill="rgba(139, 92, 246, 0.34)"
                      stroke="#8b5cf6"
                      strokeWidth="2"
                      className="transition-all duration-500"
                    />
                  </svg>

                  {hoveredAxis && (
                    <div
                      style={{
                        left: `${(hoveredAxis.x / 350) * 100}%`,
                        top: `${(hoveredAxis.y / 300) * 100}%`,
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-full -mt-2 z-20 rounded-lg border border-violet-400/40 bg-[#090c14]/95 px-2.5 py-1 text-[11px] whitespace-nowrap"
                    >
                      <span className="text-[#c3cedb]">{hoveredAxis.label}: </span>
                      <span className="font-mono font-bold text-violet-300">
                        {hoveredAxis.value.toFixed(1)}/10
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Top Themes in Comments */}
              <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-5 space-y-3.5">
                <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                  Top Themes in Comments
                </h3>
                <div className="space-y-3">
                  {data.topThemes.map((theme) => (
                    <div key={theme.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-[#e2e8f0]">{theme.name}</span>
                        <span className="font-mono text-xs text-[#9aa6b2]">
                          {theme.pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#1c2436] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6366f1] to-[#a855f7] transition-all duration-700"
                          style={{ width: `${theme.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Masculinity Intensity Score Gauge */}
              <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                    Masculinity Intensity Score
                  </h3>
                  <Info className="h-3.5 w-3.5 text-[#7c889b]" />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-around gap-5">
                  <div className="flex flex-col items-center">
                    <svg viewBox="0 0 160 92" className="w-40">
                      <path
                        d="M 12 80 A 68 68 0 0 1 148 80"
                        fill="none"
                        stroke="#1e273a"
                        strokeWidth="12"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 12 80 A 68 68 0 0 1 148 80"
                        fill="none"
                        stroke="#8b5cf6"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${gaugeFill} ${gaugeArc}`}
                        className="transition-all duration-700"
                      />
                    </svg>
                    <div className="-mt-9 text-center">
                      <div className="font-display text-2xl font-bold text-white">
                        {animIntensity.toFixed(1)}
                        <span className="text-xs font-normal text-[#8d99ab]">
                          {" "}
                          / 10
                        </span>
                      </div>
                      <span className="mt-1 inline-block rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-medium text-violet-300">
                        {data.intensityLabel}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs font-mono text-[#8d99ab]">
                    <div>0 – 2 &nbsp; Very Low</div>
                    <div>3 – 4 &nbsp; Low</div>
                    <div>5 – 6 &nbsp; Moderate</div>
                    <div className="text-white font-semibold">7 – 8 &nbsp; High</div>
                    <div>9 – 10 &nbsp;Very High</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (5 cols) */}
            <div className="lg:col-span-5 space-y-5">
              {/* AI Summary */}
              <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-violet-400" />
                  <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                    AI Summary
                  </h3>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[#b8c4d4]">
                  {data.aiSummary}
                </p>
              </div>

              {/* Sentiment Distribution Donut */}
              <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-5">
                <h3 className="font-display text-sm sm:text-base font-semibold text-white mb-4">
                  Sentiment Distribution
                </h3>
                <div className="flex items-center justify-around gap-4">
                  <div className="relative h-32 w-32 flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                      <circle
                        cx="60"
                        cy="60"
                        r={donutR}
                        fill="none"
                        stroke="#1e273a"
                        strokeWidth="14"
                      />
                      {isAnalyzed && (
                        <>
                          <circle
                            cx="60"
                            cy="60"
                            r={donutR}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="14"
                            strokeDasharray={`${posDash} ${donutC}`}
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r={donutR}
                            fill="none"
                            stroke="#f43f5e"
                            strokeWidth="14"
                            strokeDasharray={`${negDash} ${donutC}`}
                            strokeDashoffset={-posDash}
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r={donutR}
                            fill="none"
                            stroke="#64748b"
                            strokeWidth="14"
                            strokeDasharray={`${neuDash} ${donutC}`}
                            strokeDashoffset={-(posDash + negDash)}
                          />
                        </>
                      )}
                    </svg>
                    <div className="absolute text-center">
                      <div className="font-display text-base font-bold text-white">
                        {animComments.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-[#8d99ab]">Comments</div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs flex-1 max-w-[160px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#cbd5e1]">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        Positive
                      </span>
                      <span className="font-mono font-semibold text-white">
                        {data.sentiment.positive}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#cbd5e1]">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                        Negative
                      </span>
                      <span className="font-mono font-semibold text-white">
                        {data.sentiment.negative}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#cbd5e1]">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                        Neutral
                      </span>
                      <span className="font-mono font-semibold text-white">
                        {data.sentiment.neutral}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Representative Comments */}
              <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Quote className="h-4 w-4 text-violet-400" />
                    <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                      Representative Comments
                    </h3>
                  </div>
                  {data.evidence.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setShowAllEvidence((prev) => !prev)}
                      className="text-xs text-indigo-300 hover:text-indigo-200"
                    >
                      {showAllEvidence ? "Show Less" : "View All →"}
                    </button>
                  )}
                </div>

                {visibleEvidence.length === 0 ? (
                  <p className="text-xs text-[#8d99ab]">
                    No comments extracted yet. Analyze a Reddit post or video to view quotes.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {visibleEvidence.map((ev, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#1f283b] bg-[#0b0f19] p-3 space-y-2"
                      >
                        <p className="text-xs italic text-[#e2e8f0] leading-relaxed">
                          {ev.quote}
                        </p>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="rounded bg-[#1a2234] px-2 py-0.5 text-[#9aa6b2]">
                            {ev.theme}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 font-medium ${
                              ev.stance === "Reinforcing"
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-sky-500/15 text-sky-300"
                            }`}
                          >
                            {ev.stance}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Download Full Report CTA */}
              <button
                type="button"
                onClick={handleDownloadReport}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#2a3449] bg-[#141b2c] hover:bg-[#1a2338] px-4 py-3 text-xs sm:text-sm font-semibold text-white transition"
              >
                <Download className="h-4 w-4 text-indigo-300" />
                <span>Download Full Report</span>
              </button>
            </div>
          </div>
        )}

        {/* THEMES & SCORES TAB */}
        {activeTab === "themes" && (
          <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-white">
              All 10 Masculinity Codes — Scores (0–10)
            </h3>
            <div className="space-y-3.5">
              {data.allCodes.map((c) => (
                <div key={c.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-[#e2e8f0]">{c.name}</span>
                    <span className="font-mono font-semibold text-violet-300">
                      {c.score.toFixed(1)} / 10
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#1c2436] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                      style={{ width: `${c.score * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SENTIMENT TAB */}
        {activeTab === "sentiment" && (
          <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Thread Sentiment & Stance Breakdown
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl border border-[#222b3e] bg-[#0b0f19] p-4">
                <div className="text-xs text-emerald-400 font-medium">Positive</div>
                <div className="font-display text-2xl font-bold text-white mt-1">
                  {data.sentiment.positive}%
                </div>
              </div>
              <div className="rounded-xl border border-[#222b3e] bg-[#0b0f19] p-4">
                <div className="text-xs text-rose-400 font-medium">Negative</div>
                <div className="font-display text-2xl font-bold text-white mt-1">
                  {data.sentiment.negative}%
                </div>
              </div>
              <div className="rounded-xl border border-[#222b3e] bg-[#0b0f19] p-4">
                <div className="text-xs text-slate-400 font-medium">Neutral</div>
                <div className="font-display text-2xl font-bold text-white mt-1">
                  {data.sentiment.neutral}%
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EVIDENCE TAB */}
        {activeTab === "evidence" && (
          <div className="rounded-2xl border border-[#232b3d] bg-[#101522]/95 p-6 space-y-3.5">
            <h3 className="font-display text-lg font-semibold text-white">
              All Representative Comments & Quotes
            </h3>
            {data.evidence.length === 0 ? (
              <p className="text-sm text-[#8d99ab]">
                Analyze a Reddit post or video above to see representative thread comments.
              </p>
            ) : (
              <div className="space-y-3">
                {data.evidence.map((ev, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#222b3e] bg-[#0b0f19] p-4 space-y-2"
                  >
                    <p className="text-sm italic text-[#f1f5f9]">{ev.quote}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded bg-[#1a2234] px-2.5 py-0.5 text-[#9aa6b2]">
                        {ev.theme} • {ev.scoreLabel}
                      </span>
                      <span
                        className={`rounded px-2.5 py-0.5 font-medium ${
                          ev.stance === "Reinforcing"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-sky-500/15 text-sky-300"
                        }`}
                      >
                        {ev.stance}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Closed Jeff Pill */}
      {!isJeffOpen && (
        <button
          type="button"
          onClick={() => setIsJeffOpen(true)}
          className="fixed right-3 bottom-6 z-30 inline-flex items-center gap-2 rounded-full border border-indigo-400/40 bg-[#121826]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl hover:border-indigo-400 transition"
        >
          <Sparkles className="h-4 w-4 text-indigo-400" />
          <span>Jeff</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#9aa6b2]" />
        </button>
      )}

      {/* Open Jeff Drawer */}
      {isJeffOpen && (
        <aside className="fixed right-4 bottom-4 top-20 z-40 w-[calc(100vw-2rem)] max-w-[360px] rounded-2xl border border-[#252e42] bg-[#101522]/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#1f283b] bg-[#151c2d]">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-4 w-4 text-indigo-400 shrink-0" />
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-white">
                  Jeff
                </div>
                <div className="truncate text-[11px] text-[#8d99ab]">
                  {isAnalyzed ? `${data.subreddit} thread guide` : "Reddit guide"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsJeffOpen(false)}
              className="rounded-lg p-1 text-[#8d99ab] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 text-xs leading-relaxed">
            {jeffMessages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 ${
                    m.sender === "user"
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "border border-[#222b3e] bg-[#161e30] text-[#dce5f0] rounded-bl-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleJeffSend();
            }}
            className="p-3 border-t border-[#1f283b] bg-[#131927] flex items-center gap-2"
          >
            <input
              type="text"
              value={jeffInput}
              onChange={(e) => setJeffInput(e.target.value)}
              placeholder="Ask Jeff about this Reddit post or video..."
              className="flex-1 rounded-xl border border-[#252e42] bg-[#0b0f19] px-3 py-2 text-xs text-white placeholder-[#5d697c] focus:border-indigo-500/50 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
