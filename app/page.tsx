"use client";

import { useEffect, useMemo, useState } from "react";

import { supabase } from "@/lib/supabase";

import AuthModal from "@/components/auth/AuthModal";

import AppHeader from "@/components/layout/AppHeader";

import {

  ArrowRight, ArrowUpRight, Bike, CalendarDays, CarFront, Check,

  Clock3, Compass, MapPin, ShieldCheck, Users, Wallet,

  X, Zap, Navigation, Search, Plus, Minus, Star, Route,

  MoveRight, Leaf

} from "lucide-react";

type Ride = {

  id: string | number;

  name: string;

  role: string;

  from: string;

  to: string;

  time: string;

  date: string;

  type: "Car" | "Bike";

  seats: number;

  bookedSeats: number;

  price: number;

  company: string;

  rating: string;

  initials: string;

  color: string;

};

const money = (n: number) => `₹${n}`;

export default function Home() {

  const [tab, setTab] = useState<"find" | "offer">("find");

  const [mode, setMode] = useState<"Car" | "Bike">("Car");

  const [from, setFrom] = useState("Wakad");

  const [to, setTo] = useState("Hinjewadi");

  const [when, setWhen] = useState("Today");

  const [kind, setKind] = useState("One way");

  const [search, setSearch] = useState(false);

  const [rides, setRides] = useState<Ride[]>([]);

  const [selected, setSelected] = useState<Ride | null>(null);

  const [selectedSeats, setSelectedSeats] = useState(1);

  const [toast, setToast] = useState("");

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  const [isInstalled, setIsInstalled] = useState(false);

  const [isAppLoading, setIsAppLoading] = useState(true);

  const [showAll, setShowAll] = useState(false);

  const [offerFrom, setOfferFrom] = useState("Wakad");

  const [offerTo, setOfferTo] = useState("Hinjewadi Phase 3");

  const [offerTime, setOfferTime] = useState("08:45");

  const [offerDate, setOfferDate] = useState(

    new Date(Date.now() - new Date().getTimezoneOffset() * 60000)

      .toISOString()

      .slice(0, 10)

  );

  const [seats, setSeats] = useState(2);

  const [price, setPrice] = useState("45");

  const [auth, setAuth] = useState(false);

  const [authDisplayName, setAuthDisplayName] = useState("My Account");

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [pendingRideRequest, setPendingRideRequest] = useState<Ride | null>(null);

  const [showRideConfirmation, setShowRideConfirmation] = useState(false);

  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const [pendingRidePublish, setPendingRidePublish] = useState(false);

  const [showRidePublishConfirmation, setShowRidePublishConfirmation] = useState(false);

  const [isPublishingRide, setIsPublishingRide] = useState(false);

  const notify = (msg: string) => {

    setToast(msg);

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

      setIsInstalled(isIOSStandalone || isDisplayStandalone || isFullscreen);

    };

    checkInstalled();

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");

    standaloneQuery.addEventListener("change", checkInstalled);

    const handleBeforeInstall = (e: Event) => {

      e.preventDefault();

      setDeferredPrompt(e);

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

  useEffect(() => {

    if (!auth && isLoggedIn && pendingRideRequest) {

      setShowRideConfirmation(true);

    }

  }, [auth, isLoggedIn, pendingRideRequest]);

  useEffect(() => {

    if (!auth && isLoggedIn && pendingRidePublish) {

      setShowRidePublishConfirmation(true);

      setPendingRidePublish(false);

    }

  }, [auth, isLoggedIn, pendingRidePublish]);

  const handleInstallApp = async () => {

    if (deferredPrompt) {

      await (deferredPrompt as any).prompt();

      await (deferredPrompt as any).userChoice;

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

      console.error("Signup error:", error);

      if (error.message.toLowerCase().includes("already registered")) {

        notify("This email is already registered. Please sign in.");

      } else {

        notify(error.message);

      }

      return false;

    }

    if (!authData.user || !authData.session) {

      notify(

        "Account creation needs an active session. Please check that email confirmation is disabled in Supabase."

      );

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

      console.error("Profile creation error:", profileError);

      notify(`Account created, but profile setup failed: ${profileError.message}`);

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

      console.error("Sign in error:", error);

      notify(

        error.message.toLowerCase().includes("invalid login credentials")

          ? "Incorrect email or password. Please try again."

          : error.message

      );

      return false;

    }

    setAuthDisplayName(

      data.user.user_metadata?.full_name || data.user.email || "My Account"

    );

    setIsLoggedIn(true);

    setAuth(false);

    notify("Welcome back! Login successful.");

    return true;

  };

  const filtered = useMemo(

    () =>

      rides.filter(

        (r) =>

          r.seats > 0 &&

          (!search ||

            (r.from.toLowerCase().includes(from.toLowerCase()) &&

              r.to.toLowerCase().includes(to.toLowerCase()))) &&

          r.type === mode

      ),

    [rides, search, from, to, mode]

  );

  // Load rides and calculate already approved/booked seats.

  const loadRides = async () => {

    const { data, error } = await supabase

      .from("available_rides")

      .select("*")

      .order("ride_date", { ascending: true })

      .order("departure_time", { ascending: true });

    if (error) {

      console.error("Load rides error:", error);

      notify("Could not load rides. Please refresh.");

      setIsAppLoading(false);

      return;

    }

    const rideIds = (data || []).map((r) => r.id);

    let bookedSeatMap: Record<string, number> = {};

    if (rideIds.length > 0) {

      const { data: approvedRequests, error: requestsError } = await supabase

        .from("ride_requests")

        .select("ride_id, seats_requested")

        .in("ride_id", rideIds)

        .eq("status", "approved");

      if (requestsError) {

        console.error("Booked seats fetch error:", requestsError);

      } else {

        (approvedRequests || []).forEach((request) => {

          const rideId = String(request.ride_id);

          bookedSeatMap[rideId] =

            (bookedSeatMap[rideId] || 0) +

            Number(request.seats_requested || 0);

        });

      }

    }

    const actualRides: Ride[] = (data || []).map((r) => ({

      id: r.id,

      name: r.driver_name,

      role: "Office commuter",

      from: r.from_location,

      to: r.to_location,

      time: r.departure_time,

      date: r.ride_date,

      type: r.vehicle_type === "Bike" ? "Bike" : "Car",

      seats: Number(r.available_seats || 0),

      bookedSeats: bookedSeatMap[String(r.id)] || 0,

      price: Number(r.price),

      company: r.company || "Office commuter",

      rating: "New",

      initials: (r.driver_name || "OF").slice(0, 2).toUpperCase(),

      color: "teal",

    }));

    const now = new Date();

    const upcomingRides = actualRides.filter((ride) => {

      const rideDateTime = new Date(`${ride.date}T${ride.time}`);

      return rideDateTime > now && ride.seats > 0;

    });

    setRides(upcomingRides);

    setIsAppLoading(false);

  };

  useEffect(() => {

    loadRides();

  }, []);

  const scrollTo = (id: string) => {

    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  };

  // Publish ride using registered profile details.

  const publishRide = async () => {

    if (isPublishingRide) return;

    setIsPublishingRide(true);

    try {

      const {

        data: { user },

        error: userError,

      } = await supabase.auth.getUser();

      if (userError || !user) {

        notify("Your session has expired. Please sign in again.");

        setShowRidePublishConfirmation(false);

        setAuth(true);

        return;

      }

      const { data: profile, error: profileError } = await supabase

        .from("profiles")

        .select("full_name, phone, company_name")

        .eq("id", user.id)

        .single();

      if (profileError || !profile) {

        console.error("Profile fetch error:", profileError);

        notify("Profile not found. Please update your profile and try again.");

        setShowRidePublishConfirmation(false);

        return;

      }

      const profileName = profile.full_name?.trim();

      const profilePhone = profile.phone?.trim();

      const profileCompany = profile.company_name?.trim();

      if (!profileName || !profilePhone || !profileCompany) {

        notify("Your profile details are incomplete. Please update your profile first.");

        setShowRidePublishConfirmation(false);

        return;

      }

      const ridePrice = Number(price);

      const rideSeats = mode === "Bike" ? 1 : seats;

      const { data: insertedRide, error } = await supabase

        .from("rides")

        .insert({

          user_id: user.id,

          driver_name: profileName,

          phone: profilePhone,

          company: profileCompany,

          from_location: offerFrom.trim(),

          to_location: offerTo.trim(),

          ride_date: offerDate,

          departure_time: offerTime,

          available_seats: rideSeats,

          vehicle_type: mode,

          price: ridePrice,

        })

        .select("id")

        .single();

      if (error) {

        console.error("Ride publish error:", error);

        notify(`Ride could not be published: ${error.message}`);

        return;

      }

      const newRide: Ride = {

        id: insertedRide.id,

        name: profileName,

        role: "Office commuter",

        from: offerFrom.trim(),

        to: offerTo.trim(),

        time: offerTime,

        date: offerDate,

        type: mode,

        seats: rideSeats,

        bookedSeats: 0,

        price: ridePrice,

        company: profileCompany,

        rating: "New",

        initials: profileName.slice(0, 2).toUpperCase(),

        color: "teal",

      };

      setRides((prev) => [newRide, ...prev]);

      setShowRidePublishConfirmation(false);

      setTab("find");

      setSearch(false);

      notify("Your ride has been published successfully!");

      scrollTo("rides");

    } catch (error) {

      console.error("Unexpected ride publish error:", error);

      notify("Something went wrong. Please try again.");

    } finally {

      setIsPublishingRide(false);

    }

  };

  const offerRide = () => {

    if (!offerFrom.trim() || !offerTo.trim()) {

      notify("Please add pickup and destination.");

      return;

    }

    if (offerFrom.trim().toLowerCase() === offerTo.trim().toLowerCase()) {

      notify("Pickup and destination cannot be the same.");

      return;

    }

    if (!offerDate) {

      notify("Please select a ride date.");

      return;

    }

    const ridePrice = Number(price);

    if (!Number.isFinite(ridePrice) || ridePrice < 0) {

      notify("Please enter a valid contribution amount.");

      return;

    }

    if (!isLoggedIn) {

      setPendingRidePublish(true);

      setAuth(true);

      return;

    }

    setShowRidePublishConfirmation(true);

  };

  // Open selected ride and initialise passenger seat selection.

  const openRideDetails = (ride: Ride) => {

    if (ride.seats <= 0) {

      notify("Sorry, all seats are booked.");

      return;

    }

    setSelected(ride);

    setSelectedSeats(1);

  };

  // Passenger changes number of seats.

  const changeSelectedSeats = (value: number) => {

    if (!selected) return;

    const maxSeats = selected.type === "Bike"

      ? 1

      : selected.seats;

    setSelectedSeats(Math.max(1, Math.min(maxSeats, value)));

  };

  const requestToJoin = () => {

    if (!selected) return;

    if (selected.seats < selectedSeats) {

      notify("The selected number of seats is no longer available.");

      setSelected(null);

      loadRides();

      return;

    }

    setPendingRideRequest(selected);

    setSelected(null);

    if (isLoggedIn) {

      setShowRideConfirmation(true);

    } else {

      setAuth(true);

    }

  };

  // Save selected number of seats in ride_requests.

  const confirmRideRequest = async () => {

    if (!pendingRideRequest || isSubmittingRequest) return;

    setIsSubmittingRequest(true);

    try {

      const {

        data: { user },

        error: userError,

      } = await supabase.auth.getUser();

      if (userError || !user) {

        notify("Your session has expired. Please sign in again.");

        setShowRideConfirmation(false);

        setPendingRideRequest(null);

        setAuth(true);

        return;

      }

      const { data: profile } = await supabase

        .from("profiles")

        .select("full_name, phone")

        .eq("id", user.id)

        .maybeSingle();

      const passengerName =

        profile?.full_name ||

        user.user_metadata?.full_name ||

        user.user_metadata?.name ||

        user.email?.split("@")[0];

      const passengerPhone =

        profile?.phone ||

        user.user_metadata?.phone ||

        user.phone ||

        "";

      if (!passengerName) {

        notify("Passenger name not found. Please update your profile.");

        return;

      }

      // Check current available seats again before sending the request.

      const { data: currentRide, error: rideCheckError } = await supabase

        .from("rides")

        .select("available_seats")

        .eq("id", pendingRideRequest.id)

        .single();

      if (rideCheckError || !currentRide) {

        notify("This ride is no longer available. Please refresh.");

        setShowRideConfirmation(false);

        setPendingRideRequest(null);

        await loadRides();

        return;

      }

      if (Number(currentRide.available_seats) < selectedSeats) {

        notify("Not enough seats are available now. Please select again.");

        setShowRideConfirmation(false);

        setPendingRideRequest(null);

        await loadRides();

        return;

      }

      const { error } = await supabase.from("ride_requests").insert({

        ride_id: pendingRideRequest.id,

        passenger_user_id: user.id,

        passenger_name: passengerName,

        passenger_phone: passengerPhone,

        seats_requested: selectedSeats,

        status: "pending",

      });

      if (error) {

        console.error("Ride request error:", error);

        if (

          error.code === "23505" ||

          error.message.toLowerCase().includes("duplicate")

        ) {

          notify("You have already requested to join this ride.");

        } else {

          notify(`Could not send ride request: ${error.message}`);

        }

        return;

      }

      setShowRideConfirmation(false);

      setPendingRideRequest(null);

      setSelectedSeats(1);

      notify(

        `Your request for ${selectedSeats} seat${selectedSeats > 1 ? "s" : ""} has been sent!`

      );

      await loadRides();

    } catch (error) {

      console.error("Unexpected ride request error:", error);

      notify("Something went wrong. Please try again.");

    } finally {

      setIsSubmittingRequest(false);

    }

  };

  const cancelRideRequest = () => {

    if (isSubmittingRequest) return;

    setShowRideConfirmation(false);

    setPendingRideRequest(null);

    setSelectedSeats(1);

    notify("Ride request cancelled.");

  };

  const cancelRidePublish = () => {

    if (isPublishingRide) return;

    setShowRidePublishConfirmation(false);

    setPendingRidePublish(false);

    notify("Ride publishing cancelled.");

  };

  if (isAppLoading) {

    return (
<main>
<div className="splash-screen">
<div className="splash-content">
<img

              src="/offigo-splash.png"

              alt="OffiGO"

              className="splash-image"

            />
<div className="splash-dots">
<span></span>
<span></span>
<span></span>
</div>
</div>
</div>
</main>

    );

  }

  return (
<main>
<AppHeader />
<section className="hero">
<div className="hero-grid"></div>
<div className="hero-inner">
<div className="hero-copy">
<div className="eyebrow">
<span className="pulse"></span>

              THE SMARTER WAY TO GET TO WORK
</div>
<h1>

              Your office commute,
<br />
<em>better together.</em>
</h1>
<p className="hero-desc">

              Find colleagues going your way. Share the ride, split the cost,

              and make every workday journey count.
</p>
<div className="hero-actions">
<button

                className="primary-btn"

                onClick={() => {

                  setTab("find");

                  scrollTo("booking");

                }}
>

                Find a ride <ArrowRight size={18} />
</button>
<button

                className="outline-btn"

                onClick={() => {

                  setTab("offer");

                  scrollTo("booking");

                }}
>

                Share your ride <ArrowUpRight size={17} />
</button>
</div>
<div className="trust-line">
<div className="avatar-stack">
<b>AM</b>
<b>PN</b>
<b>RK</b>
<b>+</b>
</div>
<span>
<strong>Commute smarter.</strong> Connect with your work

                community.
</span>
</div>
</div>
<div className="hero-art">
<div className="orbit orbit-one"></div>
<div className="orbit orbit-two"></div>
<div className="city">
<i></i><i></i><i></i><i></i><i></i><i></i>
</div>
<div className="road">
<span></span><span></span><span></span>
</div>
<div className="hero-car">
<CarFront size={82} strokeWidth={1.35} />
</div>
<div className="hero-bike">
<Bike size={54} strokeWidth={1.4} />
</div>
<div className="float-card card-safe">
<ShieldCheck size={18} />
<span>
<b>Safer together</b>
<small>Work community rides</small>
</span>
</div>
<div className="float-card card-route">
<MapPin size={17} />
<span>
<b>Same way?</b>
<small>Find your commute match</small>
</span>
</div>
<div className="art-glow"></div>
</div>
</div>
<div className="hero-bottom">
<span><CarFront size={17} /> Carpool</span>
<i></i>
<span><Bike size={17} /> Bikepool</span>
<i></i>
<span><ShieldCheck size={17} /> Community-first</span>
</div>
</section>
<section className="booking-section" id="booking">
<div className="section-kicker">START YOUR COMMUTE</div>
<div className="booking-head">
<div>
<h2>Where are you headed?</h2>
<p>

              Find a ride or offer an empty seat to someone going your way.
</p>
</div>
<span className="demo-pill"><span></span> Interactive demo</span>
</div>
<div className="booking-card">
<div className="booking-tabs">
<button

              className={tab === "find" ? "active" : ""}

              onClick={() => {

                setTab("find");

                setSearch(false);

              }}
>
<Search size={17} /> Find a ride
</button>
<button

              className={tab === "offer" ? "active" : ""}

              onClick={() => setTab("offer")}
>
<Plus size={17} /> Offer a ride
</button>
</div>

          {tab === "find" ? (
<div className="booking-form">
<div className="field">
<label><MapPin size={14} /> PICKUP LOCATION</label>
<input

                  value={from}

                  onChange={(e) => setFrom(e.target.value)}

                  placeholder="Enter pickup area"

                />
</div>
<div className="swap-icon"><MoveRight size={18} /></div>
<div className="field">
<label><Navigation size={14} /> DROP LOCATION</label>
<input

                  value={to}

                  onChange={(e) => setTo(e.target.value)}

                  placeholder="Where to?"

                />
</div>
<div className="field">
<label><CalendarDays size={14} /> DATE</label>
<select value={when} onChange={(e) => setWhen(e.target.value)}>
<option>Today</option>
<option>Tomorrow</option>
<option>This week</option>
</select>
</div>
<div className="field">
<label><Route size={14} /> TRIP TYPE</label>
<select value={kind} onChange={(e) => setKind(e.target.value)}>
<option>One way</option>
<option>Round trip</option>
<option>Weekly commute</option>
</select>
</div>
<div className="field vehicle-field">
<label>VEHICLE</label>
<div className="vehicle-toggle">
<button

                    className={mode === "Car" ? "chosen" : ""}

                    onClick={() => setMode("Car")}
>
<CarFront size={17} /> Car
</button>
<button

                    className={mode === "Bike" ? "chosen" : ""}

                    onClick={() => setMode("Bike")}
>
<Bike size={17} /> Bike
</button>
</div>
</div>
<button

                className="search-btn"

                onClick={() => {

                  setSearch(true);

                  scrollTo("rides");

                }}
>

                Search rides <ArrowRight size={17} />
</button>
</div>

          ) : (
<div className="offer-form">
<div className="field vehicle-field">
<label>VEHICLE TYPE</label>
<div className="vehicle-toggle">
<button

                    type="button"

                    className={mode === "Car" ? "chosen" : ""}

                    onClick={() => setMode("Car")}
>
<CarFront size={17} /> Car
</button>
<button

                    type="button"

                    className={mode === "Bike" ? "chosen" : ""}

                    onClick={() => {

                      setMode("Bike");

                      setSeats(1);

                    }}
>
<Bike size={17} /> Bike
</button>
</div>
</div>
<div className="field">
<label><MapPin size={14} /> STARTING FROM</label>
<input

                  value={offerFrom}

                  onChange={(e) => setOfferFrom(e.target.value)}

                />
</div>
<div className="field">
<label><Navigation size={14} /> GOING TO</label>
<input

                  value={offerTo}

                  onChange={(e) => setOfferTo(e.target.value)}

                />
</div>
<div className="field">
<label><CalendarDays size={14} /> RIDE DATE</label>
<input

                  type="date"

                  value={offerDate}

                  onChange={(e) => setOfferDate(e.target.value)}

                />
</div>
<div className="field">
<label><Clock3 size={14} /> DEPARTURE</label>
<input

                  type="time"

                  value={offerTime}

                  onChange={(e) => setOfferTime(e.target.value)}

                />
</div>
<div className="field">
<label><Users size={14} /> AVAILABLE SEATS</label>
<div className="stepper">
<button

                    type="button"

                    disabled={mode === "Bike" || seats <= 1}

                    onClick={() => setSeats(Math.max(1, seats - 1))}
>
<Minus size={14} />
</button>
<b>{mode === "Bike" ? 1 : seats}</b>
<button

                    type="button"

                    disabled={mode === "Bike" || seats >= 6}

                    onClick={() => setSeats(Math.min(6, seats + 1))}
>
<Plus size={14} />
</button>
</div>
</div>
<div className="field">
<label><Wallet size={14} /> CONTRIBUTION / SEAT</label>
<input

                  value={price}

                  onChange={(e) => setPrice(e.target.value)}

                  inputMode="numeric"

                />
</div>
<button className="search-btn" onClick={offerRide}>

                Publish ride <ArrowRight size={17} />
</button>
</div>

          )}
<div className="booking-foot">
<ShieldCheck size={15} />

            OffiGO is designed around trusted workplace commuting.
</div>
</div>
</section>
<section className="rides-section" id="rides">
<div className="section-kicker">COMMUTES THAT CONNECT</div>
<div className="section-head">
<div>
<h2>{search ? "Matching rides" : "Popular rides near you"}</h2>
<p>

              {search

                ? `Showing ${mode.toLowerCase()} rides for ${from} → ${to}.`

                : "Find colleagues travelling your way."}
</p>
</div>
<button

            className="text-link"

            onClick={() => {

              setSearch(false);

              setShowAll(!showAll);

            }}
>

            {showAll ? "Show featured" : "View all rides"}
<ArrowRight size={16} />
</button>
</div>
<div className="ride-grid">

          {(showAll ? filtered : filtered.slice(0, 3)).map((r) => (
<article className="ride-card" key={r.id}>
<div className="ride-card-top">
<div className={`person-avatar ${r.color}`}>

                  {r.initials}
</div>
<div className="person-info">
<b>{r.name}</b>
<span>{r.role}</span>
</div>
<span className="rating">
<Star size={13} fill="currentColor" /> {r.rating}
</span>
</div>
<div className="ride-route">
<div className="route-line">
<span></span><i></i><span></span>
</div>
<div className="route-points">
<b>{r.from}</b>
<small>{r.time} · {r.date}</small>
<b>{r.to}</b>
<small>{r.company}</small>
</div>
</div>
<div className="ride-meta">
<span>

                  {r.type === "Car"

                    ? <CarFront size={15} />

                    : <Bike size={15} />}

                  {" "}{r.type} · {r.seats} available
</span>
<strong>

                  {money(r.price)}<small>/seat</small>
</strong>
</div>
<div

                style={{

                  display: "flex",

                  justifyContent: "space-between",

                  alignItems: "center",

                  margin: "10px 0 14px",

                  fontSize: "12px",

                  color: "var(--muted)",

                }}
>
<span>
<Check size={13} style={{ display: "inline", verticalAlign: "middle" }} />

                  {" "}{r.bookedSeats} booked
</span>
<span>
<Users size={13} style={{ display: "inline", verticalAlign: "middle" }} />

                  {" "}{r.seats} seats left
</span>
</div>
<button

                className="request-btn"

                onClick={() => openRideDetails(r)}
>

                View ride <ArrowUpRight size={16} />
</button>
</article>

          ))}
</div>

        {filtered.length === 0 && (
<div className="empty-state">
<Compass size={30} />
<b>No rides found</b>
<span>

              Try another vehicle type or adjust your pickup and destination.
</span>
<button

              onClick={() => {

                setSearch(false);

                setMode("Car");

              }}
>

              Reset search
</button>
</div>

        )}
</section>
<section className="how-section" id="how">
<div className="section-kicker">SIMPLE BY DESIGN</div>
<div className="center-head">
<h2>Your commute. Three easy steps.</h2>
<p>Less solo travel. More shared journeys.</p>
</div>
<div className="steps-grid">
<div className="step-card">
<div className="step-icon"><Search /></div>
<span>01 / FIND</span>
<h3>Find your route</h3>
<p>

              Enter where you live and where you work. Discover colleagues

              travelling your way.
</p>
</div>
<div className="step-card">
<div className="step-icon teal"><Users /></div>
<span>02 / CONNECT</span>
<h3>Connect & coordinate</h3>
<p>

              Check the ride details, timing and available seats before sending

              a request.
</p>
</div>
<div className="step-card">
<div className="step-icon orange"><Zap /></div>
<span>03 / COMMUTE</span>
<h3>Make the move</h3>
<p>

              Share the journey, split the commute cost and make your workday

              better.
</p>
</div>
</div>
</section>
<section className="why-section" id="why">
<div className="why-copy">
<div className="section-kicker">WHY OFFIGO</div>
<h2>Good journeys start<br />with <em>good company.</em></h2>
<p>

            Daily office travel shouldn't feel like a daily struggle. OffiGO

            brings people with similar routes and work schedules closer, one

            shared commute at a time.
</p>
<button className="primary-btn" onClick={() => scrollTo("booking")}>

            Get started <ArrowRight size={17} />
</button>
</div>
<div className="benefit-list">
<div>
<span><ShieldCheck /></span>
<section>
<b>Work-community focused</b>
<p>A commute network designed around people heading to work.</p>
</section>
</div>
<div>
<span><Wallet /></span>
<section>
<b>Share the commute cost</b>
<p>Make better use of seats already travelling your route.</p>
</section>
</div>
<div>
<span><Leaf /></span>
<section>
<b>A lighter daily footprint</b>
<p>Fewer single-occupancy journeys can mean less congestion.</p>
</section>
</div>
</div>
</section>
<section className="cta-band">
<div>
<div className="section-kicker">YOUR ROUTE. YOUR COMMUNITY.</div>
<h2>Make your everyday<br />commute count.</h2>
<p>Find your people. Share your way.</p>
</div>
<button className="cta-white" onClick={() => scrollTo("booking")}>

          Explore OffiGO <ArrowRight size={17} />
</button>
<div className="cta-decoration"><Route size={180} /></div>
</section>
<footer>
<div className="footer-main">
<a className="brand footer-brand" href="#">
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
<p>A smarter daily commute, built around your work community.</p>
<div className="footer-links">
<button onClick={() => scrollTo("how")}>How it works</button>
<button onClick={() => scrollTo("rides")}>Explore rides</button>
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

      {/* Selected ride details popup */}

      {selected && (
<div className="modal-backdrop" onClick={() => setSelected(null)}>
<div className="modal" onClick={(e) => e.stopPropagation()}>
<button className="modal-close" onClick={() => setSelected(null)}>
<X size={18} />
</button>
<div className="modal-kicker">RIDE DETAILS</div>
<div className="ride-card-top modal-person">
<div className={`person-avatar ${selected.color}`}>

                {selected.initials}
</div>
<div className="person-info">
<b>{selected.name}</b>
<span>{selected.role} · {selected.company}</span>
</div>
<span className="rating">
<Star size={13} fill="currentColor" /> {selected.rating}
</span>
</div>
<div className="modal-route">
<b>{selected.from}</b>
<MoveRight />
<b>{selected.to}</b>
</div>
<div className="modal-facts">
<span><Clock3 /> {selected.time}</span>
<span>

                {selected.type === "Car" ? <CarFront /> : <Bike />}

                {" "}{selected.type}
</span>
<span><Users /> {selected.seats} seats available</span>
<span><Wallet /> {money(selected.price)} / seat</span>
</div>
<div

              style={{

                padding: "12px",

                borderRadius: "10px",

                background: "rgba(37, 99, 235, 0.07)",

                margin: "14px 0",

                fontSize: "13px",

              }}
>
<b>{selected.bookedSeats} seats booked</b>
<span style={{ display: "block", marginTop: "4px", color: "var(--muted)" }}>

                {selected.seats} seats are currently available.
</span>
</div>
<div className="field" style={{ marginBottom: "14px" }}>
<label><Users size={14} /> SELECT NUMBER OF SEATS</label>
<div className="stepper">
<button

                  type="button"

                  disabled={selectedSeats <= 1}

                  onClick={() => changeSelectedSeats(selectedSeats - 1)}
>
<Minus size={14} />
</button>
<b>{selectedSeats}</b>
<button

                  type="button"

                  disabled={

                    selected.type === "Bike" ||

                    selectedSeats >= selected.seats

                  }

                  onClick={() => changeSelectedSeats(selectedSeats + 1)}
>
<Plus size={14} />
</button>
</div>
<small style={{ display: "block", marginTop: "7px", color: "var(--muted)" }}>

                Maximum {selected.type === "Bike" ? 1 : selected.seats} seat(s) available.
</small>
</div>
<div

              style={{

                display: "flex",

                justifyContent: "space-between",

                alignItems: "center",

                padding: "12px 0",

                borderTop: "1px solid var(--border)",

                marginBottom: "12px",

              }}
>
<span style={{ color: "var(--muted)", fontSize: "13px" }}>

                Total contribution
</span>
<strong style={{ fontSize: "20px" }}>

                {money(selected.price * selectedSeats)}
</strong>
</div>
<div className="modal-note">
<ShieldCheck size={18} />

              Sign in to request to join this ride.
</div>
<button className="search-btn full" onClick={requestToJoin}>

              Request {selectedSeats} seat{selectedSeats > 1 ? "s" : ""}
<ArrowRight size={17} />
</button>
</div>
</div>

      )}

      {/* Login / Signup popup */}

      {auth && (
<AuthModal

          onClose={() => {

            setAuth(false);

            if (!isLoggedIn) {

              setPendingRideRequest(null);

              setPendingRidePublish(false);

            }

          }}

          onSignup={startSignup}

          onSignIn={handleSignIn}

        />

      )}

      {/* Confirm selected ride after successful login/signup */}

      {showRideConfirmation && pendingRideRequest && (
<div

          className="modal-backdrop"

          onClick={() => {

            if (!isSubmittingRequest) cancelRideRequest();

          }}
>
<div className="modal" onClick={(e) => e.stopPropagation()}>
<button

              className="modal-close"

              disabled={isSubmittingRequest}

              onClick={cancelRideRequest}
>
<X size={18} />
</button>
<div className="modal-kicker">CONFIRM YOUR RIDE</div>
<h2 style={{ marginBottom: "10px" }}>

              Confirm your ride request?
</h2>
<p style={{ color: "var(--muted)", marginBottom: "20px" }}>

              Please review your selected ride and seats before sending the request.
</p>
<div className="ride-card-top modal-person">
<div className={`person-avatar ${pendingRideRequest.color}`}>

                {pendingRideRequest.initials}
</div>
<div className="person-info">
<b>{pendingRideRequest.name}</b>
<span>{pendingRideRequest.company}</span>
</div>
</div>
<div className="modal-route">
<b>{pendingRideRequest.from}</b>
<MoveRight />
<b>{pendingRideRequest.to}</b>
</div>
<div className="modal-facts">
<span><Clock3 /> {pendingRideRequest.time}</span>
<span>

                {pendingRideRequest.type === "Car"

                  ? <CarFront />

                  : <Bike />}

                {" "}{pendingRideRequest.type}
</span>
<span><Users /> {selectedSeats} seat(s) requested</span>
<span>
<Wallet />

                {money(pendingRideRequest.price * selectedSeats)} total
</span>
</div>
<div className="modal-note">
<ShieldCheck size={18} />

              Your request will be sent to the ride owner for approval. Seats

              will be deducted only after approval.
</div>
<button

              className="search-btn full"

              disabled={isSubmittingRequest}

              onClick={confirmRideRequest}
>

              {isSubmittingRequest ? "Sending request..." : "Yes, send request"}

              {!isSubmittingRequest && <ArrowRight size={17} />}
</button>
<button

              className="outline-btn full"

              style={{ marginTop: "10px" }}

              disabled={isSubmittingRequest}

              onClick={cancelRideRequest}
>

              No, cancel
</button>
</div>
</div>

      )}

      {/* Confirm new ride before publishing */}

      {showRidePublishConfirmation && (
<div

          className="modal-backdrop"

          onClick={() => {

            if (!isPublishingRide) cancelRidePublish();

          }}
>
<div className="modal" onClick={(e) => e.stopPropagation()}>
<button

              className="modal-close"

              disabled={isPublishingRide}

              onClick={cancelRidePublish}
>
<X size={18} />
</button>
<div className="modal-kicker">CONFIRM RIDE DETAILS</div>
<h2 style={{ marginBottom: "10px" }}>

              Do you want to publish this ride?
</h2>
<p style={{ color: "var(--muted)", marginBottom: "20px" }}>

              Please review your ride details before publishing.
</p>
<div className="modal-note">
<ShieldCheck size={18} />

              Your registered name, mobile number and company details will

              automatically be fetched from your OffiGO profile.
</div>
<div className="modal-route">
<b>{offerFrom}</b>
<MoveRight />
<b>{offerTo}</b>
</div>
<div className="modal-facts">
<span><CalendarDays /> {offerDate}</span>
<span><Clock3 /> {offerTime}</span>
<span>

                {mode === "Car" ? <CarFront /> : <Bike />}

                {" "}{mode}
</span>
<span><Users /> {mode === "Bike" ? 1 : seats} seats</span>
<span><Wallet /> {money(Number(price))} / seat</span>
</div>
<div className="modal-note">
<ShieldCheck size={18} />

              Your contact details will not be visible to other users until a

              ride request is approved.
</div>
<button

              className="search-btn full"

              disabled={isPublishingRide}

              onClick={publishRide}
>

              {isPublishingRide ? "Publishing ride..." : "Yes, publish ride"}

              {!isPublishingRide && <ArrowRight size={17} />}
</button>
<button

              className="outline-btn full"

              style={{ marginTop: "10px" }}

              disabled={isPublishingRide}

              onClick={cancelRidePublish}
>

              No, cancel
</button>
</div>
</div>

      )}

      {toast && (
<div className="toast">
<Check size={17} />

          {toast}
</div>

      )}
</main>

  );

}
 
