import { NextRequest, NextResponse } from "next/server";

export type RedditMode = "post" | "video";

export interface RedditRadarProfile {
  emotionalStoicism: number;
  protectorInstinct: number;
  dominanceAuthority: number;
  providerIdentity: number;
  materialStatus: number;
  competitionGrind: number;
  physicalEnhancement: number;
  misogynyPolicing: number;
  homophobiaNonConformity: number;
  hyperIndependence: number;
}

export interface RedditThemeBar {
  name: string;
  pct: number;
  key: string;
}

export interface RedditCodeScore {
  name: string;
  score: number;
  key: string;
}

export interface RedditEvidenceItem {
  quote: string;
  theme: string;
  stance: "Reinforcing" | "Challenging";
  scoreLabel: string;
}

export interface RedditAnalysisResult {
  mode: RedditMode;
  subreddit: string;
  timeAgo: string;
  postTitle: string;
  upvotesDisplay: string;
  commentsAnalyzed: number;
  masculinityRelatedPct: number;
  reinforcingPct: number;
  challengingPct: number;
  harmfulDiscoursePct: number;
  intensityScore: number;
  intensityLabel: string;
  aiSummary: string;
  radar: RedditRadarProfile;
  topThemes: RedditThemeBar[];
  allCodes: RedditCodeScore[];
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  keywords: { word: string; weight: number }[];
  evidence: RedditEvidenceItem[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function countPattern(text: string, re: RegExp): number {
  const matches = text.match(re);
  return matches ? matches.length : 0;
}

function intensityLabelFor(score: number): string {
  if (score < 2.5) return "Very Low";
  if (score < 4.5) return "Low";
  if (score < 6.5) return "Moderate";
  if (score < 8.5) return "High";
  return "Very High";
}

function extractSentences(text: string): string[] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 15);
}

