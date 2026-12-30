"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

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

  LayoutGrid,

} from "lucide-react";

import { supabase } from "@/lib/supabase";

import UserPageLayout from "@/app/user/UserPageLayout";

type RideRequest = {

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

  passenger_phone: string | null;

  passenger_email: string | null;

};

type FilterTab = "All" | "Approved" | "Pending" | "Rejected";

export default function RideRequestsPage() {

  const [requests, setRequests] = useState<RideRequest[]>([]);

  const [activeTab, setActiveTab] = useState<FilterTab>("All");

  const [loading, setLoading] = useState(true);

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [error, setError] = useState("");

  const [highlightedRequestId, setHighlightedRequestId] = useState("");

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

        "get_my_ride_requests"

      );

      if (requestError) throw requestError;

      const loadedRequests = (data || []) as RideRequest[];

      setRequests(loadedRequests);

      const requestId = new URLSearchParams(

        window.location.search

      ).get("requestId");

      if (requestId) {

        setHighlightedRequestId(requestId);

        const targetRequest = loadedRequests.find(

          (request) => request.request_id === requestId

        );

        if (targetRequest) {

          setActiveTab(

            targetRequest.request_status === "approved"

              ? "Approved"

              : targetRequest.request_status === "rejected"

              ? "Rejected"

              : "Pending"

          );

        } else {

          setError("The requested ride could not be found.");

        }

      }

    } catch (err) {

      console.error("Load ride requests error:", err);

      setError(

        err instanceof Error

          ? err.message

          : "Unable to load ride requests. Please try again."

      );

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    loadRequests();

  }, [loadRequests]);

  useEffect(() => {

    if (loading || !highlightedRequestId) return;

    const timer = window.setTimeout(() => {

      const element = document.getElementById(

        `request-${highlightedRequestId}`

      );

      element?.scrollIntoView({

        behavior: "smooth",

        block: "center",

      });

    }, 300);

    return () => window.clearTimeout(timer);

  }, [loading, highlightedRequestId, activeTab, requests]);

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

  const filteredRequests = useMemo(() => {

    if (activeTab === "All") return requests;

    return requests.filter(

      (request) =>

        request.request_status === activeTab.toLowerCase()

    );

  }, [requests, activeTab]);

  const updateRequest = async (

    request: RideRequest,

    decision: "approved" | "rejected"

  ) => {

    const action = decision === "approved" ? "approve" : "reject";

    if (

      !window.confirm(

        `Are you sure you want to ${action} this ride request?`

      )

    ) {

      return;

    }

    setUpdatingId(request.request_id);

    setError("");

    try {

      const { data, error: updateError } = await supabase.rpc(

        "update_ride_request_status",

        {

          p_request_id: request.request_id,

          p_decision: decision,

        }

      );

      if (updateError) throw updateError;

      if (!data) {

        throw new Error(

          "This request could not be updated. It may have already been processed."

        );

      }

      await loadRequests();

    } catch (err) {

      console.error("Update request error:", err);

      setError(

        err instanceof Error

          ? err.message

          : "Unable to update the request. Please try again."

      );

    } finally {

      setUpdatingId(null);

    }

  };

  const formatDate = (value: string) => {

    if (!value) return "Date unavailable";

    return new Date(

      `${value.slice(0, 10)}T00:00:00`

    ).toLocaleDateString("en-IN", {

      day: "numeric",

      month: "short",

      year: "numeric",

    });

  };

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

  const tabs: {

    name: FilterTab;

    icon: typeof LayoutGrid;

    description: string;

  }[] = [

    { name: "All", icon: LayoutGrid, description: "Every request" },

    { name: "Approved", icon: CheckCircle2, description: "Accepted rides" },

    { name: "Pending", icon: Clock3, description: "Awaiting decision" },

    { name: "Rejected", icon: XCircle, description: "Declined rides" },

  ];

  return (
<UserPageLayout>
<section className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
<div className="mx-auto max-w-4xl">
<div className="mb-7 flex items-center justify-between gap-3">
<div>
<p className="text-sm font-semibold text-blue-600">

                Manage your rides
</p>
<h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">

                Ride Requests
</h1>
<p className="mt-2 text-sm text-slate-500">

                Review and manage requests received for your rides.
</p>
</div>
<button

              onClick={loadRequests}

              disabled={loading}

              title="Refresh requests"

              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
>
<RefreshCw

                size={18}

                className={loading ? "animate-spin" : ""}

              />
</button>
</div>
<div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">

            {tabs.map((tab) => {

              const Icon = tab.icon;

              const isActive = activeTab === tab.name;

              return (
<button

                  key={tab.name}

                  type="button"

                  onClick={() => setActiveTab(tab.name)}

                  aria-pressed={isActive}

                  className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 sm:p-5 ${

                    isActive

                      ? "border-blue-600 bg-gradient-to-br from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-200"

                      : "border-slate-200 bg-white text-slate-700 shadow-sm hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"

                  }`}
>
<div className="flex items-center justify-between gap-2">
<span

                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${

                        isActive

                          ? "bg-white/20 text-white"

                          : "bg-blue-50 text-blue-600 group-hover:bg-blue-100"

                      }`}
>
<Icon size={21} />
</span>

                    {isActive && (
<CheckCircle2 size={18} className="text-white" />

                    )}
</div>
<p

                    className={`mt-4 text-sm font-semibold ${

                      isActive ? "text-blue-50" : "text-slate-500"

                    }`}
>

                    {tab.name}
</p>
<p className="mt-1 text-3xl font-bold tracking-tight">

                    {counts[tab.name]}
</p>
<p

                    className={`mt-1 text-xs ${

                      isActive ? "text-white/80" : "text-slate-400"

                    }`}
>

                    {tab.description}
</p>
</button>

              );

            })}
