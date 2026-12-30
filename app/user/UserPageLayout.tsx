"use client";

import { useEffect, useState, type ReactNode } from "react";

import Link from "next/link";

import {

  ArrowRight,

  CarFront,

  ChevronDown,

  Menu,

  UserRound,

  Users,

  X,

} from "lucide-react";

import { supabase } from "@/lib/supabase";

export default function UserPageLayout({

  children,

}: {

  children: ReactNode;

}) {

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [displayName, setDisplayName] = useState("My Account");

  const [profileMenu, setProfileMenu] = useState(false);

  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {

    const updateUser = (session: any) => {

      setIsLoggedIn(!!session);

      setDisplayName(

        session?.user?.user_metadata?.full_name ||

          session?.user?.email ||

          "My Account"

      );

    };

    supabase.auth.getSession().then(({ data }) => {

      updateUser(data.session);

    });

    const {

      data: { subscription },

    } = supabase.auth.onAuthStateChange((_event, session) => {

      updateUser(session);

    });

    return () => subscription.unsubscribe();

  }, []);

  const logout = async () => {

    const { error } = await supabase.auth.signOut();

    if (error) {

      alert(error.message);

      return;

    }

    setProfileMenu(false);

    window.location.href = "/";

  };

  return (
<main>
<header className="topbar">
<div className="nav-wrap">
<Link className="brand" href="/">
<img

              src="/offigo-logo.png"

              alt="OffiGO"

              style={{

                height: "52px",

                width: "auto",

                objectFit: "contain",

              }}

            />
</Link>
<nav className={mobileMenu ? "nav-links open" : "nav-links"}>
<Link href="/#how" onClick={() => setMobileMenu(false)}>

              How it works
</Link>
<Link href="/#rides" onClick={() => setMobileMenu(false)}>

              Explore rides
</Link>
<Link href="/#why" onClick={() => setMobileMenu(false)}>

              Why OffiGO
</Link>
<button

              onClick={() => {

                window.location.href = "tel:+919140034860";

                setMobileMenu(false);

              }}
>

              Connect with Offigo
</button>
</nav>
<div className="nav-actions">

            {isLoggedIn ? (
<div style={{ position: "relative" }}>
<button

                  className="login-btn"

                  onClick={() => setProfileMenu(!profileMenu)}
>
<UserRound size={18} />
<span>{displayName}</span>
<ChevronDown size={15} />
</button>

                {profileMenu && (
<div className="profile-dropdown">
<button

                      onClick={() => {

                        window.location.href = "/user/my-profile";

                      }}
>
<UserRound size={17} /> My Profile
</button>
<button

                      onClick={() => {

                        window.location.href = "/user/my-rides";

                      }}
>
<CarFront size={17} /> My Rides
</button>
<button

                      onClick={() => {

                        window.location.href = "/user/ride-requests";

                      }}
>
<Users size={17} /> Ride Requests
</button>
<button

                      onClick={() => {

                        window.location.href = "/user/my-requests";

                      }}
>
<Users size={17} /> My Requests
</button>
<button onClick={logout}>
<X size={17} /> Logout
</button>
</div>

                )}
</div>

            ) : (
<Link href="/" className="login-btn">

                Login / Signup
</Link>

            )}
</div>
<button

            className="mobile-menu"

            onClick={() => setMobileMenu(!mobileMenu)}

            aria-label="Toggle menu"
>

            {mobileMenu ? <X /> : <Menu />}
</button>
</div>
</header>

      {children}
<footer>
<div className="footer-main">
<Link className="brand footer-brand" href="/">
<img

              src="/offigo-logo.png"

              alt="OffiGO"

              style={{

                height: "52px",

                width: "auto",

                objectFit: "contain",

              }}

            />
</Link>
<p>

            A smarter daily commute, built around your work community.
</p>
<div className="footer-links">
<Link href="/#how">How it works</Link>
<Link href="/#rides">Explore rides</Link>
<a href="tel:+919140034860">Contact OffiGO</a>
</div>
</div>
<div className="footer-bottom">
<span>© 2026 OffiGO. A commute network by LearnBuild Hub.</span>
<span>Built for better everyday journeys.</span>
</div>
</footer>
</main>

  );

}
 
