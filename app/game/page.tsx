import { GameScreen } from "@/components/game/game-screen";
import { Screen } from "@/components/screen";

/**
 * The game itself. Everything it plays comes from the client-side game store,
 * filled in by the setup screen, so this page is only the frame around it.
 */
export default function Game() {
  return (
    <Screen>
      <div className="lg:min-h-0 lg:flex-1">
        <GameScreen />
      </div>
    </Screen>
  );
}
