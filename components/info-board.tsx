"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";
import { SegmentedToggle } from "@/components/segmented-toggle";

/**
 * The board on the right of the screen. Flips between explaining how to play
 * and how to build a set of missing lyrics; each state is a heading plus a
 * short body, ready to be filled in with the real copy.
 */

type BoardTopic = "play" | "create";

const TOPICS: BoardTopic[] = ["play", "create"];
/** Each topic's body is written as this many numbered steps in the locale files. */
const STEP_COUNT = 3;

export function InfoBoard({ className = "" }: { className?: string }) {
  const { t } = useT();
  const [topic, setTopic] = useState<BoardTopic>("play");

  return (
    <section className={`surface-panel flex flex-col gap-4 p-5 ${className}`}>
      <SegmentedToggle
        label={t("board.switchLabel")}
        value={topic}
        onChange={setTopic}
        className="self-center"
        options={TOPICS.map((value) => ({
          value,
          label: t(`board.${value}.tab`),
        }))}
      />

      <div>
        <h2 className="text-subtitle mb-1">{t(`board.${topic}.title`)}</h2>
        <p className="text-description">{t(`board.${topic}.intro`)}</p>
      </div>

      <ol className="flex flex-col gap-3">
        {Array.from({ length: STEP_COUNT }, (_, i) => i + 1).map((step) => (
          <li key={step} className="flex items-start gap-3">
            <span className="text-label flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-action-from">
              {step}
            </span>
            <p className="text-default">{t(`board.${topic}.step${step}`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default InfoBoard;
