"use client";

import { useT } from "next-i18next/client";
import { Switch } from "@/components/switch";
import { GAME_OPTION_KEYS, useGameSetupActions, useGameSetupOptions } from "@/lib/stores/game-setup";

/**
 * What the player gets to see while guessing. Each switch is a hint the round
 * can do without, so the panel doubles as the difficulty dial.
 */
export function GameOptions() {
  const { t } = useT();

  const options = useGameSetupOptions();
  const { setOption } = useGameSetupActions();

  return (
    <section className="surface-panel flex flex-col gap-1 p-4 sm:p-5">
      <h2 className="text-subtitle mb-1">{t("setup.options.title")}</h2>

      {GAME_OPTION_KEYS.map((key) => (
        <Switch
          key={key}
          checked={options[key]}
          onChange={(value) => setOption(key, value)}
          label={t(`setup.options.${key}.label`)}
          description={t(`setup.options.${key}.hint`)}
        />
      ))}
    </section>
  );
}

export default GameOptions;
