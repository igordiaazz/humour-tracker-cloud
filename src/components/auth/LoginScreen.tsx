"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { WordRotate } from "@/components/magicui/word-rotate";

const GOOGLE_SVG = (
 <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
 <path
 fill="#4285F4"
 d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
 />
 <path
 fill="#34A853"
 d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
 />
 <path
 fill="#FBBC05"
 d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
 />
 <path
 fill="#EA4335"
 d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
 />
 </svg>
);

export default function LoginScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleGoogle() {
  setLoading(true);
  setErrorMsg("");
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
  provider: "google",
  options: {
    redirectTo: `${window.location.origin}/auth/callback`,
  },
  });
  if (error) {
  setErrorMsg(error.message);
  setLoading(false);
  return;
  }
  if (data.url) window.location.href = data.url;
  }

  function handleGuest() {
  document.cookie = "umour:guest=1; path=/; max-age=31536000; samesite=lax";
  router.push("/");
  }

 return (
 <div className="flex flex-1 flex-col bg-black text-white ">
 <div className="flex justify-center p-6 md:hidden">
 <span className="text-2xl font-semibold tracking-tight">Umour</span>
 </div>

 <div className="flex flex-1 bg-black text-white ">
 <aside className="hidden w-1/2 flex-col bg-black p-12 md:flex">
 <div className="text-2xl font-semibold tracking-tight">Umour</div>
 <div className="flex flex-1 items-center">
 <div>
 <h2 className="text-5xl font-semibold leading-tight">
 Seu humor{" "}
 <WordRotate
 className="text-white "
 words={[
 "importa",
 "é importante",
 "com mais amor",
 "acompanhado",
 "descomplicado",
 ]}
 />
 .
 </h2>
 <p className="mt-4 max-w-sm text-white/60 ">
 Registre como você está se sentindo ao longo do dia e visualize
 sua média em um calendário simples e acolhedor.
 </p>
 </div>
 </div>
 </aside>

 <main className="flex flex-1 w-full flex-col items-center justify-center bg-black px-6 py-16 md:w-1/2">
 <div className="w-full max-w-sm">
 <div className="mb-8 text-center md:text-left">
 <h1 className="text-2xl font-semibold tracking-tight">Bem-vindo</h1>
 <p className="mt-1 text-sm text-white/60 ">
 Crie ou acesse sua conta para ter acesso ao seu humor na nuvem.
 </p>
 </div>

 {errorMsg && (
 <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
 {errorMsg}
 </p>
 )}

  <button
  type="button"
  onClick={handleGoogle}
  disabled={loading}
  className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 "
  >
  {GOOGLE_SVG}
  {loading ? (
    <Loader2 size={16} className="animate-spin" />
  ) : (
    "Entrar com Google"
  )}
  </button>

  <button
  type="button"
  onClick={handleGuest}
  className="mt-3 w-full rounded-xl px-4 py-3 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-200"
  >
  Entrar sem login
  </button>
  </div>
  </main>
 </div>
 </div>
 );
}