function extractKeywords(text: string): { word: string; weight: number }[] {
  const stop = new Set([
    "about", "above", "after", "again", "against", "almost", "along", "already",
    "also", "always", "among", "around", "because", "been", "before", "being",
    "between", "both", "could", "does", "doing", "done", "down", "during", "each",
    "either", "even", "ever", "every", "feel", "feels", "felt", "from", "have",
    "having", "here", "hers", "herself", "himself", "into", "just", "kind", "know",
    "like", "make", "makes", "making", "many", "more", "most", "much", "must",
    "never", "only", "other", "others", "over", "people", "really", "same", "should",
    "since", "some", "something", "still", "such", "than", "that", "their", "them",
    "then", "there", "these", "they", "thing", "things", "think", "this", "those",
    "through", "time", "under", "until", "very", "want", "what", "when", "where",
    "which", "while", "with", "without", "would", "your", "yourself"
  ]);

  const counts = new Map<string, number>();
  const tokens = text.toLowerCase().match(/[a-z][a-z'-]{2,}/g) || [];
  for (const tok of tokens) {
    const clean = tok.replace(/^[-']+|[-']+$/g, "");
    if (clean.length < 4 || stop.has(clean)) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }

  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  if (ranked.length === 0) {
    return [{ word: "discourse", weight: 7 }];
  }
  const top = ranked[0][1];
  return ranked.map(([word, c]) => ({
    word,
    weight: clamp(Math.round((c / top) * 10), 4, 10),
  }));
}

function classifySentenceStance(sentence: string): "Reinforcing" | "Challenging" {
  const s = sentence.toLowerCase();
  const challengeSignals = countPattern(
    s,
    /\b(but|however|although|though|not all|double standard|unfair|question|challeng|myth|toxic|stigma|healthy|open up|therapy|spectrum|nuance|depends)\b/g
  );
  const reinforceSignals = countPattern(
    s,
    /\b(real man|real men|man up|must be|supposed to|always|never|alpha|dominat|provide|breadwinner|tough|coward|weak|stoic)\b/g
  );
  return challengeSignals > reinforceSignals ? "Challenging" : "Reinforcing";
}

function scoreAxesFromSemantics(text: string): RedditRadarProfile {
  const t = text.toLowerCase();
  const words = Math.max(25, (t.match(/[a-z']+/g) || []).length);
  const norm = (hits: number, base = 1.6, scale = 1.35) =>
    Number(clamp(base + hits * scale + (hits / words) * 25, 1.0, 9.8).toFixed(1));

  return {
    emotionalStoicism: norm(
      countPattern(t, /\b(stoic|emotion\w*|cry|crying|feelings|bottle\w*|suppress\w*|vulnerable|tough|man up|unbothered|calm)\b/g),
      1.8
    ),
    protectorInstinct: norm(
      countPattern(t, /\b(protect\w*|defend\w*|guard\w*|safe\w*|shield\w*|carry|heavy|sacrific\w*|danger|threat)\b/g),
      1.4
    ),
    dominanceAuthority: norm(
      countPattern(t, /\b(dominan\w*|authorit\w*|control\w*|alpha|leader\w*|power|respect|submi\w*|command|bully\w*|hierarchy)\b/g),
      1.5
    ),
    providerIdentity: norm(
      countPattern(t, /\b(provid\w*|breadwinner|financ\w*|income|salary|pay|afford|support\w*|career|job|dut\w*|responsib\w*)\b/g),
      1.4
    ),
    materialStatus: norm(
      countPattern(t, /\b(money|wealth\w*|rich|status|luxury|car|house|asset\w*|flex|clout|worth|value)\b/g),
      1.3
    ),
    competitionGrind: norm(
      countPattern(t, /\b(grind\w*|hustle\w*|disciplin\w*|work\w*|effort|ambition|comp\w*|win\w*|los\w*|burnout|routine|success)\b/g),
      1.5
    ),
    physicalEnhancement: norm(
      countPattern(t, /\b(gym|lift\w*|muscle\w*|body|physique|fit\w*|lean|bulk\w*|strength|attract\w*|look\w*|appear\w*)\b/g),
      1.3
    ),
    misogynyPolicing: norm(
      countPattern(t, /\b(masculin\w*|unmasculin\w*|what kind of a man|aren't you a man|women|woman|girl\w*|double standard|blame|polic\w*)\b/g),
      1.7
    ),
    homophobiaNonConformity: norm(
      countPattern(t, /\b(gay|homophob\w*|effeminat\w*|soft|weak|sissy|conform\w*|deviat\w*|different|judg\w*)\b/g),
      1.2
    ),
    hyperIndependence: norm(
      countPattern(t, /\b(alone|lonely|isolat\w*|by myself|on my own|no one|rely on|self-reliant|independ\w*|help)\b/g),
      1.4
    ),
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const modeField = String(formData.get("mode") || "post").toLowerCase();
    const mode: RedditMode = modeField === "video" ? "video" : "post";
    const rawInput = String(formData.get("input") || "").trim();
    const uploadedVideo = formData.get("video") as File | null;

    const fullText = [rawInput, uploadedVideo?.name || ""].filter(Boolean).join("\n").trim();
    if (!fullText) {
      return NextResponse.json(
        { error: "Provide Reddit post text, a URL, or a video file to analyze." },
        { status: 400 }
      );
    }

    const subMatch = rawInput.match(/r\/([A-Za-z0-9_]+)/i);
    const subreddit = subMatch
      ? `r/${subMatch[1]}`
      : mode === "video"
      ? "r/Videos"
      : "r/Discussion";

    const lines = rawInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const postTitle =
      lines.length >= 2 && lines[1].length <= 65
        ? `${lines[0].slice(0, 80)} — ${lines[1]}`
        : lines[0]
        ? lines[0].length > 96
          ? `${lines[0].slice(0, 93)}...`
          : lines[0]
        : uploadedVideo?.name || "Reddit Submission";

    const radar = scoreAxesFromSemantics(fullText);

    const allCodes: RedditCodeScore[] = [
      { name: "Emotional Stoicism", score: radar.emotionalStoicism, key: "stoicism" },
      { name: "Dominance & Authority", score: radar.dominanceAuthority, key: "dominance" },
      { name: "Physical Enhancement & Body Image", score: radar.physicalEnhancement, key: "physical" },
      { name: "Competition & Grind", score: radar.competitionGrind, key: "grind" },
      { name: "Provider Identity", score: radar.providerIdentity, key: "provider" },
      { name: "Protector Instinct", score: radar.protectorInstinct, key: "protector" },
      { name: "Hyper-Independence", score: radar.hyperIndependence, key: "independence" },
      { name: "Material Status", score: radar.materialStatus, key: "material" },
      { name: "Misogyny & Policing", score: radar.misogynyPolicing, key: "policing" },
      { name: "Homophobia & Non-Conformity", score: radar.homophobiaNonConformity, key: "nonconformity" },
    ];

    const sortedCodes = [...allCodes].sort((a, b) => b.score - a.score);
    const topThemes: RedditThemeBar[] = sortedCodes.slice(0, 5).map((item) => ({
      name: item.name,
      pct: clamp(Math.round((item.score / 10) * 94), 14, 96),
      key: item.key,
    }));

    const sentences = extractSentences(fullText);
    const lower = fullText.toLowerCase();
    const wordCount = Math.max(1, (lower.match(/[a-z']+/g) || []).length);

    const reinforceCues = countPattern(
      lower,
      /\b(real man|real men|man up|must|supposed to|always|never|alpha|dominat|provide|tough|strong)\b/g
    );
    const challengeCues = countPattern(
      lower,
      /\b(but|however|although|though|not all|question|challeng|double standard|unfair|nuance|healthy|open|support)\b/g
    );
    const harmfulCues = countPattern(
      lower,
      /\b(toxic|bully\w*|coward\w*|weak|attack\w*|polic\w*|hate|blame|judg\w*|harm)\b/g
    );

    const totalStanceCues = Math.max(1, reinforceCues + challengeCues);
    const reinforcingPct = clamp(
      Math.round((reinforceCues / totalStanceCues) * 72 + 12),
      15,
      86
    );
    const challengingPct = clamp(
      Math.round((challengeCues / totalStanceCues) * 65 + 10),
      10,
      75
    );
    const harmfulDiscoursePct = clamp(
      Math.round(8 + (harmfulCues / Math.max(4, wordCount / 25)) * 22),
      4,
      48
    );

    const themeSum = sortedCodes.slice(0, 4).reduce((acc, c) => acc + c.score, 0);
    const intensityScore = Number(clamp(themeSum / 4, 1.2, 9.7).toFixed(1));
    const intensityLabel = intensityLabelFor(intensityScore);

    const masculinityRelatedPct = clamp(
      Math.round(40 + (intensityScore / 10) * 52),
      25,
      98
    );

    const posHits = countPattern(
      lower,
      /\b(good|great|strong|healthy|support|help|respect|success\w*|confident|calm)\b/g
    );
    const negHits = countPattern(
      lower,
      /\b(bad|hard|hurt|burn\w*|attack\w*|toxic|bully\w*|unfair|lonely|anxiet\w*|depress\w*|problem\w*)\b/g
    );
    const positive = clamp(24 + posHits * 4, 12, 58);
    const negative = clamp(24 + negHits * 4, 12, 62);
    const neutral = Math.max(6, 100 - positive - negative);

    const primaryTheme = topThemes[0]?.name || "Masculinity Discourse";
    const secondaryTheme = topThemes[1]?.name || "Social Expectations";
    const leadExcerpt = sentences[0]
      ? sentences[0].length > 135
        ? `${sentences[0].slice(0, 132)}...`
        : sentences[0]
      : postTitle;

    const balanceNote =
      reinforcingPct >= challengingPct
        ? `It leans more toward reinforcing traditional norms (${reinforcingPct}% reinforcing vs. ${challengingPct}% challenging)`
        : `It leans more toward challenging or qualifying traditional norms (${challengingPct}% challenging vs. ${reinforcingPct}% reinforcing)`;

    const aiSummary = `Reading this ${
      mode === "video" ? "Reddit video submission" : "Reddit post"
    } in ${subreddit} ("${leadExcerpt}"), the primary discourse signals cluster around ${primaryTheme.toLowerCase()} and ${secondaryTheme.toLowerCase()} (${intensityScore.toFixed(
      1
    )}/10 intensity). ${balanceNote}, with ${harmfulDiscoursePct}% harmful-discourse markers across ${Math.max(
      1,
      sentences.length
    )} analyzed segments.`;

    const keywords = extractKeywords(fullText);

    const evidence: RedditEvidenceItem[] = sentences.slice(0, 4).map((s, idx) => {
      const clipped = s.length > 165 ? `${s.slice(0, 162)}...` : s;
      const assignedTheme = topThemes[idx % Math.max(1, topThemes.length)]?.name || primaryTheme;
      return {
        quote: `"${clipped}"`,
        theme: assignedTheme,
        stance: classifySentenceStance(s),
        scoreLabel: `Segment ${idx + 1}`,
      };
    });

    const result: RedditAnalysisResult = {
      mode,
      subreddit,
      timeAgo: "Analyzed input",
      postTitle,
      upvotesDisplay: `${lines.length} lines`,
      commentsAnalyzed: Math.max(1, sentences.length),
      masculinityRelatedPct,
      reinforcingPct,
      challengingPct,
      harmfulDiscoursePct,
      intensityScore,
      intensityLabel,
      aiSummary,
      radar,
      topThemes,
      allCodes,
      sentiment: { positive, negative, neutral },
      keywords,
      evidence,
    };

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to analyze Reddit input",
      },
      { status: 500 }
    );
  }
}