</div>
<div className="mb-4 flex items-center justify-between">
<div>
<h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">

                {activeTab === "All"

                  ? "All requests"

                  : `${activeTab} requests`}
</h2>
<p className="mt-1 text-xs text-slate-500">

                Showing {filteredRequests.length}{" "}

                {filteredRequests.length === 1 ? "request" : "requests"}
</p>
</div>
</div>

          {error && (
<div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">

              {error}
</div>

          )}

          {loading ? (
<div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
<RefreshCw

                className="mx-auto mb-3 animate-spin text-blue-500"

                size={24}

              />

              Loading ride requests...
</div>

          ) : filteredRequests.length === 0 ? (
<div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
<Users className="mx-auto h-10 w-10 text-slate-300" />
<h2 className="mt-3 font-semibold text-slate-800">

                {activeTab === "All"

                  ? "No ride requests yet"

                  : `No ${activeTab.toLowerCase()} requests`}
</h2>
<p className="mt-1 text-sm text-slate-500">

                {activeTab === "All"

                  ? "Requests received for your rides will appear here."

                  : `You don't have any ${activeTab.toLowerCase()} ride requests.`}
</p>
</div>

          ) : (
<div className="space-y-4">

              {filteredRequests.map((request) => {

                const isPending = request.request_status === "pending";

                const isApproved = request.request_status === "approved";

                const isUpdating = updatingId === request.request_id;

                return (
<article

                    id={`request-${request.request_id}`}

                    key={request.request_id}

                    className={`rounded-2xl border bg-white p-4 shadow-sm transition-all duration-500 sm:p-5 ${

                      highlightedRequestId === request.request_id

                        ? "border-blue-500 ring-4 ring-blue-100 shadow-lg"

                        : "border-slate-200 hover:shadow-md"

                    }`}
>
<div className="flex flex-wrap items-start justify-between gap-3">
<div>
<h2 className="font-bold text-slate-900">

                          {request.passenger_name}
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
<div className="my-4 rounded-xl bg-slate-50 p-3">
<div className="flex items-start gap-2 text-sm text-slate-700">
<MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
<div>
<p className="font-semibold">{request.ride_from}</p>
<p className="my-1 text-xs text-slate-400">to</p>
<p className="font-semibold">{request.ride_to}</p>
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

                    {isApproved ? (
<div className="rounded-xl border border-green-100 bg-green-50 p-3">
<p className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-800">
<CheckCircle2 size={17} />

                          Request approved — passenger contact details
</p>

                        {request.passenger_phone && (
<a

                            href={`tel:${request.passenger_phone}`}

                            className="mb-2 flex items-center gap-2 text-sm text-slate-700 hover:text-blue-600"
>
<Phone size={15} />

                            {request.passenger_phone}
</a>

                        )}

                        {request.passenger_email && (
<a

                            href={`mailto:${request.passenger_email}`}

                            className="flex items-center gap-2 break-all text-sm text-slate-700 hover:text-blue-600"
>
<Mail size={15} />

                            {request.passenger_email}
</a>

                        )}

                        {!request.passenger_phone &&

                          !request.passenger_email && (
<p className="text-xs text-slate-600">

                              Passenger contact details are not available.
</p>

                          )}
</div>

                    ) : isPending ? (
<>
<div className="mb-4 rounded-xl border border-amber-100 bg-amber-50 p-3">
<p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
<Clock3 size={16} />

                            Waiting for your decision
</p>
<p className="mt-1 text-xs text-amber-700">

                            Passenger contact details will be visible after

                            approval.
</p>
</div>
<div className="grid grid-cols-2 gap-3">
<button

                            onClick={() =>

                              updateRequest(request, "approved")

                            }

                            disabled={isUpdating}

                            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 px-3 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
>
<CheckCircle2 size={16} />

                            {isUpdating ? "Updating..." : "Approve"}
</button>
<button

                            onClick={() =>

                              updateRequest(request, "rejected")

                            }

                            disabled={isUpdating}

                            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
>
<XCircle size={16} />

                            {isUpdating ? "Updating..." : "Reject"}
</button>
</div>
</>

                    ) : (
<div className="rounded-xl border border-red-100 bg-red-50 p-3">
<p className="flex items-center gap-2 text-sm font-semibold text-red-700">
<XCircle size={16} />

                          Request rejected
</p>
<p className="mt-1 text-xs text-red-600">

                          Passenger contact details are not shared.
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
 
