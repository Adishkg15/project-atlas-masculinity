"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Upload,
  Play,
  X,
  CheckCircle2,
  MessageSquare,
  Layers,
  TrendingUp,
  Scale,
  LayoutGrid,
  SlidersHorizontal,
  Smile,
  Search,
  CheckSquare,
  Dumbbell,
  Crown,
  Flame,
  Brain,
  Briefcase,
  Shield,
  Info,
  Film,
  Copy,
  Check,
  Download,
  History,
  Trash2,
  Sparkles,
  Send,
  ChevronRight,
} from "lucide-react";
import type { AnalysisResult } from "@/app/api/analyze-youtube/route";

const HISTORY_STORAGE_KEY = "atlas_youtube_analysis_history_v1";

export interface HistoryEntry {
  id: string;
  analyzedAtLabel: string;
  result: AnalysisResult;
}

interface JeffMessage {
  id: string;
  sender: "jeff" | "user";
  text: string;
}

interface FocusTopic {
  key: string;
  name: string;
  metricLabel: string;
}

const ZERO_STATE: AnalysisResult = {
  videoTitle: "No video uploaded yet",
  channelOrSource: "Upload a video file or paste a URL above to begin",
  duration: "00:00",
  viewsOrSize: "0 MB",
  uploadedAt: "Waiting for upload",
  commentsAnalyzed: 0,
  masculinityRelatedPct: 0,
  reinforcingPct: 0,
  challengingPct: 0,
  intensityScore: 0,
  intensityLabel: "None",
  aiSummary: "",
  radar: {
    emotionalStoicism: 0,
    protectorInstinct: 0,
    dominanceAuthority: 0,
    providerIdentity: 0,
    materialStatus: 0,
    competitionGrind: 0,
    physicalEnhancement: 0,
    misogynyPolicing: 0,
    hyperIndependence: 0,
  },
  topThemes: [
    { name: "Physical Enhancement & Body Image", pct: 0, key: "physical" },
    { name: "Dominance & Authority", pct: 0, key: "dominance" },
    { name: "Competition & Grind", pct: 0, key: "grind" },
    { name: "Emotional Stoicism", pct: 0, key: "stoicism" },
    { name: "Provider Identity", pct: 0, key: "provider" },
  ],
  allCodes: [
    { name: "Emotional Stoicism", score: 0, key: "stoicism" },
    { name: "Protector Instinct", score: 0, key: "protector" },
    { name: "Provider Identity", score: 0, key: "provider" },
    { name: "Dominance & Authority", score: 0, key: "dominance" },
    { name: "Competition & Grind", score: 0, key: "grind" },
    { name: "Physical Enhancement & Body Image", score: 0, key: "physical" },
    { name: "Material Status", score: 0, key: "material" },
    { name: "Hyper-Independence", score: 0, key: "independence" },
    { name: "Misogyny & Policing", score: 0, key: "policing" },
  ],
  sentiment: { positive: 0, negative: 0, neutral: 0 },
  keywords: [],
  evidence: [],
};

type SubTab = "overview" | "themes" | "sentiment" | "keywords" | "evidence";
type StanceFilter = "All" | "Reinforcing" | "Challenging";

