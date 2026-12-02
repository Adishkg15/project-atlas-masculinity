"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AvatarGender,
  getDeviceTimeGreeting,
  TimeGreetingContext,
} from "@/lib/avatarMessenger";

const AVATAR_CONFIG: Record<
  AvatarGender,
  { label: string; role: string; src: string }
> = {
  female: {
    label: "Messenger (Female)",
    role: "Dispatch Guide",
    src: "/avatars/female-avatar.jpg",
  },
  male: {
    label: "Messenger (Male)",
    role: "Dispatch Guide",
    src: "/avatars/male-avatar.jpg",
  },
};

export default function OverviewAvatarGuide() {
  const [gender, setGender] = useState<AvatarGender>("female");
  const [timeCtx, setTimeCtx] = useState<TimeGreetingContext>(() =>
    getDeviceTimeGreeting()
  );
  const [showOopsBeat, setShowOopsBeat] = useState(true);

  useEffect(() => {
    setTimeCtx(getDeviceTimeGreeting(new Date()));
    const clockInterval = setInterval(() => {
      setTimeCtx(getDeviceTimeGreeting(new Date()));
    }, 60_000);

    return () => clearInterval(clockInterval);
  }, []);

  useEffect(() => {
    setShowOopsBeat(true);
    const beatTimer = setTimeout(() => {
      setShowOopsBeat(false);
    }, 3200);

    return () => clearTimeout(beatTimer);
  }, [gender]);

  const current = AVATAR_CONFIG[gender];

  return (
    <section
      aria-label="Avatar Welcome Guide"
      className="rounded-2xl border border-slate-700/70 bg-slate-900/85 p-5 text-slate-100 shadow-lg"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <img
            src={current.src}
            alt={current.label}
            className="h-20 w-20 shrink-0 rounded-xl border border-sky-400/40 bg-slate-800 object-cover"
          />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 font-medium text-sky-300">
                {current.role}
              </span>
              <span>Device Time: {timeCtx.formattedTime}</span>
            </div>

            {showOopsBeat ? (
              <p className="text-sm italic text-amber-300">{timeCtx.oopsLine}</p>
            ) : (
              <p className="text-sm text-slate-400">{timeCtx.greeting}</p>
            )}

            <h2 className="text-base font-semibold text-white">
              {timeCtx.promptLine}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setGender("female")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              gender === "female"
                ? "bg-sky-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Female Avatar
          </button>
          <button
            type="button"
            onClick={() => setGender("male")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              gender === "male"
                ? "bg-sky-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Male Avatar
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5 border-t border-slate-800 pt-3.5">
        <Link
          href="/youtube"
          className="rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-700"
        >
          Go to YouTube Analysis
        </Link>
        <Link
          href="/reddit"
          className="rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-700"
        >
          Go to Reddit Analysis
        </Link>
      </div>
    </section>
  );
}
