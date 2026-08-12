"use client";

import { useEffect, useState } from "react";

function greetingFor(hour: number): string {
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

function todayLabel(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

export default function Greeting() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Mount-guard: only render time-dependent text after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <header className="mb-10 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">umour</h1>
      <p className="mt-2 text-sm capitalize text-zinc-500 light:text-zinc-400">
        {mounted ? greetingFor(new Date().getHours()) : " "}
      </p>
      <p className="mt-0.5 text-xs capitalize text-zinc-600 light:text-zinc-500">
        {mounted ? todayLabel() : " "}
      </p>
    </header>
  );
}
