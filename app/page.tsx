import { SignIn, SignOut } from "@/components/auth-components";
import { LanguageSwitcher } from "@/components/language-switcher";
import { getT } from "@/app/i18n/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export default async function Home() {
  const { t } = await getT();
  const session = await auth();
  let user = null;
  if (session) {
    user = await prisma.user.findUnique({
      where: {
        id: session.user?.id,
      },
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-transparent">
      <div className="rounded-lg p-6 max-w-xl w-full">
        <h1 className="text-title mb-4 text-center">{t("app.title")}</h1>
        {!session ? (
          <div className="text-center">
            <SignIn provider="github" />
            <SignIn provider="" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-description">{t("auth.signedInAs")}</p>
              <p className="text-default">{session.user?.email}</p>
            </div>
            <div className="text-center">
              <p className="text-label">{t("home.prismaData")}</p>
            </div>
            <div className="bg-neutral-900 rounded p-3">
              <pre className="text-xs text-gray-300">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>
            <div className="text-center">
              <SignOut />
            </div>
          </div>
        )}
        <div className="mt-6 flex justify-center">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
