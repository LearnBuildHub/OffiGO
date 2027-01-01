"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {

  ArrowRight,

  Bell,

  ChevronDown,

  Menu,

  UserRound,

  CarFront,

  Users,

  X,

  Check,

  BellRing,

  CheckCheck,

} from "lucide-react";

import { supabase } from "@/lib/supabase";

import AuthModal from "@/components/auth/AuthModal";

type NotificationItem = {

  id: string;

  title: string;

  message: string;

  type: string;

  related_ride_id: string | null;

  related_request_id: string | null;

  created_at: string;

  is_read: boolean;

};

type HeaderProfile = {

  profile_picture_url: string | null;

};

export default function AppHeader() {

  const router = useRouter();

  const [menu, setMenu] = useState(false);

  const [profileMenu, setProfileMenu] = useState(false);

  const [notificationOpen, setNotificationOpen] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [auth, setAuth] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [authDisplayName, setAuthDisplayName] = useState("My Account");

  const [headerProfilePicture, setHeaderProfilePicture] = useState("");

  const [currentUserId, setCurrentUserId] = useState("");

  const [toast, setToast] = useState("");

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  const [isInstalled, setIsInstalled] = useState(false);

  const unreadCount = notifications.filter(

    (notification) => !notification.is_read

  ).length;

  const notify = (message: string) => {

    setToast(message);

    window.setTimeout(() => setToast(""), 2800);

  };

  // Check PWA installation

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

  // Authentication state

  useEffect(() => {

    supabase.auth.getSession().then(({ data: { session } }) => {

      const user = session?.user;

      setIsLoggedIn(!!user);

      setCurrentUserId(user?.id || "");

      setAuthDisplayName(

        user?.user_metadata?.full_name ||

          user?.email ||

          "My Account"

      );

    });

    const {

      data: { subscription },

    } = supabase.auth.onAuthStateChange((_event, session) => {

      const user = session?.user;

      setIsLoggedIn(!!user);

      setCurrentUserId(user?.id || "");

      setAuthDisplayName(

        user?.user_metadata?.full_name ||

          user?.email ||

          "My Account"

      );

      if (!session) {

        setNotifications([]);

        setNotificationOpen(false);

        setHeaderProfilePicture("");

      }

    });

    return () => subscription.unsubscribe();

  }, []);

  // Load profile picture and listen for profile picture updates

  useEffect(() => {

    if (!currentUserId) {

      setHeaderProfilePicture("");

      return;

    }

    let isActive = true;

    const loadProfilePicture = async () => {

      const { data, error } = await supabase

        .from("profiles")

        .select("profile_picture_url")

        .eq("id", currentUserId)

        .maybeSingle();

      if (error) {

        console.error("Header profile picture error:", error);

        return;

      }

      if (isActive) {

        setHeaderProfilePicture(

          data?.profile_picture_url || ""

        );

      }

    };

    void loadProfilePicture();

    const profileChannel = supabase

      .channel(`offigo-header-profile-${currentUserId}`)

      .on(

        "postgres_changes",

        {

          event: "UPDATE",

          schema: "public",

          table: "profiles",

          filter: `id=eq.${currentUserId}`,

        },

        (payload) => {

          const updatedProfile =

            payload.new as HeaderProfile;

          if (isActive) {

            setHeaderProfilePicture(

              updatedProfile.profile_picture_url || ""

            );

          }

        }

      )

      .subscribe();

    return () => {

      isActive = false;

      void supabase.removeChannel(profileChannel);

    };

  }, [currentUserId]);

  // Load notifications and subscribe to Supabase Realtime

  useEffect(() => {

    let isActive = true;

    let notificationChannel: ReturnType<typeof supabase.channel> | null = null;

    const loadNotifications = async (userId: string) => {

      const { data, error } = await supabase

        .from("notifications")

        .select(

          "id, title, message, type, related_ride_id, related_request_id, created_at, is_read"

        )

        .eq("user_id", userId)

        .order("created_at", { ascending: false })

        .limit(50);

      if (error) {

        console.error("Load notifications error:", error);

        return;

      }

      if (isActive) {

        setNotifications((data || []) as NotificationItem[]);

      }

    };

    const setupNotifications = async () => {

      if (!isLoggedIn) {

        setNotifications([]);

        return;

      }

      const {

        data: { user },

        error,

      } = await supabase.auth.getUser();

      if (error || !user || !isActive) return;

      notificationChannel = supabase

        .channel(`offigo-notifications-${user.id}`)

        .on(

          "postgres_changes",

          {

            event: "*",

            schema: "public",

            table: "notifications",

            filter: `user_id=eq.${user.id}`,

          },

          () => {

            void loadNotifications(user.id);

          }

        )

        .subscribe((status) => {

          if (status === "SUBSCRIBED" && isActive) {

            void loadNotifications(user.id);

          }

          if (status === "CHANNEL_ERROR") {

            console.error("OffiGO notification realtime channel error.");

          }

          if (status === "TIMED_OUT") {

            console.error("OffiGO notification realtime subscription timed out.");

          }

        });

      await loadNotifications(user.id);

    };

    void setupNotifications();

    return () => {

      isActive = false;

      if (notificationChannel) {

        void supabase.removeChannel(notificationChannel);

      }

    };

  }, [isLoggedIn]);

  // Install app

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

  // Signup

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

  // Sign in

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

  // Navigate to page

  const goTo = (path: string) => {

    setMenu(false);

    setProfileMenu(false);

    setNotificationOpen(false);

    router.push(path);

  };

  // Mark all notifications as read

  const markNotificationsRead = async () => {

    const {

      data: { user },

    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase

      .from("notifications")

      .update({ is_read: true })

      .eq("user_id", user.id)

      .eq("is_read", false);

    if (error) {

      notify("Unable to update notifications.");

      return;

    }

    setNotifications((previous) =>

      previous.map((notification) => ({

        ...notification,

        is_read: true,

      }))

    );

  };

  // Open or close notification panel

  const handleNotificationClick = () => {

    const willOpen = !notificationOpen;

    setNotificationOpen(willOpen);

    setProfileMenu(false);

    if (willOpen) {

      void markNotificationsRead();

    }

  };

  // Resolve notification destination

  const getNotificationPath = (

    notification: NotificationItem

  ): string | null => {

    const requestId = notification.related_request_id;

    const rideId = notification.related_ride_id;

    if (notification.type === "ride_request") {

      if (requestId) {

        return `/user/ride-requests?requestId=${encodeURIComponent(requestId)}`;

      }

      if (rideId) {

        return `/user/my-rides?rideId=${encodeURIComponent(rideId)}`;

      }

      return "/user/ride-requests";

    }

    if (notification.type === "ride_status") {

      if (requestId) {

        return `/user/my-requests?requestId=${encodeURIComponent(requestId)}`;

      }

      return "/user/my-requests";

    }

    if (requestId) {

      return `/user/my-requests?requestId=${encodeURIComponent(requestId)}`;

    }

    if (rideId) {

      return `/user/my-rides?rideId=${encodeURIComponent(rideId)}`;

    }

    return null;

  };

  // Click an individual notification

  const handleNotificationItemClick = async (

    notification: NotificationItem

  ) => {

    const destination = getNotificationPath(notification);

    if (!destination) {

      notify("This notification does not have a linked page yet.");

      return;

    }

    setNotificationOpen(false);

    setNotifications((previous) =>

      previous.map((item) =>
item.id === notification.id

          ? { ...item, is_read: true }

          : item

      )

    );

    if (!notification.is_read) {

      const { error } = await supabase

        .from("notifications")

        .update({ is_read: true })

        .eq("id", notification.id);

      if (error) {

        console.error("Mark notification as read error:", error);

      }

    }

    router.push(destination);

  };

  return (
<>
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
<>
<div className="offigo-header-actions">
<div className="offigo-notification-wrap">
<button

                      className="offigo-notification-btn"

                      onClick={handleNotificationClick}

                      aria-label="Notifications"
>
<Bell size={20} />

                      {unreadCount > 0 && (
<span className="offigo-notification-count">

                          {unreadCount > 99 ? "99+" : unreadCount}
</span>

                      )}
</button>

                    {notificationOpen && (
<div className="offigo-notification-panel">
<div className="offigo-notification-heading">
<div>
<b>Notifications</b>
<span>{unreadCount} unread</span>
</div>
<button

                            onClick={markNotificationsRead}

                            title="Mark all as read"
>
<CheckCheck size={17} />
</button>
</div>

                        {notifications.length === 0 ? (
<div className="offigo-notification-empty">
<BellRing size={28} />
<b>No notifications yet</b>
<span>

                              Your ride updates will appear here.
</span>
</div>

                        ) : (
<div className="offigo-notification-list">

                            {notifications.map((notification) => (
<button

                                key={notification.id}

                                type="button"

                                onClick={() =>

                                  handleNotificationItemClick(notification)

                                }

                                className={`offigo-notification-item ${

                                  !notification.is_read ? "unread" : ""

                                }`}
>
<span className="offigo-notification-dot" />
<span className="offigo-notification-content">
<b>{notification.title}</b>
<span className="offigo-notification-message">

                                    {notification.message}
</span>
<small>

                                    {new Date(

                                      notification.created_at

                                    ).toLocaleString()}
</small>
</span>
</button>

                            ))}
</div>

                        )}
</div>

                    )}
</div>
<div className="offigo-profile-wrap">
<button

                      className="login-btn"

                      onClick={() => {

                        setProfileMenu((previous) => !previous);

                        setNotificationOpen(false);

                      }}
>

                      {headerProfilePicture ? (
<img

                          src={headerProfilePicture}

                          alt="Profile"

                          className="offigo-header-avatar"

                        />

                      ) : (
<UserRound size={18} />

                      )}
<span>{authDisplayName}</span>
<ChevronDown size={15} />
</button>

                    {profileMenu && (
<div className="profile-dropdown">
<button onClick={() => goTo("/user/my-profile")}>
<UserRound size={17} />

                          My Profile
</button>
<button onClick={() => goTo("/user/my-rides")}>
<CarFront size={17} />

                          My Rides
</button>
<button onClick={() => goTo("/user/ride-requests")}>
<Users size={17} />

                          Ride Requests
</button>
<button onClick={() => goTo("/user/my-requests")}>
<Users size={17} />

                          My Requests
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
<X size={17} />

                          Logout
</button>
</div>

                    )}
</div>
</div>
</>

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
<style jsx>{`

        .nav-wrap {

          display: flex;

          align-items: center;

          gap: 14px;

        }

        .nav-actions {

          margin-left: auto;

          min-width: 0;

        }

        .offigo-header-actions {

          display: flex;

          align-items: center;

          justify-content: center;

          gap: 12px;

        }

        .offigo-profile-wrap,

        .offigo-notification-wrap {

          position: relative;

          flex-shrink: 0;

        }

        .login-btn {

          display: flex !important;

          flex-direction: row !important;

          align-items: center !important;

          justify-content: center !important;

          gap: 8px !important;

          white-space: nowrap;

        }

        .login-btn span {

          display: inline-block !important;

          max-width: 150px;

          overflow: hidden;

          text-overflow: ellipsis;

          white-space: nowrap;

        }

        .offigo-header-avatar {

          width: 30px;

          height: 30px;

          min-width: 30px;

          border-radius: 50%;

          object-fit: cover;

          border: 2px solid rgba(255, 255, 255, 0.85);

          background: #e0f2fe;

          display: block;

        }

        .offigo-notification-btn {

          width: 42px;

          height: 42px;

          display: flex;

          align-items: center;

          justify-content: center;

          position: relative;

          border: 1px solid rgba(255, 255, 255, 0.14);

          border-radius: 12px;

          background: transparent;

          color: inherit;

          cursor: pointer;

          flex-shrink: 0;

        }

        .offigo-notification-count {

          position: absolute;

          top: -5px;

          right: -5px;

          min-width: 19px;

          height: 19px;

          padding: 0 5px;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 20px;

          background: #ef4444;

          color: white;

          font-size: 10px;

          font-weight: 700;

        }

        .profile-dropdown,

        .offigo-notification-panel {

          position: absolute;

          top: calc(100% + 12px);

          right: 0;

          z-index: 99999;

          background: #fff;

          color: #0f172a;

          border: 1px solid #e2e8f0;

          border-radius: 14px;

          box-shadow: 0 14px 40px rgba(0, 0, 0, 0.16);

        }

        .profile-dropdown {

          width: 210px;

          padding: 7px;

        }

        .profile-dropdown button {

          width: 100%;

          display: flex;

          align-items: center;

          gap: 10px;

          padding: 11px 12px;

          border: 0;

          border-radius: 8px;

          background: transparent;

          color: #334155;

          text-align: left;

          cursor: pointer;

          font-size: 13px;

        }

        .profile-dropdown button:hover {

          background: #f1f5f9;

        }

        .offigo-notification-panel {

          width: 340px;

          max-width: calc(100vw - 24px);

          overflow: hidden;

        }

        .offigo-notification-heading {

          display: flex;

          align-items: center;

          justify-content: space-between;

          padding: 15px;

          border-bottom: 1px solid #e2e8f0;

        }

        .offigo-notification-heading div {

          display: flex;

          flex-direction: column;

          gap: 3px;

        }

        .offigo-notification-heading b {

          font-size: 15px;

        }

        .offigo-notification-heading span {

          font-size: 11px;

          color: #64748b;

        }

        .offigo-notification-heading button {

          border: 0;

          background: transparent;

          color: #2563eb;

          cursor: pointer;

        }

        .offigo-notification-empty {

          min-height: 170px;

          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          gap: 9px;

          color: #64748b;

          text-align: center;

          padding: 20px;

        }

        .offigo-notification-empty b {

          color: #0f172a;

          font-size: 14px;

        }

        .offigo-notification-empty span {

          font-size: 12px;

        }

        .offigo-notification-list {

          max-height: 350px;

          overflow-y: auto;

        }

        .offigo-notification-item {

          width: 100%;

          display: flex;

          gap: 10px;

          padding: 13px;

          border: 0;

          border-bottom: 1px solid #f1f5f9;

          background: white;

          color: inherit;

          text-align: left;

          cursor: pointer;

          transition: background 0.15s ease;

        }

        .offigo-notification-item:hover {

          background: #f8fafc;

        }

        .offigo-notification-item.unread {

          background: #eff6ff;

        }

        .offigo-notification-dot {

          width: 7px;

          height: 7px;

          margin-top: 6px;

          flex-shrink: 0;

          border-radius: 50%;

          background: #2563eb;

        }

        .offigo-notification-content {

          min-width: 0;

          display: flex;

          flex: 1;

          flex-direction: column;

        }

        .offigo-notification-item b {

          font-size: 13px;

        }

        .offigo-notification-message {

          margin: 4px 0;

          font-size: 12px;

          color: #475569;

        }

        .offigo-notification-item small {

          font-size: 10px;

          color: #94a3b8;

        }

        @media (max-width: 700px) {

          .nav-wrap {

            gap: 10px;

          }

          .nav-actions {

            margin-left: auto;

          }

          .offigo-header-actions {

            gap: 10px;

          }

          .offigo-notification-wrap {

            margin-left: 4px;

          }

          .offigo-notification-btn {

            width: 38px;

            height: 38px;

          }

          .offigo-notification-panel {

            position: fixed;

            top: calc(env(safe-area-inset-top, 0px) + 72px);

            left: 12px;

            right: 12px;

            width: auto;

            max-width: none;

            max-height: calc(100dvh - 100px);

            overflow-y: auto;

            border-radius: 16px;

          }

          .profile-dropdown {

            right: 0;

            width: 200px;

          }

          .login-btn {

            gap: 5px !important;

          }

          .login-btn span {

            max-width: 75px;

          }

        }

      `}</style>
</>

  );

}
 
