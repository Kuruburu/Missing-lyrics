"use client";

import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Button } from "@/components/button";
import { SegmentedToggle } from "@/components/segmented-toggle";
import {
  MAX_SONGS,
  useGameSetupActions,
  useGameSetupBundle,
  useGameSetupMode,
  useGameSetupOptions,
  useGameSetupSongs,
  type SetupMode,
} from "@/lib/stores/game-setup";
import { startGameAction } from "@/lib/actions/game";
import { useGameActions } from "@/lib/stores/game";
import { DROP_ANIMATION } from "@/constants/transitions";
import { SortableSetupRow, SetupRow, RowIconButton } from "./setup-row";

export function SetupList() {
  const { t } = useT();

  const mode = useGameSetupMode();
  const { setMode, removeSong, clearBundle, moveSong } = useGameSetupActions();
  const songs = useGameSetupSongs();
  const bundle = useGameSetupBundle();
  // Only `fullSong` is needed here — the rest are read on the game screen,
  // since they change what is shown rather than what is built.
  const options = useGameSetupOptions();

  const router = useRouter();
  const { start } = useGameActions();
  const [isStarting, startGame] = useTransition();

  const [activeId, setActiveId] = useState<string | null>(null);
  const activeSong = songs.find((song) => song.id === activeId) ?? null;

  // The drag overlay is portalled to <body>, which only exists in the browser.
  // Nothing renders into it until a drag starts, so skipping it on the server
  // costs nothing.
  const hasDom = typeof document !== "undefined";

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const from = songs.findIndex((song) => song.id === active.id);
    const to = songs.findIndex((song) => song.id === over.id);
    if (from !== -1 && to !== -1) moveSong(from, to);
  }

  const isReady = mode === "songs" ? songs.length > 0 : bundle !== null;

  function handleStart() {
    startGame(async () => {
      // The rounds are built on the server: it picks the parts and keeps the
      // answers, which is why the client never sees them until it checks.
      const rounds = await startGameAction(
        mode === "bundle" && bundle
          ? { mode: "bundle", bundleId: bundle.id, fullSong: options.fullSong }
          : { mode: "songs", songIds: songs.map((song) => song.id), fullSong: options.fullSong }
      );

      if (rounds.length === 0) return;

      start(rounds);
      router.push("/game");
    });
  }

  return (
    <section className="surface-panel flex min-h-0 min-w-0 flex-col gap-4 p-4 sm:p-5 lg:h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-subtitle">{t("setup.list.title")}</h2>
        {mode === "songs" ? (
          <span className="text-description tabular-nums">
            {t("setup.list.counter", {
              selected: songs.length,
              max: MAX_SONGS,
            })}
          </span>
        ) : null}
      </div>

      <SegmentedToggle
        label={t("setup.modeLabel")}
        value={mode}
        onChange={(next: SetupMode) => setMode(next)}
        className="self-start"
        options={[
          { value: "songs", label: t("setup.mode.songs") },
          { value: "bundle", label: t("setup.mode.bundle") },
        ]}
      />

      {/* The line-up absorbs the frame's spare height: it scrolls once there
          are more rows than fit, rather than pushing the panel taller. */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {mode === "songs" ? (
          songs.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis]}
              measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={() => setActiveId(null)}
            >
              <SortableContext items={songs.map((song) => song.id)} strategy={verticalListSortingStrategy}>
                <ul className="flex flex-col gap-2">
                  {songs.map((song, index) => (
                    <SortableSetupRow
                      key={song.id}
                      item={song}
                      position={index + 1}
                      onRemove={() => removeSong(song.id)}
                      removeLabel={t("setup.remove")}
                      dragLabel={t("setup.reorder")}
                    />
                  ))}
                </ul>
              </SortableContext>
              {hasDom &&
                createPortal(
                  <DragOverlay dropAnimation={DROP_ANIMATION}>
                    {activeSong ? (
                      <ul>
                        <SetupRow
                          item={activeSong}
                          className="rotate-1 cursor-grabbing shadow-[0_8px_0_0_var(--color-ink)]"
                        />
                      </ul>
                    ) : null}
                  </DragOverlay>,
                  document.body
                )}
            </DndContext>
          ) : (
            <EmptySlot title={t("setup.empty.songs.title")} hint={t("setup.empty.songs.hint")} />
          )
        ) : bundle ? (
          <ul>
            <SetupRow
              item={bundle}
              actions={
                <RowIconButton label={t("setup.remove")} onClick={clearBundle}>
                  ×
                </RowIconButton>
              }
            />
          </ul>
        ) : (
          <EmptySlot title={t("setup.empty.bundle.title")} hint={t("setup.empty.bundle.hint")} />
        )}
      </div>

      <Button size="lg" disabled={!isReady || isStarting} className="w-full" onClick={handleStart}>
        {isStarting ? t("setup.starting") : t("setup.start")}
      </Button>
    </section>
  );
}

function EmptySlot({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="surface-slot flex min-h-40 flex-col items-center justify-center gap-1 p-6 text-center">
      <p className="text-label">{title}</p>
      <p className="text-description">{hint}</p>
    </div>
  );
}

export default SetupList;
