import { getT } from "@/app/i18n/server";
import { signIn, signOut } from "@/lib/auth";

export async function SignIn({ provider }: { provider?: string }) {
  const { t } = await getT();

  return (
    <form
      action={async () => {
        "use server";
        await signIn(provider);
      }}
    >
      <button className="bg-neutral-700 text-white p-2 rounded-md">
        {t("auth.signInWith", { provider })}
      </button>
    </form>
  );
}

export async function SignOut() {
  const { t } = await getT();

  return (
    <form
      action={async () => {
        "use server";
        await signOut();
      }}
      className="w-full"
    >
      <button className="bg-neutral-700 text-white p-2 rounded-md">
        {t("auth.signOut")}
      </button>
    </form>
  );
}
