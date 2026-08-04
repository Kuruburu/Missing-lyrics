import Image from "next/image";
import { getT } from "@/app/i18n/server";
import { Button } from "@/components/button";
import { SignInMenu } from "@/components/sign-in-menu";
import { auth, signIn, signOut } from "@/lib/auth";

/** Providers offered in the sign-in menu — mirrors lib/auth.ts. */
const PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
];

/**
 * Top-right corner of the screen: a sign-in menu when signed out, and the
 * current player's chip with a way out when signed in.
 */
export async function UserMenu() {
  const { t } = await getT();
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return (
      <SignInMenu
        label={t("auth.signIn")}
        providers={PROVIDERS}
        onSelect={async (providerId: string) => {
          "use server";
          await signIn(providerId);
        }}
      />
    );
  }

  const name = user.name ?? user.email ?? "";

  return (
    <div className="surface-panel flex items-center gap-3 py-2 pr-2 pl-3">
      {user.image ? (
        <Image
          src={user.image}
          alt=""
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-full border-2 border-ink object-cover"
        />
      ) : (
        <span className="text-label flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-action-from">
          {name.slice(0, 1).toUpperCase()}
        </span>
      )}

      <span className="text-label max-w-32 truncate">{name}</span>

      <form
        action={async () => {
          "use server";
          await signOut();
        }}
      >
        <Button type="submit" variant="secondary" size="sm">
          {t("auth.signOut")}
        </Button>
      </form>
    </div>
  );
}

export default UserMenu;
