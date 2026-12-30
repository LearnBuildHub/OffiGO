"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {

  ArrowLeft,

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

} from "lucide-react";

import Link from "next/link";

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

      setRequests((data || []) as RideRequest[]);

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

  const counts = useMemo(

    () => ({

      All: requests.length,

      Approved: requests.filter((r) => r.request_status === "approved").length,

      Pending: requests.filter((r) => r.request_status === "pending").length,

      Rejected: requests.filter((r) => r.request_status === "rejected").length,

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

    return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(

      "en-IN",

      {

        day: "numeric",

        month: "short",

        year: "numeric",

      }

    );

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

  const tabs: FilterTab[] = ["All", "Approved", "Pending", "Rejected"];

  return (
<UserPageLayout>
<section className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
<div className="mx-auto max-w-4xl">
<div className="mb-6">
<Link

              href="/"

              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
>
<ArrowLeft size={16} />

              Back to OffiGO
</Link>
<div className="mt-5 flex items-center justify-between gap-3">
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

                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50"
>
<RefreshCw

                  size={17}

                  className={loading ? "animate-spin" : ""}

                />
</button>
</div>
</div>
<div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

            {tabs.map((tab) => (
<div

                key={tab}

                className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4"
>
<p className="text-xs text-slate-500">{tab}</p>
<p

                  className={`mt-1 text-2xl font-bold ${

                    tab === "Approved"

                      ? "text-green-600"

                      : tab === "Pending"

                      ? "text-amber-600"

                      : tab === "Rejected"

                      ? "text-red-600"

                      : "text-slate-900"

                  }`}
>

                  {counts[tab]}
</p>
</div>

            ))}
</div>
<div className="mb-5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
<div className="grid grid-cols-4 gap-1">

              {tabs.map((tab) => (
<button

                  key={tab}

                  onClick={() => setActiveTab(tab)}

                  className={`rounded-xl px-2 py-3 text-xs font-semibold transition sm:text-sm ${

                    activeTab === tab

                      ? "bg-blue-600 text-white shadow-sm"

                      : "text-slate-600 hover:bg-slate-100"

                  }`}
>
<span className="block">{tab}</span>
<span

                    className={`mt-0.5 block text-xs ${

                      activeTab === tab ? "text-blue-100" : "text-slate-400"

                    }`}
>

                    {counts[tab]}
</span>
</button>

              ))}
</div>
</div>

          {error && (
<div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">

              {error}
</div>

          )}

          {loading ? (
<div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">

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

                    key={request.request_id}

                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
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

                            className="mb-2 flex items-center gap-2 text-sm text-slate-700"
>
<Phone size={15} />

                            {request.passenger_phone}
</a>

                        )}

                        {request.passenger_email && (
<a

                            href={`mailto:${request.passenger_email}`}

                            className="flex items-center gap-2 break-all text-sm text-slate-700"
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

                            className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
>
<CheckCircle2 size={16} />

                            {isUpdating ? "Updating..." : "Approve"}
</button>
<button

                            onClick={() =>

                              updateRequest(request, "rejected")

                            }

                            disabled={isUpdating}

                            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
>
<XCircle size={16} />

                            Reject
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
 
