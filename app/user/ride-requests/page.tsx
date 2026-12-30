"use client";

import { useCallback, useEffect, useState } from "react";

import Link from "next/link";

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

import { supabase } from "@/lib/supabase";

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

export default function RideRequestsPage() {

  const [requests, setRequests] = useState<RideRequest[]>([]);

  const [loading, setLoading] = useState(true);

  const [processingId, setProcessingId] = useState<string | null>(null);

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

        setError("Please sign in to view your ride requests.");

        setRequests([]);

        return;

      }

      const { data, error: requestError } = await supabase.rpc(

        "get_my_ride_requests"

      );

      if (requestError) throw requestError;

      setRequests((data || []) as RideRequest[]);

    } catch (err) {

      console.error("Error loading ride requests:", err);

      setError("Unable to load ride requests. Please try again.");

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    loadRequests();

  }, [loadRequests]);

  const handleDecision = async (

    requestId: string,

    decision: "approved" | "rejected"

  ) => {

    const confirmed = window.confirm(

      decision === "approved"

        ? "Are you sure you want to approve this ride request?"

        : "Are you sure you want to reject this ride request?"

    );

    if (!confirmed) return;

    setProcessingId(requestId);

    setError("");

    try {

      const { data, error: updateError } = await supabase.rpc(

        "update_ride_request_status",

        {

          p_request_id: requestId,

          p_decision: decision,

        }

      );

      if (updateError) throw updateError;

      if (!data) {

        throw new Error(

          "This request could not be updated. It may already have been processed."

        );

      }

      await loadRequests();

    } catch (err) {

      console.error("Error updating ride request:", err);

      setError(

        err instanceof Error

          ? err.message

          : "Unable to update the request. Please try again."

      );

    } finally {

      setProcessingId(null);

    }

  };

  const formatDate = (value: string) => {

    if (!value) return "Date unavailable";

    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {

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

  const pendingRequests = requests.filter(

    (request) => request.request_status === "pending"

  );

  const approvedRequests = requests.filter(

    (request) => request.request_status === "approved"

  );

  const rejectedRequests = requests.filter(

    (request) => request.request_status === "rejected"

  );

  const renderRequest = (request: RideRequest) => {

    const isPending = request.request_status === "pending";

    const isApproved = request.request_status === "approved";

    const isProcessing = processingId === request.request_id;

    return (
<div

        key={request.request_id}

        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
>
<div className="flex flex-wrap items-start justify-between gap-3">
<div>
<h3 className="text-base font-bold text-slate-900">

              {request.passenger_name}
</h3>
<p className="mt-1 text-xs text-slate-500">

              Requested on{" "}

              {request.requested_at

                ? formatDate(request.requested_at.slice(0, 10))

                : "Date unavailable"}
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
<CalendarDays className="h-4 w-4 text-slate-400" />

              {formatDate(request.ride_date)}
</span>
<span className="flex items-center gap-1.5">
<Clock3 className="h-4 w-4 text-slate-400" />

              {formatTime(request.departure_time)}
</span>
<span className="flex items-center gap-1.5">
<Users className="h-4 w-4 text-slate-400" />

              {request.seats_requested} seat

              {request.seats_requested > 1 ? "s" : ""}
</span>
<span className="flex items-center gap-1.5">
<CarFront className="h-4 w-4 text-slate-400" />

              {request.vehicle_type}
</span>
</div>
</div>

        {isApproved ? (
<div className="rounded-xl border border-green-100 bg-green-50 p-3">
<p className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-800">
<CheckCircle2 className="h-4 w-4" />

              Request approved — passenger contact details
</p>

            {request.passenger_phone && (
<a

                href={`tel:${request.passenger_phone}`}

                className="mb-2 flex items-center gap-2 text-sm text-slate-700"
>
<Phone className="h-4 w-4 text-green-700" />

                {request.passenger_phone}
</a>

            )}

            {request.passenger_email && (
<a

                href={`mailto:${request.passenger_email}`}

                className="flex items-center gap-2 break-all text-sm text-slate-700"
>
<Mail className="h-4 w-4 text-green-700" />

                {request.passenger_email}
</a>

            )}

            {!request.passenger_phone && !request.passenger_email && (
<p className="text-xs text-slate-600">

                Contact details are not available.
</p>

            )}
</div>

        ) : isPending ? (
<div>
<p className="mb-3 text-xs text-slate-500">

              Passenger contact details will be visible after you approve this

              request.
</p>
<div className="flex gap-3">
<button

                type="button"

                disabled={isProcessing}

                onClick={() =>

                  handleDecision(request.request_id, "approved")

                }

                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
>
<CheckCircle2 className="h-4 w-4" />

                {isProcessing ? "Please wait..." : "Approve"}
</button>
<button

                type="button"

                disabled={isProcessing}

                onClick={() =>

                  handleDecision(request.request_id, "rejected")

                }

                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
>
<XCircle className="h-4 w-4" />

                Reject
</button>
</div>
</div>

        ) : (
<p className="text-xs text-slate-500">

            This request has been rejected. Contact details are not shared.
</p>

        )}
</div>

    );

  };

  return (
<main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6">
<div className="mx-auto max-w-3xl">
<Link

          href="/"

          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
>
<ArrowLeft className="h-4 w-4" />

          Back to OffiGO
</Link>
<div className="mb-6 flex items-center justify-between gap-3">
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

            type="button"

            onClick={loadRequests}

            disabled={loading}

            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-50"

            title="Refresh requests"
>
<RefreshCw

              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}

            />
</button>
</div>
<div className="mb-6 grid grid-cols-3 gap-3">
<div className="rounded-xl border border-slate-200 bg-white p-3">
<p className="text-xs text-slate-500">Pending</p>
<p className="mt-1 text-2xl font-bold text-amber-600">

              {pendingRequests.length}
</p>
</div>
<div className="rounded-xl border border-slate-200 bg-white p-3">
<p className="text-xs text-slate-500">Approved</p>
<p className="mt-1 text-2xl font-bold text-green-600">

              {approvedRequests.length}
</p>
</div>
<div className="rounded-xl border border-slate-200 bg-white p-3">
<p className="text-xs text-slate-500">Rejected</p>
<p className="mt-1 text-2xl font-bold text-red-600">

              {rejectedRequests.length}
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

            Loading ride requests...
</div>

        ) : requests.length === 0 ? (
<div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
<Users className="mx-auto h-10 w-10 text-slate-300" />
<h2 className="mt-3 font-semibold text-slate-800">

              No ride requests yet
</h2>
<p className="mt-1 text-sm text-slate-500">

              Requests received for your offered rides will appear here.
</p>
<Link

              href="/"

              className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
>

              Explore OffiGO
</Link>
</div>

        ) : (
<div className="space-y-4">

            {pendingRequests.length > 0 && (
<section>
<h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">

                  New requests ({pendingRequests.length})
</h2>
<div className="space-y-3">

                  {pendingRequests.map(renderRequest)}
</div>
</section>

            )}

            {approvedRequests.length > 0 && (
<section>
<h2 className="mb-3 mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">

                  Approved ({approvedRequests.length})
</h2>
<div className="space-y-3">

                  {approvedRequests.map(renderRequest)}
</div>
</section>

            )}

            {rejectedRequests.length > 0 && (
<section>
<h2 className="mb-3 mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">

                  Rejected ({rejectedRequests.length})
</h2>
<div className="space-y-3">

                  {rejectedRequests.map(renderRequest)}
</div>
</section>

            )}
</div>

        )}
</div>
</main>

  );

}
 
