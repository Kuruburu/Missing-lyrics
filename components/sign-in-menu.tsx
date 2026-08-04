"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";

/**
 * "Sign in" button that drops a little panel of providers underneath it.
 *
 * `onSelect` is a server action passed down from <UserMenu>, so the actual
 * signIn() call still happens on the server.
 */

interface SignInMenuProps {
  label: string;
  providers: { id: string; label: string }[];
  onSelect: (providerId: string) => Promise<void>;
}

export function SignInMenu({ label, providers, onSelect }: SignInMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const close = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <Button
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((open) => !open)}
      >
        {label}
      </Button>

      {isOpen ? (
        <div
          role="menu"
          className="surface-panel absolute top-full right-0 z-20 mt-3 flex w-44 flex-col gap-2 p-3"
        >
          {providers.map((provider) => (
            <form key={provider.id} action={() => onSelect(provider.id)}>
              <Button
                role="menuitem"
                type="submit"
                variant="secondary"
                size="sm"
                className="w-full"
              >
                {provider.label}
              </Button>
            </form>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default SignInMenu;
