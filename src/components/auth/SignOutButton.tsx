"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
 const router = useRouter();
 const pathname = usePathname();
 const [show, setShow] = useState(false);

  useEffect(() => {
  const supabase = createClient();
  supabase.auth
    .getUser()
    .then(({ data }) => {
      const isGuest = document.cookie
        .split("; ")
        .some((c) => c.startsWith("umour:guest=1"));
      setShow(!!data.user && !isGuest);
    })
    .catch(() => setShow(false));
  }, []);

 async function handleSignOut() {
 const supabase = createClient();
 await supabase.auth.signOut();
 router.push("/login");
 }

 if (!show || pathname === "/login") return null;

 return (
 <button
 type="button"
 onClick={handleSignOut}
 aria-label="Sair"
 title="Sair"
  className="fixed right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-zinc-100 "
 >
 <LogOut size={18} strokeWidth={2} />
 </button>
 );
}
