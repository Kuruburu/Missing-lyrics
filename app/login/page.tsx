import { redirect } from "next/navigation";
import { getT } from "@/app/i18n/server";
import { AuthForm } from "@/components/auth/auth-form";
import { Button, ButtonLink } from "@/components/button";
import { Screen } from "@/components/screen";
import { signInWithProviderAction } from "@/lib/actions/auth";
import { auth } from "@/lib/auth";
import { safeRedirect } from "@/lib/safe-redirect";

/** Mirrors lib/auth.ts — the OAuth half of the providers, which have no form. */
const PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
];

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { t } = await getT();
  const { next } = await searchParams;
  const redirectTo = safeRedirect(next);

  // The proxy already turns an already-signed-in visitor away with a 307, so
  // this only fires if /login ever falls outside its matcher.
  if (await auth()) redirect(redirectTo);

  return (
    <Screen>
      <div className="flex min-h-0 flex-col items-center gap-4 sm:gap-5 lg:min-h-0 lg:flex-1 lg:justify-center">
        <section className="surface-panel flex w-full max-w-lg flex-col gap-4 p-5 sm:p-6">
          <div className="text-center">
            <h2 className="text-subtitle">{t("login.title")}</h2>
            <p className="text-description">{t("login.hint")}</p>
          </div>

          <AuthForm redirectTo={redirectTo} />

          <div className="flex items-center gap-3">
            <span className="h-0.5 flex-1 bg-ink/20" />
            <span className="text-description">{t("login.or")}</span>
            <span className="h-0.5 flex-1 bg-ink/20" />
          </div>

          <div className="flex flex-col gap-2">
            {PROVIDERS.map((provider) => (
              <form
                key={provider.id}
                action={async () => {
                  "use server";
                  await signInWithProviderAction(provider.id, redirectTo);
                }}
              >
                <Button type="submit" variant="secondary" className="w-full">
                  {t("auth.signInWith", { provider: provider.label })}
                </Button>
              </form>
            ))}
          </div>
        </section>

        <ButtonLink href="/" variant="secondary">
          {t("setup.back")}
        </ButtonLink>
      </div>
    </Screen>
  );
}
