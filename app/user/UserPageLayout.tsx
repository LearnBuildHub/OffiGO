"use client";

import { useEffect, useState } from "react";

import type { ReactNode } from "react";

import { useRouter } from "next/navigation";

import {

  ArrowRight,

  ChevronDown,

  Menu,

  UserRound,

  CarFront,

  Users,

  X,

  Check,

} from "lucide-react";

import { supabase } from "@/lib/supabase";

import AuthModal from "@/components/auth/AuthModal";

type Props = {

  children: ReactNode;

};

export default function UserPageLayout({ children }: Props) {

  const router = useRouter();

  const [menu, setMenu] = useState(false);

  const [profileMenu, setProfileMenu] = useState(false);

  const [auth, setAuth] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [authDisplayName, setAuthDisplayName] = useState("My Account");

  const [toast, setToast] = useState("");

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  const [isInstalled, setIsInstalled] = useState(false);

  const notify = (message: string) => {

    setToast(message);

    window.setTimeout(() => setToast(""), 2800);

  };

  useEffect(() => {

    const checkInstalled = () => {

      const isIOSStandalone =

        (navigator as Navigator & { standalone?: boolean }).standalone === true;

      const isDisplayStandalone =

        window.matchMedia("(display-mode: standalone)").matches;

      const isFullscreen =

        window.matchMedia("(display-mode: fullscreen)").matches;

      setIsInstalled(

        isIOSStandalone || isDisplayStandalone || isFullscreen

      );

    };

    checkInstalled();

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");

    standaloneQuery.addEventListener("change", checkInstalled);

    const handleBeforeInstall = (event: Event) => {

      event.preventDefault();

      setDeferredPrompt(event);

    };

    const handleInstalled = () => {

      setIsInstalled(true);

      setDeferredPrompt(null);

    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    window.addEventListener("appinstalled", handleInstalled);

    return () => {

      standaloneQuery.removeEventListener("change", checkInstalled);

      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);

      window.removeEventListener("appinstalled", handleInstalled);

    };

  }, []);

  useEffect(() => {

    supabase.auth.getSession().then(({ data: { session } }) => {

      setIsLoggedIn(!!session);

      setAuthDisplayName(

        session?.user?.user_metadata?.full_name ||

          session?.user?.email ||

          "My Account"

      );

    });

    const {

      data: { subscription },

    } = supabase.auth.onAuthStateChange((_event, session) => {

      setIsLoggedIn(!!session);

      setAuthDisplayName(

        session?.user?.user_metadata?.full_name ||

          session?.user?.email ||

          "My Account"

      );

    });

    return () => subscription.unsubscribe();

  }, []);

  const handleInstallApp = async () => {

    if (deferredPrompt) {

      await deferredPrompt.prompt();

      await deferredPrompt.userChoice;

      setDeferredPrompt(null);

    } else {

      const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

      notify(

        isIOS

          ? "Tap Share and select Add to Home Screen."

          : "Use your browser menu to install OffiGO."

      );

    }

  };

  const startSignup = async (data: {

    fullName: string;

    company: string;

    email: string;

    phone: string;

    password: string;

  }): Promise<boolean> => {

    const formattedPhone = `+91${data.phone}`;

    const { data: authData, error } = await supabase.auth.signUp({

      email: data.email,

      password: data.password,

      options: {

        data: {

          full_name: data.fullName,

          company_name: data.company,

          phone: formattedPhone,

          work_email: data.email,

        },

      },

    });

    if (error) {

      notify(error.message);

      return false;

    }

    if (!authData.user || !authData.session) {

      notify("Please check your email confirmation settings in Supabase.");

      return false;

    }

    const { error: profileError } = await supabase.from("profiles").insert({

      id: authData.user.id,

      full_name: data.fullName,

      company_name: data.company,

      work_email: data.email,

      phone: formattedPhone,

    });

    if (profileError) {

      notify(`Profile setup failed: ${profileError.message}`);

      return false;

    }

    setAuthDisplayName(data.fullName);

    setIsLoggedIn(true);

    notify(`Welcome to OffiGO, ${data.fullName}!`);

    return true;

  };

  const handleSignIn = async (

    email: string,

    password: string

  ): Promise<boolean> => {

    const { data, error } = await supabase.auth.signInWithPassword({

      email,

      password,

    });

    if (error) {

      notify(

        error.message.toLowerCase().includes("invalid login credentials")

          ? "Incorrect email or password. Please try again."

          : error.message

      );

      return false;

    }

    setAuthDisplayName(

      data.user.user_metadata?.full_name ||

        data.user.email ||

        "My Account"

    );

    setIsLoggedIn(true);

    setAuth(false);

    notify("Welcome back! Login successful.");

    return true;

  };

  const goTo = (path: string) => {

    setMenu(false);

    setProfileMenu(false);

    router.push(path);

  };

  return (
<>

      {/* Exact OffiGO homepage header */}
<header className="topbar">
<div className="nav-wrap">
<a className="brand" href="/">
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
<nav className={menu ? "nav-links open" : "nav-links"}>
<button onClick={() => goTo("/#how")}>How it works</button>
<button onClick={() => goTo("/#rides")}>Explore rides</button>
<button onClick={() => goTo("/#why")}>Why OffiGO</button>
<button

              onClick={() => {

                window.location.href = "tel:+919140034860";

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
<span>{authDisplayName}</span>
<ChevronDown size={15} />
</button>

                {profileMenu && (
<div className="profile-dropdown">
<button onClick={() => goTo("/user/my-profile")}>
<UserRound size={17} /> My Profile
</button>
<button onClick={() => goTo("/user/my-rides")}>
<CarFront size={17} /> My Rides
</button>
<button onClick={() => goTo("/user/ride-requests")}>
<Users size={17} /> Ride Requests
</button>
<button onClick={() => goTo("/user/my-requests")}>
<Users size={17} /> My Requests
</button>
<button

                      onClick={async () => {

                        const { error } = await supabase.auth.signOut();

                        if (error) {

                          notify(error.message);

                          return;

                        }

                        setProfileMenu(false);

                        notify("Logged out successfully!");

                        router.push("/");

                      }}
>
<X size={17} /> Logout
</button>
</div>

                )}
</div>

            ) : isInstalled ? (
<button className="login-btn" onClick={() => setAuth(true)}>

                Login / Signup
</button>

            ) : (
<button className="nav-cta" onClick={handleInstallApp}>

                Install App <ArrowRight size={17} />
</button>

            )}
</div>
<button

            className="mobile-menu"

            onClick={() => setMenu(!menu)}

            aria-label="Toggle menu"
>

            {menu ? <X /> : <Menu />}
</button>
</div>
</header>

      {/* Individual page content */}
<main>{children}</main>

      {/* Exact OffiGO homepage footer */}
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
<button onClick={() => notify("Help centre coming soon.")}>

              Help centre
</button>
</div>
</div>
<div className="footer-bottom">
<span>© 2026 OffiGO. A commute network by LearnBuild Hub.</span>
<span>Built for better everyday journeys.</span>
</div>
</footer>

      {auth && (
<AuthModal

          onClose={() => setAuth(false)}

          onSignup={startSignup}

          onSignIn={handleSignIn}

        />

      )}

      {toast && (
<div className="toast">
<Check size={17} />

          {toast}
</div>

      )}
</>

  );

}
 
