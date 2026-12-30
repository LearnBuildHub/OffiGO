"use client";

import type { ReactNode } from "react";

import { useRouter } from "next/navigation";

import AppHeader from "@/components/layout/AppHeader";

type Props = {

  children: ReactNode;

};

export default function UserPageLayout({ children }: Props) {

  const router = useRouter();

  return (
<>

      {/* Shared OffiGO Header */}
<AppHeader />

      {/* Individual page content */}
<main>{children}</main>

      {/* OffiGO Footer */}
<footer>
<div className="footer-main">
<a className="brand footer-brand" href="/">
<img

              src="/offigo-logo.png"

              alt="OffiGO"

              style={{

                height: "52px",

                width: "auto",

                objectFit: "contain",

              }}

            />
</a>
<p>

            A smarter daily commute, built around your work community.
</p>
<div className="footer-links">
<button onClick={() => router.push("/#how")}>

              How it works
</button>
<button onClick={() => router.push("/#rides")}>

              Explore rides
</button>
<button onClick={() => router.push("/#why")}>

              Why OffiGO
</button>
</div>
</div>
<div className="footer-bottom">
<span>

            © 2026 OffiGO. A commute network by LearnBuild Hub.
</span>
<span>

            Built for better everyday journeys.
</span>
</div>
</footer>
</>

  );

}
 
