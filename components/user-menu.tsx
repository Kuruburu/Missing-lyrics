import Image from "next/image";
import { getT } from "@/app/i18n/server";
import { Button, ButtonLink } from "@/components/button";
import { auth, signOut } from "@/lib/auth";

/**
 * Top-right corner of the screen: a way in when signed out, and the current
 * player's chip with a way out when signed in.
 *
 * Signing in is a link to /login rather than a menu of providers, because there
 * is now an email/password form to show as well — too much to hang off a
 * dropdown, and a real page is linkable from anywhere that needs an account.
 */
export async function UserMenu() {
  const { t } = await getT();
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return <ButtonLink href="/login">{t("auth.signIn")}</ButtonLink>;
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
