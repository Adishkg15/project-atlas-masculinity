export type AvatarGender = "female" | "male";

export interface TimeGreetingContext {
  period: "morning" | "afternoon" | "evening" | "late night";
  greeting: string;
  oopsLine: string;
  promptLine: string;
  formattedTime: string;
}

export function getDeviceTimeGreeting(now: Date = new Date()): TimeGreetingContext {
  const hour = now.getHours();
  const formattedTime = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (hour >= 5 && hour < 12) {
    return {
      period: "morning",
      greeting: "Good morning!",
      oopsLine:
        "Oops—almost told you it was midnight! Let me unroll the right scroll...",
      promptLine:
        "Good morning! Which video, post, or thread are we looking into first today?",
      formattedTime,
    };
  }

  if (hour >= 12 && hour < 17) {
    return {
      period: "afternoon",
      greeting: "Good afternoon!",
      oopsLine:
        "Hold on—dropped half the dispatch in the mud! Right, here’s the real message...",
      promptLine:
        "Good afternoon! What video or discussion do you want to analyze next?",
      formattedTime,
    };
  }

  if (hour >= 17 && hour < 22) {
    return {
      period: "evening",
      greeting: "Good evening!",
      oopsLine:
        "Whoops—read the parchment upside down for a second! Let me fix that...",
      promptLine:
        "Good evening! Ready to check a video, dive into Reddit, or ask Jeff?",
      formattedTime,
    };
  }

  return {
    period: "late night",
    greeting: "Burning the midnight oil?",
    oopsLine:
      "Oof—nearly said 'good morning' while the clock’s past midnight! Let me reset...",
    promptLine:
      "Late session! Which video or post are we breaking down before you log off?",
    formattedTime,
  };
}