function useCountUp(target: number, durationMs = 650, decimals = 0): number {
  const [value, setValue] = useState<number>(target);

  useEffect(() => {
    const startVal = 0;
    if (target === 0) {
      setValue(0);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (target - startVal) * eased;
      const factor = Math.pow(10, decimals);
      setValue(Math.round(current * factor) / factor);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, decimals]);

  return value;
}

function ThemeIcon({ themeKey }: { themeKey: string }) {
  switch (themeKey) {
    case "physical":
      return <Dumbbell className="h-4 w-4 text-indigo-400" />;
    case "dominance":
      return <Crown className="h-4 w-4 text-amber-400" />;
    case "grind":
      return <Flame className="h-4 w-4 text-orange-400" />;
    case "stoicism":
      return <Brain className="h-4 w-4 text-pink-400" />;
    case "provider":
      return <Briefcase className="h-4 w-4 text-sky-400" />;
    default:
      return <Shield className="h-4 w-4 text-emerald-400" />;
  }
}

function alternativeForKey(key: string | undefined, name: string): string {
  switch (key) {
    case "grind":
      return "Instead of treating every hour like a high-stakes hustle test, try focused work sprints paired with genuine recovery so you keep momentum without burning out.";
    case "stoicism":
      return "Rather than locking every emotion away, a healthier alternative is steady composure—staying calm under pressure while still having a trusted outlet to be honest about what weighs on you.";
    case "physical":
      return "Instead of chasing an extreme look for external validation, consider anchoring fitness and body habits in strength, energy, and long-term consistency.";
    case "dominance":
      return "Real strength doesn't need to overpower or belittle others; a grounded alternative is calm confidence, clear boundaries, and steady competence.";
    case "provider":
      return "Rather than tying your entire value to providing or output alone, try letting ambition support your life while protecting your wellbeing and relationships.";
    case "protector":
      return "Protecting people you care about works best when it's paired with healthy trust and shared responsibility—not carrying every threat alone.";
    case "material":
      return "Instead of using wealth or status symbols as proof of worth, treat money as a practical tool that buys freedom and stability rather than identity.";
    case "independence":
      return "Self-reliance is great up to the point where it isolates you; a balanced alternative is being capable on your own while still letting people in when needed.";
    case "policing":
      return "Instead of policing how men or people 'should' act to count as valid, a healthier lens is letting people grow into who they authentically are.";
    default:
      return `For ${name}, a grounded alternative is keeping whatever genuine discipline or insight helps you grow while setting aside rigid rules that create pressure.`;
  }
}

function blindSpotForKey(key: string | undefined, name: string): string {
  switch (key) {
    case "grind":
      return "Hustle-heavy clips often skip recovery costs, luck/timing, and how constant urgency can quietly drain focus or relationships.";
    case "stoicism":
      return "Clips praising extreme stoicism sometimes blur steady self-control with emotional suppression, which can build tension over time.";
    case "physical":
      return "Body-focused content often highlights end results while downplaying genetics, pacing, or sustainable habits.";
    case "dominance":
      return "Authority-focused framing sometimes treats control as the only form of respect, overlooking listening and collaboration.";
    case "provider":
      return "Provider framing can treat financial output as the sole measure of reliability and leave little room for rest or vulnerability.";
    default:
      return `Content around ${name} often presents a sharp single angle while leaving out nuance, trade-offs, or different personal contexts.`;
  }
}

function matchMentionedTopic(q: string, data: AnalysisResult): FocusTopic | null {
  for (const code of data.allCodes) {
    const words = code.name
      .toLowerCase()
      .split(/[\s&/-]+/)
      .filter((w) => w.length >= 4);
    if (words.some((w) => q.includes(w)) || q.includes(code.key)) {
      return {
        key: code.key,
        name: code.name,
        metricLabel: `${code.score.toFixed(1)}/10`,
      };
    }
  }
  return null;
}

function isClearlyOffTopic(q: string): boolean {
  const offTopicPatterns = [
    "weather",
    "stock price",
    "crypto",
    "recipe",
    "cook",
    "homework",
    "exam",
    "code a ",
    "write a python",
    "write a c++",
    "movie",
    "song",
    "football",
    "cricket",
  ];
  const videoKeywords = [
    "video",
    "stat",
    "score",
    "theme",
    "sentiment",
    "keyword",
    "quote",
    "evidence",
    "summar",
    "tldr",
    "alternat",
    "feel",
    "watch",
    "channel",
    "duration",
    "intensity",
    "reinforc",
    "challeng",
    "info",
    "detail",
    "about this",
    "talk",
    "blind spot",
    "nuance",
    "more",
    "why",
  ];
  const hasVideoWord = videoKeywords.some((k) => q.includes(k));
  const hasOffTopicWord = offTopicPatterns.some((k) => q.includes(k));
  return hasOffTopicWord && !hasVideoWord;
}

function buildJeffReply(
  prompt: string,
  data: AnalysisResult,
  isAnalyzed: boolean,
  activeVideoName: string | null,
  lastTopic: FocusTopic | null,
  turnCount: number
): { text: string; nextTopic: FocusTopic | null } {
  const q = prompt.trim().toLowerCase();
  const hasLoadedVideo = Boolean(activeVideoName) || isAnalyzed;

  if (!hasLoadedVideo) {
    return {
      text: "Hey, I'm right here with you. We don't have a video loaded or analyzed yet—drop a video file or paste a YouTube link and hit Analyze first. Once you do, I'll stay locked on that video with you: breaking down what it's saying, pointing out blind spots, offering practical alternatives, and being a steady friend you can open up to.",
      nextTopic: null,
    };
  }

  const title = isAnalyzed
    ? data.videoTitle
    : activeVideoName || "your loaded video";
  const activeThemes = data.topThemes.filter((t) => t.pct > 0);
  const leadTheme = activeThemes[0];
  const secondTheme = activeThemes[1];

  const defaultTopic: FocusTopic = leadTheme
    ? {
        key: leadTheme.key,
        name: leadTheme.name,
        metricLabel: `${leadTheme.pct}%`,
      }
    : {
        key: "grind",
        name: "Competition & Grind",
        metricLabel: "0%",
      };

  if (!isAnalyzed) {
    return {
      text: `I see "${title}" (${data.duration}) loaded right now, and its stats are still at 0 until you hit Analyze. Click Analyze first—then I can give you a clear summary, point out blind spots, share healthier alternatives, and chat through how the video lands with you.`,
      nextTopic: defaultTopic,
    };
  }

  const explicitTopic = matchMentionedTopic(q, data);
  const currentTopic = explicitTopic || lastTopic || defaultTopic;

  if (isClearlyOffTopic(q)) {
    return {
      text: `I'd rather keep things honest and focused—I'm here specifically to talk through "${title}" (${data.duration}), its stats, its themes, and how watching it hits you rather than unrelated topics. If you want, we can unpack ${currentTopic.name} (${currentTopic.metricLabel}) or talk through how the video made you feel.`,
      nextTopic: currentTopic,
    };
  }

  if (
    q.includes("info") ||
    q.includes("detail") ||
    q.includes("channel") ||
    q.includes("source") ||
    q.includes("duration") ||
    q.includes("metadata")
  ) {
    return {
      text: `Here's the video info for what you're looking at:\n• Title: ${title}\n• Source / Channel: ${data.channelOrSource}\n• Duration: ${data.duration}\n• Views / Size: ${data.viewsOrSize}\n• Timestamp / Status: ${data.uploadedAt}\n• Signals Analyzed: ${data.commentsAnalyzed.toLocaleString()}\n\nWant me to translate these numbers into what the video is actually emphasizing?`,
      nextTopic: currentTopic,
    };
  }

  if (
    q.includes("summar") ||
    q.includes("tldr") ||
    q.includes("what is this") ||
    q.includes("overview")
  ) {
    const themeLine = secondTheme
      ? `${leadTheme.name} (${leadTheme.pct}%) and ${secondTheme.name} (${secondTheme.pct}%)`
      : `${defaultTopic.name} (${defaultTopic.metricLabel})`;
    const stanceNote =
      data.reinforcingPct > data.challengingPct
        ? "It leans more toward reinforcing traditional norms than pushing back against them."
        : data.challengingPct > data.reinforcingPct
        ? "It leans noticeably toward challenging or questioning rigid norms."
        : "Its reinforcing and challenging signals are fairly balanced.";

    return {
      text: `Plain-English summary of "${title}":\n• Intensity: ${data.intensityScore.toFixed(1)} / 10 (${data.intensityLabel}) across ${data.commentsAnalyzed.toLocaleString()} signals (${data.masculinityRelatedPct}% masculinity-related).\n• Main themes: ${themeLine}.\n• Stance split: ${data.reinforcingPct}% reinforcing vs. ${data.challengingPct}% challenging/critical. ${stanceNote}\n\nDid watching this feel energizing to you, or did any part of it feel heavy?`,
      nextTopic: currentTopic,
    };
  }

  if (
    q.includes("blind spot") ||
    q.includes("nuance") ||
    q.includes("missing") ||
    q.includes("trade-off") ||
    q.includes("trade off")
  ) {
    const spot = blindSpotForKey(currentTopic.key, currentTopic.name);
    return {
      text: `Looking closely at "${title}" around ${currentTopic.name} (${currentTopic.metricLabel}):\n\n${spot}\n\nSeparating a helpful spark of discipline from rigid rules helps you keep what works and skip what doesn't. What part of this video felt most one-sided to you?`,
      nextTopic: currentTopic,
    };
  }

  if (
    q.includes("alternat") ||
    q.includes("healthier") ||
    q.includes("different angle") ||
    q.includes("instead") ||
    q.includes("better way")
  ) {
    const alt = alternativeForKey(currentTopic.key, currentTopic.name);
    return {
      text: `Here's a more grounded alternative for ${currentTopic.name} (${currentTopic.metricLabel}) in "${title}":\n\n${alt}\n\nYou get to decide which ideas actually fit your real life instead of adopting everything at face value. How does that alternative feel compared to what the video pushed?`,
      nextTopic: currentTopic,
    };
  }

  if (
    q.includes("theme") ||
    q.includes("score") ||
    q.includes("radar") ||
    q.includes("code") ||
    q.includes("more") ||
    q.includes("why")
  ) {
    if (explicitTopic) {
      return {
        text: `On "${title}", ${explicitTopic.name} sits at ${explicitTopic.metricLabel}.\n\nBlind spot to watch for: ${blindSpotForKey(
          explicitTopic.key,
          explicitTopic.name
        )}\n\nHealthier alternative: ${alternativeForKey(
          explicitTopic.key,
          explicitTopic.name
        )}`,
        nextTopic: explicitTopic,
      };
    }

    const topThree = activeThemes
      .slice(0, 3)
      .map((t) => `${t.name} (${t.pct}%)`);
    return {
      text: `For "${title}", the top themes are ${
        topThree.length > 0 ? topThree.join(", ") : "still at 0%"
      }, with overall intensity at ${data.intensityScore.toFixed(1)}/10.\n\nRight now we're focusing on ${currentTopic.name} (${currentTopic.metricLabel}): ${blindSpotForKey(
        currentTopic.key,
        currentTopic.name
      )} Want to look at a healthier alternative for ${currentTopic.name}, or talk through how it hit you?`,
      nextTopic: currentTopic,
    };
  }

  if (q.includes("sentiment") || q.includes("positive") || q.includes("negative")) {
    return {
      text: `For "${title}", sentiment breaks down to ${data.sentiment.positive}% positive, ${data.sentiment.negative}% negative, and ${data.sentiment.neutral}% neutral across ${data.commentsAnalyzed.toLocaleString()} signals, with ${data.reinforcingPct}% reinforcing vs. ${data.challengingPct}% challenging.\n\nSometimes upbeat or intense framing masks real pressure underneath. What kind of tone did you pick up on while watching?`,
      nextTopic: currentTopic,
    };
  }

  if (q.includes("keyword") || q.includes("quote") || q.includes("evidence")) {
    const kwList = data.keywords.slice(0, 6).map((k) => k.word);
    const firstEvidence = data.evidence[0];
    return {
      text: `In "${title}", the standout keywords are ${
        kwList.length > 0 ? kwList.join(", ") : "none extracted yet"
      }.${
        firstEvidence
          ? `\n\nSample evidence (${firstEvidence.theme} • ${firstEvidence.stance}): ${firstEvidence.quote}`
          : ""
      }\n\nIf a specific line or phrase caught your attention, share it here and we can unpack it together.`,
      nextTopic: currentTopic,
    };
  }

  if (
    q.includes("feel") ||
    q.includes("overwhelm") ||
    q.includes("stuck") ||
    q.includes("pressure") ||
    q.includes("anxious") ||
    q.includes("tired") ||
    q.includes("open") ||
    q.includes("friend") ||
    q.includes("talk")
  ) {
    const openers = [
      `I'm glad you're saying that out loud—no judgment here at all.`,
      `You don't have to keep that bottled up here. I'm listening.`,
      `That makes complete sense. You can be real with me about how this lands.`,
    ];
    const opener = openers[turnCount % openers.length];
    return {
      text: `${opener} Content around "${title}" and ${currentTopic.name.toLowerCase()} can easily trigger pressure, comparison, or mixed feelings even when it sounds confident on screen.\n\nIf you want a steady reset, here's a gentler frame: ${alternativeForKey(
        currentTopic.key,
        currentTopic.name
      )}\n\nWhat part of this is sitting heaviest with you right now?`,
      nextTopic: currentTopic,
    };
  }

  const rotations = [
    `Staying right with "${title}" (${data.duration}): it shows ${data.intensityScore.toFixed(1)}/10 intensity, ${data.reinforcingPct}% reinforcing vs. ${data.challengingPct}% challenging signals, and ${currentTopic.name} (${currentTopic.metricLabel}) as a key focus. We can look at blind spots, healthier alternatives, or just talk through how you're feeling after watching.`,
    `Looking at "${title}" through ${currentTopic.name} (${currentTopic.metricLabel}) and a ${data.intensityScore.toFixed(1)}/10 intensity score: I'm here as a grounded friend and sounding board. Ask me for a summary, blind spots, an alternative angle, or tell me what stood out to you.`,
  ];

  return {
    text: rotations[turnCount % rotations.length],
    nextTopic: currentTopic,
  };
}

export default function YouTubeAnalysisPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<string>("00:00");
  const [urlInput, setUrlInput] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<SubTab>("overview");
  const [stanceFilter, setStanceFilter] = useState<StanceFilter>("All");
  const [hoveredRadar, setHoveredRadar] = useState<{
    label: string;
    value: number;
    x: number;
    y: number;
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStage, setAnalysisStage] = useState<string>("");
  const [isAnalyzed, setIsAnalyzed] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedQuoteIdx, setCopiedQuoteIdx] = useState<number | null>(null);
  const [data, setData] = useState<AnalysisResult>(ZERO_STATE);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const [isJeffOpen, setIsJeffOpen] = useState<boolean>(false);
  const [jeffInput, setJeffInput] = useState<string>("");
  const [isJeffThinking, setIsJeffThinking] = useState<boolean>(false);
  const [lastTopic, setLastTopic] = useState<FocusTopic | null>(null);
  const [jeffMessages, setJeffMessages] = useState<JeffMessage[]>([
    {
      id: "jeff-welcome",
      sender: "jeff",
      text: "Hey, I'm Jeff. Upload or analyze a video here and we can chat about what's in it—I can summarize the video, spot blind spots, share healthier alternatives, or just be a steady friend you can open up to.",
    },
  ]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HistoryEntry[];
        if (Array.isArray(parsed)) setHistory(parsed);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  useEffect(() => {
    if (isJeffOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [jeffMessages, isJeffThinking, isJeffOpen]);

  const persistHistory = (next: HistoryEntry[]) => {
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const pushJeffNote = (text: string) => {
    setJeffMessages((prev) => [
      ...prev,
      {
        id: `jeff-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: "jeff",
        text,
      },
    ]);
  };

  const loadSelectedVideo = (file: File) => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoFile(file);
    setUrlInput(file.name);
    setErrorMsg(null);
    setIsAnalyzed(false);
    setLastTopic(null);
    setData(ZERO_STATE);

    const objectUrl = URL.createObjectURL(file);
    setVideoPreviewUrl(objectUrl);

    const tempVideo = document.createElement("video");
    tempVideo.preload = "metadata";
    tempVideo.src = objectUrl;
    tempVideo.onloadedmetadata = () => {
      const totalSec = Math.floor(tempVideo.duration || 0);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      setVideoDuration(`${mins}:${secs.toString().padStart(2, "0")}`);
    };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    loadSelectedVideo(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setErrorMsg("Please drop a valid video file (.mp4, .mov, .webm, etc.).");
      return;
    }
    loadSelectedVideo(file);
  };

  const handleClear = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoFile(null);
    setVideoPreviewUrl(null);
    setVideoDuration("00:00");
    setUrlInput("");
    setIsAnalyzed(false);
    setLastTopic(null);
    setErrorMsg(null);
    setData(ZERO_STATE);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    if (!videoFile && !urlInput.trim()) {
      setErrorMsg("Upload a video file or enter a YouTube URL first.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisStage("Reading video & preparing discourse signals...");
    setErrorMsg(null);

    const stageTimer = window.setTimeout(() => {
      setAnalysisStage("Scoring masculinity themes, sentiment & evidence...");
    }, 900);

    try {
      const formData = new FormData();
      if (videoFile) formData.append("video", videoFile);
      formData.append("url", urlInput);
      formData.append("duration", videoDuration);

      const res = await fetch("/api/analyze-youtube", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as AnalysisResult & { error?: string };
      if (!res.ok) throw new Error(json.error || "Analysis failed");

      setData(json);
      setIsAnalyzed(true);

      const lead = json.topThemes[0];
      setLastTopic(
        lead
          ? { key: lead.key, name: lead.name, metricLabel: `${lead.pct}%` }
          : null
      );

      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        analyzedAtLabel: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        result: json,
      };
      persistHistory([entry, ...history].slice(0, 12));

      pushJeffNote(
        `I just went through "${json.videoTitle}"—it sits at ${json.intensityScore.toFixed(1)}/10 (${json.intensityLabel}), led by ${json.topThemes[0]?.name || "core themes"} (${json.topThemes[0]?.pct ?? 0}%). Ask me for a summary, blind spots, healthier alternatives, or just tell me how watching it felt.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error analyzing video");
    } finally {
      window.clearTimeout(stageTimer);
      setIsAnalyzing(false);
      setAnalysisStage("");
    }
  };

  const handleSelectHistoryItem = (entry: HistoryEntry) => {
    setData(entry.result);
    setUrlInput(entry.result.videoTitle);
    setVideoDuration(entry.result.duration || "00:00");
    setIsAnalyzed(true);
    setErrorMsg(null);
    setActiveTab("overview");

    const lead = entry.result.topThemes[0];
    setLastTopic(
      lead
        ? { key: lead.key, name: lead.name, metricLabel: `${lead.pct}%` }
        : null
    );

    pushJeffNote(
      `Pulled up "${entry.result.videoTitle}" from your history (${entry.result.intensityScore.toFixed(1)}/10 intensity). Want a plain-English summary, blind spots, alternative angles, or just to talk through what stood out?`
    );
  };

  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    persistHistory(history.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const handleCopySummary = async () => {
    const topThemeText = data.topThemes
      .map((t) => `${t.name}: ${t.pct}%`)
      .join(", ");
    const text = `${data.videoTitle} — Masculinity Intensity: ${data.intensityScore.toFixed(1)}/10 (${data.intensityLabel})\nTop Themes: ${topThemeText}`;
    await navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 1800);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeName = (data.videoTitle || "youtube-analysis")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    link.download = `${safeName}-analysis.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyQuote = async (quote: string, idx: number) => {
    await navigator.clipboard.writeText(quote);
    setCopiedQuoteIdx(idx);
    window.setTimeout(() => setCopiedQuoteIdx(null), 1500);
  };

  const handleSendToJeff = (customPrompt?: string) => {
    const messageText = (customPrompt ?? jeffInput).trim();
    if (!messageText || isJeffThinking) return;

    const activeVideoName =
      videoFile?.name || (urlInput.trim() ? urlInput.trim() : null);

    const userMsg: JeffMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: "user",
      text: messageText,
    };

    const nextCount = jeffMessages.length + 1;
    setJeffMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setJeffInput("");
    setIsJeffThinking(true);

    window.setTimeout(() => {
      const { text, nextTopic } = buildJeffReply(
        messageText,
        data,
        isAnalyzed,
        activeVideoName,
        lastTopic,
        nextCount
      );
      setLastTopic(nextTopic);
      pushJeffNote(text);
      setIsJeffThinking(false);
    }, 220);
  };

  const animatedSignals = useCountUp(data.commentsAnalyzed, 650, 0);
  const animatedMasculinityPct = useCountUp(data.masculinityRelatedPct, 650, 0);
  const animatedReinforcingPct = useCountUp(data.reinforcingPct, 650, 0);
  const animatedChallengingPct = useCountUp(data.challengingPct, 650, 0);
  const animatedIntensity = useCountUp(data.intensityScore, 700, 1);

  const radarAxes = [
    { label: "Emotional Stoicism", value: data.radar.emotionalStoicism },
    { label: "Protector Instinct", value: data.radar.protectorInstinct },
    { label: "Dominance & Authority", value: data.radar.dominanceAuthority },
    { label: "Provider Identity", value: data.radar.providerIdentity },
    { label: "Material Status", value: data.radar.materialStatus },
    { label: "Competition & Grind", value: data.radar.competitionGrind },
    { label: "Physical Enhancement", value: data.radar.physicalEnhancement },
    { label: "Misogyny & Policing", value: data.radar.misogynyPolicing },
    { label: "Hyper-Independence", value: data.radar.hyperIndependence },
  ];

  const cx = 160;
  const cy = 140;
  const maxR = 88;
  const polygonPoints = radarAxes
    .map((axis, idx) => {
      const angle = (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
      const r = (Math.min(10, Math.max(0, axis.value)) / 10) * maxR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const gaugeRadius = 74;
  const gaugeCircumference = Math.PI * gaugeRadius;
  const gaugeProgress =
    (Math.min(10, Math.max(0, data.intensityScore)) / 10) * gaugeCircumference;

  const donutR = 54;
  const donutC = 2 * Math.PI * donutR;
  const posLen = (data.sentiment.positive / 100) * donutC;
  const negLen = (data.sentiment.negative / 100) * donutC;
  const neuLen = (data.sentiment.neutral / 100) * donutC;

  const filteredEvidence = data.evidence.filter((item) =>
    stanceFilter === "All" ? true : item.stance === stanceFilter
  );

  return (
    <div className="min-h-screen bg-[#0b0e14] text-[#f8fafc] pb-16">
      <div className="shell pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 shadow-lg shadow-red-600/25 ring-1 ring-white/15">
              <Play className="h-5 w-5 fill-white text-white ml-0.5" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                YouTube Analysis
              </h1>
              <p className="text-sm text-[#9aa6b2] mt-0.5">
                Upload a video or paste a link to analyze masculinity discourse, themes, and sentiment.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAnalyzed && (
              <>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b3546] bg-[#141a26]/90 px-3.5 py-2 text-xs font-medium text-[#c3cedb] hover:border-indigo-500/40 hover:text-white transition"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-indigo-400" />
                      Copy Overview
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b3546] bg-[#141a26]/90 px-3.5 py-2 text-xs font-medium text-[#c3cedb] hover:border-indigo-500/40 hover:text-white transition"
                >
                  <Download className="h-3.5 w-3.5 text-indigo-400" />
                  Export JSON
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsJeffOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition shadow-md ${
                isJeffOpen
                  ? "border-indigo-400/60 bg-indigo-600 text-white shadow-indigo-600/25"
                  : "border-[#2b3546] bg-[#141a26] text-indigo-200 hover:border-indigo-500/50 hover:bg-[#1a2232]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              <span>Ask Jeff</span>
            </button>
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border border-t-white/10 bg-[#141a26]/90 backdrop-blur-md p-3 shadow-xl transition ${
            isDragging
              ? "border-dashed border-indigo-400 bg-indigo-950/25 ring-2 ring-indigo-500/30"
              : "border-[#2b3546]"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#384459] bg-[#1d2634] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#263143] hover:border-indigo-400/50 transition"
            >
              <Upload className="h-4 w-4 text-[#7692ff]" />
              {videoFile ? "Change Video" : "Upload Video"}
            </button>

            <div className="relative flex-1 flex items-center rounded-xl border border-[#2b3546] bg-[#0f141e]/90 px-3.5 py-2.5 focus-within:border-indigo-500/50 transition">
              <Film className="h-4 w-4 text-[#9aa6b2] mr-2.5 shrink-0" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Drag & drop a video file, upload, or paste https://www.youtube.com/watch?v=..."
                className="w-full bg-transparent text-sm text-white placeholder-[#667385] focus:outline-none"
              />
              {(urlInput || videoFile) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="ml-2 text-[#9aa6b2] hover:text-white"
                  title="Clear"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition"
            >
              <Play className="h-4 w-4 fill-white" />
              {isAnalyzing ? "Analyzing..." : "Analyze"}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-xs">
            <span className="text-[#667385]">
              {isDragging
                ? "Drop your video file now to load it..."
                : "Tip: Drag & drop an .mp4 / .mov / .webm file directly here or paste a link."}
            </span>
            {errorMsg && <span className="text-rose-400">{errorMsg}</span>}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 backdrop-blur-md p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-xl border border-[#2b3546] bg-[#0b0e14] flex items-center justify-center">
              {videoPreviewUrl ? (
                <video
                  src={videoPreviewUrl}
                  className="h-full w-full object-cover"
                  controls
                  muted
                />
              ) : (
                <Film className="h-6 w-6 text-[#46536a]" />
              )}
              <span className="pointer-events-none absolute top-1 right-1 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-white">
                {videoDuration}
              </span>
            </div>

            <div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-white">
                {videoFile && !isAnalyzed ? videoFile.name : data.videoTitle}
              </h2>
              <p className="text-xs text-[#9aa6b2] mt-0.5">
                {videoFile && !isAnalyzed
                  ? `Ready to analyze • ${(videoFile.size / (1024 * 1024)).toFixed(1)} MB`
                  : `${data.channelOrSource} • ${data.viewsOrSize} • ${data.uploadedAt}`}
              </p>
              {isAnalyzing && analysisStage && (
                <p className="text-xs text-indigo-300 mt-1 animate-pulse">
                  {analysisStage}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
            {isAnalyzed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Analysis Complete
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2b3546] bg-[#1d2634] px-3 py-1 text-xs font-medium text-[#9aa6b2]">
                {isAnalyzing ? "Processing Video..." : "Awaiting Analysis (0)"}
              </span>
            )}
            <span className="text-xs text-[#9aa6b2]">
              {animatedSignals.toLocaleString()} signals analyzed
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 hover:border-indigo-500/35 p-5 flex items-center gap-4 transition">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">
                {animatedSignals.toLocaleString()}
              </div>
              <div className="text-xs text-[#9aa6b2]">Signals Analyzed</div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 hover:border-violet-500/35 p-5 flex items-center gap-4 transition">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">
                {animatedMasculinityPct}%
              </div>
              <div className="text-xs text-[#9aa6b2]">Masculinity-Related</div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 hover:border-rose-500/35 p-5 flex items-center gap-4 transition">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-rose-400">
                {animatedReinforcingPct}%
              </div>
              <div className="text-xs text-[#9aa6b2]">
                Reinforcing Traditional Norms
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 hover:border-emerald-500/35 p-5 flex items-center gap-4 transition">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-emerald-400">
                {animatedChallengingPct}%
              </div>
              <div className="text-xs text-[#9aa6b2]">Challenging / Critical</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-[#2b3546] pb-3">
          {[
            { id: "overview", label: "Overview", icon: LayoutGrid },
            { id: "themes", label: "Themes & Scores", icon: SlidersHorizontal },
            { id: "sentiment", label: "Sentiment", icon: Smile },
            { id: "keywords", label: "Keywords", icon: Search },
            { id: "evidence", label: "Evidence", icon: CheckSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as SubTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-600/25 text-indigo-300 border border-indigo-500/40"
                    : "text-[#9aa6b2] hover:text-white hover:bg-[#141a26]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 backdrop-blur-md p-5 h-full flex flex-col justify-center">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-base font-semibold text-white">
                    Masculinity Discourse Profile
                  </h3>
                  <span className="text-[11px] text-[#9aa6b2]">
                    Hover nodes for score
                  </span>
                </div>
                <div className="relative flex justify-center">
                  <svg viewBox="0 0 320 280" className="w-full max-w-[320px]">
                    {[2, 4, 6, 8, 10].map((level) => {
                      const r = (level / 10) * maxR;
                      const pts = radarAxes
                        .map((_, idx) => {
                          const angle =
                            (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
                          return `${(cx + r * Math.cos(angle)).toFixed(1)},${(
                            cy +
                            r * Math.sin(angle)
                          ).toFixed(1)}`;
                        })
                        .join(" ");
                      return (
                        <polygon
                          key={level}
                          points={pts}
                          fill="none"
                          stroke="#2b3546"
                          strokeWidth="1"
                        />
                      );
                    })}

                    {radarAxes.map((axis, idx) => {
                      const angle =
                        (Math.PI * 2 * idx) / radarAxes.length - Math.PI / 2;
                      const x2 = cx + maxR * Math.cos(angle);
                      const y2 = cy + maxR * Math.sin(angle);
                      const lx = cx + (maxR + 24) * Math.cos(angle);
                      const ly = cy + (maxR + 18) * Math.sin(angle);
                      const rVal =
                        (Math.min(10, Math.max(0, axis.value)) / 10) * maxR;
                      const px = cx + rVal * Math.cos(angle);
                      const py = cy + rVal * Math.sin(angle);

                      return (
                        <g key={axis.label}>
                          <line
                            x1={cx}
                            y1={cy}
                            x2={x2}
                            y2={y2}
                            stroke="#2b3546"
                            strokeWidth="1"
                          />
                          <text
                            x={lx}
                            y={ly}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="fill-[#9aa6b2] text-[8.5px]"
                          >
                            {axis.label}
                          </text>
                          <circle
                            cx={px}
                            cy={py}
                            r="4"
                            fill="#a5b4fc"
                            stroke="#0b0e14"
                            strokeWidth="1.5"
                            className="cursor-pointer transition-all duration-300 hover:r-[6px]"
                            onMouseEnter={() =>
                              setHoveredRadar({
                                label: axis.label,
                                value: axis.value,
                                x: px,
                                y: py,
                              })
                            }
                            onMouseLeave={() => setHoveredRadar(null)}
                          />
                        </g>
                      );
                    })}

                    <polygon
                      points={polygonPoints}
                      fill="rgba(99, 102, 241, 0.35)"
                      stroke="#818cf8"
                      strokeWidth="2"
                      className="transition-all duration-500"
                    />
                  </svg>

                  {hoveredRadar && (
                    <div
                      style={{
                        left: `${(hoveredRadar.x / 320) * 100}%`,
                        top: `${(hoveredRadar.y / 280) * 100}%`,
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-full -mt-2 z-20 rounded-lg border border-indigo-400/40 bg-[#0b0e14]/95 px-2.5 py-1 text-[11px] shadow-xl whitespace-nowrap"
                    >
                      <span className="text-[#c3cedb]">{hoveredRadar.label}: </span>
                      <span className="font-mono font-bold text-indigo-300">
                        {hoveredRadar.value.toFixed(1)}/10
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 backdrop-blur-md p-5 space-y-4">
                <h3 className="font-display text-base font-semibold text-white">
                  Top Themes in This Video
                </h3>
                <div className="space-y-4">
                  {data.topThemes.map((theme) => (
                    <div key={theme.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2.5 text-[#f8fafc]">
                          <ThemeIcon themeKey={theme.key} />
                          <span>{theme.name}</span>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#c3cedb]">
                          {theme.pct}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#232d3d] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-700"
                          style={{ width: `${theme.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 backdrop-blur-md p-5">
                <div className="pointer-events-none absolute -bottom-16 left-1/4 h-36 w-56 rounded-full bg-indigo-600/15 blur-3xl" />
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-display text-base font-semibold text-white">
                    Masculinity Intensity Score
                  </h3>
                  <Info className="h-4 w-4 text-[#9aa6b2]" />
                </div>

                <div className="relative flex flex-col sm:flex-row items-center justify-around gap-6">
                  <div className="relative flex flex-col items-center">
                    <svg viewBox="0 0 180 105" className="w-48">
                      <path
                        d="M 16 90 A 74 74 0 0 1 164 90"
                        fill="none"
                        stroke="#232d3d"
                        strokeWidth="14"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 16 90 A 74 74 0 0 1 164 90"
                        fill="none"
                        stroke="#818cf8"
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeDasharray={`${gaugeProgress} ${gaugeCircumference}`}
                        className="transition-all duration-700"
                      />
                    </svg>
                    <div className="-mt-12 text-center">
                      <div className="font-display text-3xl font-bold text-white">
                        {animatedIntensity.toFixed(1)}
                        <span className="text-sm font-normal text-[#9aa6b2]">
                          {" "}
                          / 10
                        </span>
                      </div>
                      <span className="mt-1 inline-block rounded-full bg-indigo-500/20 px-3 py-0.5 text-xs font-medium text-indigo-300">
                        {data.intensityLabel}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#9aa6b2] font-mono">
                    <div>0 – 2 &nbsp; Very Low</div>
                    <div>3 – 4 &nbsp; Low</div>
                    <div>5 – 6 &nbsp; Moderate</div>
                    <div className="text-white font-semibold">7 – 8 &nbsp; High</div>
                    <div>9 – 10 &nbsp;Very High</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "themes" && (
          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Masculinity Codes — Scores (0–10)
            </h3>
            <div className="space-y-4">
              {data.allCodes.map((code) => (
                <div key={code.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <ThemeIcon themeKey={code.key} />
                      <span>{code.name}</span>
                    </div>
                    <span className="font-mono font-semibold text-indigo-300">
                      {code.score.toFixed(1)} / 10
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#232d3d] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                      style={{ width: `${code.score * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "sentiment" && (
          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 p-6">
            <h3 className="font-display text-lg font-semibold text-white mb-6">
              Discourse & Comment Sentiment
            </h3>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
              <div className="relative h-44 w-44 flex items-center justify-center">
                <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                  <circle
                    cx="70"
                    cy="70"
                    r={donutR}
                    fill="none"
                    stroke="#232d3d"
                    strokeWidth="16"
                  />
                  {isAnalyzed && (
                    <>
                      <circle
                        cx="70"
                        cy="70"
                        r={donutR}
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="16"
                        strokeDasharray={`${posLen} ${donutC}`}
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r={donutR}
                        fill="none"
                        stroke="#fb7185"
                        strokeWidth="16"
                        strokeDasharray={`${negLen} ${donutC}`}
                        strokeDashoffset={-posLen}
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r={donutR}
                        fill="none"
                        stroke="#94a3b8"
                        strokeWidth="16"
                        strokeDasharray={`${neuLen} ${donutC}`}
                        strokeDashoffset={-(posLen + negLen)}
                      />
                    </>
                  )}
                </svg>
                <div className="absolute text-center">
                  <div className="font-display text-xl font-bold text-white">
                    {data.commentsAnalyzed.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#9aa6b2]">Signals</div>
                </div>
              </div>

              <div className="space-y-3 text-sm min-w-[200px]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#c3cedb]">
                    <span className="h-3 w-3 rounded-full bg-emerald-400" />
                    Positive
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {data.sentiment.positive}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#c3cedb]">
                    <span className="h-3 w-3 rounded-full bg-rose-400" />
                    Negative
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {data.sentiment.negative}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#c3cedb]">
                    <span className="h-3 w-3 rounded-full bg-slate-400" />
                    Neutral
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {data.sentiment.neutral}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "keywords" && (
          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 p-6">
            <h3 className="font-display text-lg font-semibold text-white mb-6">
              Top Masculinity-Related Keywords
            </h3>
            {data.keywords.length === 0 ? (
              <p className="text-sm text-[#9aa6b2]">
                0 keywords extracted. Upload a video and click Analyze to view top terms.
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-6 py-8">
                {data.keywords.map((kw) => (
                  <span
                    key={kw.word}
                    style={{ fontSize: `${Math.max(14, kw.weight * 3.4)}px` }}
                    className="font-display font-bold text-indigo-300/90 hover:text-white transition"
                  >
                    {kw.word}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "evidence" && (
          <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-semibold text-white">
                Representative Quotes & Evidence
              </h3>
              {data.evidence.length > 0 && (
                <div className="flex items-center gap-1.5">
                  {(["All", "Reinforcing", "Challenging"] as StanceFilter[]).map(
                    (filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setStanceFilter(filter)}
                        className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                          stanceFilter === filter
                            ? "bg-indigo-600/30 text-indigo-200 border border-indigo-500/40"
                            : "bg-[#1d2634] text-[#9aa6b2] hover:text-white"
                        }`}
                      >
                        {filter}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {filteredEvidence.length === 0 ? (
              <p className="text-sm text-[#9aa6b2]">
                {data.evidence.length === 0
                  ? "0 evidence items yet. Upload a video and click Analyze to extract representative statements."
                  : `No ${stanceFilter.toLowerCase()} quotes found for this video.`}
              </p>
            ) : (
              <div className="space-y-3">
                {filteredEvidence.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#2b3546] bg-[#0f141e] p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm italic text-[#f8fafc]">{item.quote}</p>
                      <button
                        type="button"
                        onClick={() => handleCopyQuote(item.quote, i)}
                        className="shrink-0 rounded-lg border border-[#2b3546] bg-[#141a26] p-1.5 text-[#9aa6b2] hover:text-white transition"
                        title="Copy quote"
                      >
                        {copiedQuoteIdx === i ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-md bg-[#1d2634] px-2.5 py-1 text-[#9aa6b2]">
                        {item.theme}
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-1 font-medium ${
                          item.stance === "Reinforcing"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {item.stance}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="rounded-2xl border border-[#2b3546] border-t-white/10 bg-[#141a26]/90 backdrop-blur-md p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-indigo-400" />
              <h3 className="font-display text-lg font-semibold text-white">
                Past Video Analysis History
              </h3>
              <span className="rounded-full bg-[#1d2634] px-2.5 py-0.5 font-mono text-xs text-[#9aa6b2]">
                {history.length}
              </span>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-[#9aa6b2]">
              No past video analyses recorded yet. Once you analyze a video, it will appear here so you can reopen its report anytime.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectHistoryItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectHistoryItem(item);
                    }
                  }}
                  className="group cursor-pointer rounded-xl border border-[#2b3546] bg-[#0f141e]/90 p-4 hover:border-indigo-500/50 transition flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-semibold text-white group-hover:text-indigo-300 transition">
                        {item.result.videoTitle}
                      </div>
                      <div className="text-xs text-[#9aa6b2] mt-0.5">
                        {item.result.channelOrSource} • {item.analyzedAtLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                      className="rounded-md p-1 text-[#667385] hover:bg-rose-500/15 hover:text-rose-400 transition"
                      title="Remove from history"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#1e2736] text-xs">
                    <span className="font-mono text-indigo-300 font-semibold">
                      Intensity: {item.result.intensityScore.toFixed(1)}/10
                    </span>
                    <span className="text-[#9aa6b2]">
                      {item.result.topThemes[0]?.name || "Overview"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {!isJeffOpen && (
        <button
          type="button"
          onClick={() => setIsJeffOpen(true)}
          className="fixed right-3 bottom-6 z-30 inline-flex items-center gap-2 rounded-full border border-indigo-400/40 bg-[#141a26]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl shadow-indigo-950/80 backdrop-blur-md hover:border-indigo-400 hover:bg-[#1a2334] transition"
          title="Open Jeff"
        >
          <Sparkles className="h-4 w-4 text-indigo-400" />
          <span>Jeff</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#9aa6b2]" />
        </button>
      )}

      {isJeffOpen && (
        <aside
          aria-label="Jeff video companion"
          className="fixed right-4 bottom-4 top-20 z-40 w-[calc(100vw-2rem)] max-w-[370px] rounded-2xl border border-[#2b3546] border-t-white/15 bg-[#111722]/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#232c3d] bg-[#151c29]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-white leading-tight">
                  Jeff
                </div>
                <div className="truncate text-[11px] text-[#9aa6b2]">
                  {isAnalyzed
                    ? `Video guide • ${data.videoTitle}`
                    : "Video guide & sounding board"}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsJeffOpen(false)}
              className="rounded-lg p-1.5 text-[#9aa6b2] hover:bg-[#222c3e] hover:text-white transition"
              title="Close Jeff"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 px-3.5 py-2.5 border-b border-[#1f2838] bg-[#0e131c]/70">
            {[
              "Summarize this video",
              "Point out blind spots",
              "Suggest healthier alternatives",
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isJeffThinking}
                onClick={() => handleSendToJeff(chip)}
                className="rounded-full border border-[#2b3546] bg-[#161e2c] px-2.5 py-1 text-[11px] text-[#c3cedb] hover:border-indigo-400/50 hover:text-white disabled:opacity-50 transition"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 text-xs leading-relaxed">
            {jeffMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line ${
                    msg.sender === "user"
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "border border-[#263042] bg-[#171f2e] text-[#dbe4ee] rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isJeffThinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-[#263042] bg-[#171f2e] px-3.5 py-2 text-[#9aa6b2]">
                  Jeff is typing...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendToJeff();
            }}
            className="p-3 border-t border-[#232c3d] bg-[#141b27] flex items-center gap-2"
          >
            <input
              type="text"
              value={jeffInput}
              onChange={(e) => setJeffInput(e.target.value)}
              placeholder="Ask Jeff to summarize, share alternatives, or chat..."
              className="flex-1 rounded-xl border border-[#2b3546] bg-[#0c1018] px-3 py-2 text-xs text-white placeholder-[#667385] focus:border-indigo-500/50 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition"
              title="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
