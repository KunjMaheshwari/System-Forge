"use client";

import React, { useEffect, useState } from "react";
import { SectionHeader } from "@/components/EditorialPrimitives";

const LS_PREFS = "systemforge_prefs_v1";

export default function SettingsPage() {
  const [targetRole, setTargetRole] = useState("Staff Systems Architect (L6)");
  const [dailyGoal, setDailyGoal] = useState("60");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LS_PREFS);
      if (raw) {
        const parsed = JSON.parse(raw) as { targetRole?: string; dailyGoal?: string };
        if (parsed.targetRole) setTargetRole(parsed.targetRole);
        if (parsed.dailyGoal) setDailyGoal(parsed.dailyGoal);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSave = () => {
    try {
      window.localStorage.setItem(LS_PREFS, JSON.stringify({ targetRole, dailyGoal }));
    } catch {
      // ignore
    }
    setSaved(true);
  };

  return (
    <main className="mx-auto w-full max-w-3xl space-y-10 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow="System · Preferences"
        title="Settings"
        description="Preferences are persisted in your browser storage."
      />

      <section className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="target-role" className="block text-[14px] font-medium text-[#F5F3EE]">
            Target Engineering Track
          </label>
          <input
            id="target-role"
            type="text"
            value={targetRole}
            onChange={(e) => {
              setTargetRole(e.target.value);
              setSaved(false);
            }}
            className="h-10 w-full rounded-[4px] border border-[#292929] bg-[#141414] px-3.5 text-[15px] text-[#F5F3EE] focus:border-[#F97316] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="daily-goal" className="block text-[14px] font-medium text-[#F5F3EE]">
            Daily Study Target (Minutes)
          </label>
          <input
            id="daily-goal"
            type="number"
            value={dailyGoal}
            onChange={(e) => {
              setDailyGoal(e.target.value);
              setSaved(false);
            }}
            className="h-10 w-40 rounded-[4px] border border-[#292929] bg-[#141414] px-3.5 font-mono text-[15px] text-[#F5F3EE] focus:border-[#F97316] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#292929] pt-6">
          <p className="text-[14px] text-[#A3A3A3]">
            Design System: Editorial Engineering (#0A0A0A / #F97316)
          </p>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[40px] rounded-[4px] bg-[#F97316] px-4 py-2 text-[14px] font-medium text-[#0A0A0A] transition-colors hover:bg-[#FB923C]"
          >
            {saved ? "Preferences Saved" : "Save Preferences"}
          </button>
        </div>
      </section>
    </main>
  );
}
