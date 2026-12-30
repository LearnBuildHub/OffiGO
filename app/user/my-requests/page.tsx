"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {

  CalendarDays,

  CarFront,

  CheckCircle2,

  Clock3,

  Mail,

  MapPin,

  Phone,

  RefreshCw,

  Users,

  XCircle,

  Layers,

} from "lucide-react";

import { supabase } from "@/lib/supabase";

import UserPageLayout from "@/app/user/UserPageLayout";

type PassengerRequest = {

  request_id: string;

  ride_id: string;

  passenger_name: string;

  seats_requested: number;

  request_status: string;

  requested_at: string;

  ride_from: string;

  ride_to: string;

  ride_date: string;

  departure_time: string;

  vehicle_type: string;

  driver_name: string;

  driver_phone: string | null;

  driver_email: string | null;

};

type FilterTab = "All" | "Approved" | "Pending" | "Rejected";

export default function MyRequestsPage() {

  const [requests, setRequests] = useState<PassengerRequest[]>([]);

  const [activeTab, setActiveTab] = useState<FilterTab>("All");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [highlightedRequestId, setHighlightedRequestId] = useState("");

  // Load passenger requests

  const loadRequests = useCallback(async () => {

    setLoading(true);

    setError("");

    try {

      const {

        data: { user },

        error: userError,

      } = await supabase.auth.getUser();

      if (userError || !user) {

        setRequests([]);

        setError("Please sign in to view your ride requests.");

        return;

      }

      const { data, error: requestError } = await supabase.rpc(

        "get_my_passenger_requests"

      );

      if (requestError) throw requestError;

      const loadedRequests = (data || []) as PassengerRequest[];

      setRequests(loadedRequests);

      // Find the exact request received from notification URL

      const params = new URLSearchParams(window.location.search);

      const requestId = params.get("requestId");

      if (requestId) {

        const matchingRequest = loadedRequests.find(

          (request) => request.request_id === requestId

        );

        if (matchingRequest) {

          setHighlightedRequestId(requestId);

          const status = matchingRequest.request_status?.toLowerCase();

          if (

            status === "approved" ||

            status === "pending" ||

            status === "rejected"

          ) {

            const matchingTab =

              status.charAt(0).toUpperCase() + status.slice(1);

            setActiveTab(matchingTab as FilterTab);

          } else {

            setActiveTab("All");

          }

        } else {

          setHighlightedRequestId("");

        }

      } else {

        setHighlightedRequestId("");

      }

    } catch (err) {

      console.error("Load passenger requests error:", err);

      setError(

        err instanceof Error

          ? err.message

          : "Unable to load your requests. Please try again."

      );

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    loadRequests();

  }, [loadRequests]);

  // Scroll to the exact request after it appears on screen

  useEffect(() => {

    if (loading || !highlightedRequestId) return;

    const timer = window.setTimeout(() => {

      const element = document.getElementById(

        `request-${highlightedRequestId}`

      );

      if (element) {

        element.scrollIntoView({

          behavior: "smooth",

          block: "center",

        });

      }

    }, 300);

    return () => window.clearTimeout(timer);

  }, [loading, highlightedRequestId, activeTab, requests]);

  // Request counts

  const counts = useMemo(

    () => ({

      All: requests.length,

      Approved: requests.filter(

        (r) => r.request_status === "approved"

      ).length,

      Pending: requests.filter(

        (r) => r.request_status === "pending"

      ).length,

      Rejected: requests.filter(

        (r) => r.request_status === "rejected"

      ).length,

    }),

    [requests]

  );

  // Filter requests

  const filteredRequests = useMemo(() => {

    if (activeTab === "All") return requests;

    return requests.filter(

      (request) =>

        request.request_status === activeTab.toLowerCase()

    );

  }, [requests, activeTab]);

  // Date formatting

  const formatDate = (value: string) => {

    if (!value) return "Date unavailable";

    return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(

      "en-IN",

      {

        day: "numeric",

        month: "short",

        year: "numeric",

      }

    );

  };

  // Time formatting

  const formatTime = (value: string) => {

    if (!value) return "Time unavailable";

    const [hours, minutes] = value.split(":");

    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {

      hour: "numeric",

      minute: "2-digit",

      hour12: true,

    });

  };

  // Status tabs

  const tabs: {

    name: FilterTab;

    icon: typeof Layers;

    description: string;

    iconColor: string;

    activeColor: string;

  }[] = [

    {

      name: "All",

      icon: Layers,

      description: "Total requests",

      iconColor: "text-blue-600",

      activeColor: "from-blue-600 to-cyan-500",

    },

    {

      name: "Approved",

      icon: CheckCircle2,

      description: "Confirmed rides",

      iconColor: "text-emerald-600",

      activeColor: "from-blue-600 to-cyan-500",

    },

    {

      name: "Pending",

      icon: Clock3,

      description: "Awaiting approval",

      iconColor: "text-amber-600",

      activeColor: "from-blue-600 to-cyan-500",

    },

    {

      name: "Rejected",

      icon: XCircle,

      description: "Declined requests",

      iconColor: "text-red-600",

      activeColor: "from-blue-600 to-cyan-500",

    },

  ];

  return (
<UserPageLayout>
<section className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
<div className="mx-auto max-w-4xl">

          {/* Page Heading */}
<div className="mb-6">
<div className="flex items-center justify-between gap-3">
<div>
<p className="text-sm font-semibold text-blue-600">

                  Track your bookings
</p>
<h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">

                  My Requests
</h1>
<p className="mt-2 text-sm text-slate-500">

                  Track the status of rides you have requested.
</p>
</div>
<button

                onClick={loadRequests}

                disabled={loading}

                title="Refresh requests"

                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
>
<RefreshCw

                  size={17}

                  className={loading ? "animate-spin" : ""}

                />
</button>
</div>
</div>

          {/* Clickable Status Cards */}
<div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">

            {tabs.map((tab) => {

              const isActive = activeTab === tab.name;

              const Icon = tab.icon;

              return (
<button

                  key={tab.name}

                  onClick={() => setActiveTab(tab.name)}

                  aria-pressed={isActive}

                  className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 sm:p-5 ${

                    isActive

                      ? `border-transparent bg-gradient-to-br ${tab.activeColor} text-white shadow-lg shadow-blue-200/60`

                      : "border-slate-200 bg-white text-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"

                  }`}
>
<div className="flex items-center justify-between gap-2">
<span

                      className={`text-sm font-semibold ${

                        isActive ? "text-white" : "text-slate-600"

                      }`}
>

                      {tab.name}
</span>
<span

                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${

                        isActive

                          ? "bg-white/20 text-white"

                          : "bg-slate-50 " + tab.iconColor

                      }`}
>
<Icon size={19} />
</span>
</div>
<p

                    className={`mt-3 text-3xl font-extrabold ${

                      isActive ? "text-white" : "text-slate-900"

                    }`}
>

                    {counts[tab.name]}
</p>
<p

                    className={`mt-1 text-xs ${

                      isActive ? "text-blue-50" : "text-slate-400"

                    }`}
>

                    {tab.description}
</p>

                  {isActive && (
<div className="absolute bottom-0 left-0 h-1 w-full bg-white/40" />

                  )}
</button>

              );

            })}
</div>

          {/* Error */}

          {error && (
<div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">

              {error}
</div>

          )}

          {/* Loading */}

          {loading ? (
<div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">

              Loading your requests...
</div>

          ) : filteredRequests.length === 0 ? (

            /* Empty State */
<div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
<Users className="mx-auto h-10 w-10 text-slate-300" />
<h2 className="mt-3 font-semibold text-slate-800">

                {activeTab === "All"

                  ? "No ride requests yet"

                  : `No ${activeTab.toLowerCase()} requests`}
</h2>
<p className="mt-1 text-sm text-slate-500">

                {activeTab === "All"

                  ? "Rides you request will appear here."

                  : `You don't have any ${activeTab.toLowerCase()} requests.`}
</p>
<Link

                href="/"

                className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
>

                Find a Ride
</Link>
</div>

          ) : (

            /* Request Cards */
<div className="space-y-4">

              {filteredRequests.map((request) => {

                const isPending =

                  request.request_status === "pending";

                const isApproved =

                  request.request_status === "approved";

                const isHighlighted =

                  highlightedRequestId === request.request_id;

                return (
<article

                    key={request.request_id}

                    id={`request-${request.request_id}`}

                    className={`rounded-2xl border bg-white p-4 shadow-sm transition-all duration-300 sm:p-5 ${

                      isHighlighted

                        ? "border-blue-500 ring-2 ring-blue-200 shadow-lg shadow-blue-100"

                        : "border-slate-200 hover:shadow-md"

                    }`}
>

                    {isHighlighted && (
<div className="mb-3 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
<CheckCircle2 size={15} />

                        Notification opened this request
</div>

                    )}
<div className="flex flex-wrap items-start justify-between gap-3">
<div>
<h2 className="font-bold text-slate-900">

                          {request.ride_from} → {request.ride_to}
</h2>
<p className="mt-1 text-xs text-slate-500">

                          Requested on {formatDate(request.requested_at)}
</p>
</div>
<span

                        className={`rounded-full px-3 py-1 text-xs font-semibold ${

                          isPending

                            ? "bg-amber-50 text-amber-700"

                            : isApproved

                            ? "bg-green-50 text-green-700"

                            : "bg-red-50 text-red-700"

                        }`}
>

                        {request.request_status.charAt(0).toUpperCase() +

                          request.request_status.slice(1)}
</span>
</div>

                    {/* Ride Details */}
<div className="my-4 rounded-xl bg-slate-50 p-3">
<div className="flex items-start gap-2 text-sm text-slate-700">
<MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
<div>
<p className="font-semibold">

                            {request.ride_from}
</p>
<p className="my-1 text-xs text-slate-400">

                            to
</p>
<p className="font-semibold">

                            {request.ride_to}
</p>
</div>
</div>
<div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
<span className="flex items-center gap-1.5">
<CalendarDays size={15} />

                          {formatDate(request.ride_date)}
</span>
<span className="flex items-center gap-1.5">
<Clock3 size={15} />

                          {formatTime(request.departure_time)}
</span>
<span className="flex items-center gap-1.5">
<Users size={15} />

                          {request.seats_requested} seat

                          {request.seats_requested > 1 ? "s" : ""}
</span>
<span className="flex items-center gap-1.5">
<CarFront size={15} />

                          {request.vehicle_type}
</span>
</div>
</div>

                    {/* Driver Name */}
<div className="border-t border-slate-100 pt-3">
<p className="text-sm text-slate-600">

                        Driver:{" "}
<span className="font-semibold text-slate-900">

                          {request.driver_name}
</span>
</p>
</div>

                    {/* Approved */}

                    {isApproved ? (
<div className="mt-4 rounded-xl border border-green-100 bg-green-50 p-3">
<p className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-800">
<CheckCircle2 size={17} />

                          Your request is approved!
</p>
<p className="mb-2 text-xs text-green-800">

                          You can now contact your driver.
</p>

                        {request.driver_phone && (
<a

                            href={`tel:${request.driver_phone}`}

                            className="mb-2 flex items-center gap-2 text-sm text-slate-700 hover:text-blue-600"
>
<Phone size={15} />

                            {request.driver_phone}
</a>

                        )}

                        {request.driver_email && (
<a

                            href={`mailto:${request.driver_email}`}

                            className="flex items-center gap-2 break-all text-sm text-slate-700 hover:text-blue-600"
>
<Mail size={15} />

                            {request.driver_email}
</a>

                        )}

                        {!request.driver_phone &&

                          !request.driver_email && (
<p className="text-xs text-slate-600">

                              Driver contact details are not available.
</p>

                          )}
</div>

                    ) : isPending ? (
<div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3">
<p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
<Clock3 size={16} />

                          Waiting for driver approval
</p>
<p className="mt-1 text-xs text-amber-700">

                          Driver contact details will be visible after

                          approval.
</p>
</div>

                    ) : (
<div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3">
<p className="flex items-center gap-2 text-sm font-semibold text-red-700">
<XCircle size={16} />

                          Your request was rejected.
</p>
<p className="mt-1 text-xs text-red-600">

                          Driver contact details are not shared.
</p>
</div>

                    )}
</article>

                );

              })}
</div>

          )}
</div>
</section>
</UserPageLayout>

  );

}
 
