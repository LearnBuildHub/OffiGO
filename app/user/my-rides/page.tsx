"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import Link from "next/link";

import { supabase } from "@/lib/supabase";

import UserPageLayout from "@/app/user/UserPageLayout";

import {

  CalendarDays,

  CarFront,

  Bike,

  Users,

  ArrowRight,

  ChevronDown,

  ChevronUp,

  RefreshCw,

  Phone,

  CheckCircle2,

  Clock,

  XCircle,

  AlertCircle,

  X,

  Ban,

  MapPin,

  Clock3,

  IndianRupee,

  Info,

} from "lucide-react";

type Ride = {

  id: string;

  driver_name: string;

  phone: string;

  company: string;

  from_location: string;

  to_location: string;

  ride_date: string;

  departure_time: string;

  available_seats: number;

  vehicle_type: string;

  price: number;

  notes: string | null;

  created_at: string;

  user_id: string;

  status?: string | null;

  cancellation_reason?: string | null;

  cancelled_at?: string | null;

};

type RideRequest = {

  id: string;

  ride_id: string;

  passenger_name: string;

  passenger_phone: string;

  seats_requested: number;

  status: string;

  created_at: string;

};

export default function MyRidesPage() {

  const [rides, setRides] = useState<Ride[]>([]);

  const [requests, setRequests] = useState<RideRequest[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [expandedRide, setExpandedRide] = useState<string | null>(null);

  const [cancelRideId, setCancelRideId] = useState<string | null>(null);

  const [cancelReason, setCancelReason] = useState("");

  const [cancelError, setCancelError] = useState("");

  const [cancelling, setCancelling] = useState(false);

  const loadMyRides = useCallback(async () => {

    setLoading(true);

    setError("");

    try {

      const {

        data: { user },

        error: authError,

      } = await supabase.auth.getUser();

      if (authError || !user) {

        setError("Please sign in to view your rides.");

        setRides([]);

        setRequests([]);

        return;

      }

      const { data: rideData, error: rideError } = await supabase

        .from("rides")

        .select("*")

        .eq("user_id", user.id)

        .order("ride_date", { ascending: false });

      if (rideError) throw rideError;

      const myRides = (rideData || []) as Ride[];

      setRides(myRides);

      if (myRides.length === 0) {

        setRequests([]);

        return;

      }

      const rideIds = myRides.map((ride) => ride.id);

      const { data: requestData, error: requestError } = await supabase

        .from("ride_requests")

        .select(

          "id, ride_id, passenger_name, passenger_phone, seats_requested, status, created_at"

        )

        .in("ride_id", rideIds)

        .order("created_at", { ascending: false });

      if (requestError) throw requestError;

      setRequests((requestData || []) as RideRequest[]);

    } catch (err) {

      console.error("My Rides Error:", err);

      setError(

        err instanceof Error

          ? err.message

          : "Unable to load your rides. Please try again."

      );

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    loadMyRides();

  }, [loadMyRides]);

  const getRideRequests = (rideId: string) => {

    return requests.filter((request) => request.ride_id === rideId);

  };

  const getBookedSeats = (rideId: string) => {

    return getRideRequests(rideId)

      .filter((request) => request.status === "approved")

      .reduce(

        (total, request) => total + Number(request.seats_requested || 0),

        0

      );

  };

  const formatDate = (date: string) => {

    if (!date) return "Date not available";

    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {

      day: "numeric",

      month: "short",

      year: "numeric",

    });

  };

  const formatTime = (time: string) => {

    if (!time) return "Time not available";

    const [hours, minutes] = time.split(":");

    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-IN", {

      hour: "numeric",

      minute: "2-digit",

      hour12: true,

    });

  };

  const getRideStatus = (ride: Ride) => {

    if (ride.status?.toLowerCase() === "cancelled") {

      return "Cancelled";

    }

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const rideDate = new Date(ride.ride_date + "T00:00:00");

    return rideDate < today ? "Completed" : "Upcoming";

  };

  const getStatusStyle = (status: string) => {

    switch (status?.toLowerCase()) {

      case "approved":

        return "bg-emerald-50 text-emerald-700 border-emerald-200";

      case "rejected":

        return "bg-red-50 text-red-700 border-red-200";

      default:

        return "bg-amber-50 text-amber-700 border-amber-200";

    }

  };

  const getStatusIcon = (status: string) => {

    switch (status?.toLowerCase()) {

      case "approved":

        return <CheckCircle2 size={15} />;

      case "rejected":

        return <XCircle size={15} />;

      default:

        return <Clock size={15} />;

    }

  };

  const totalUpcoming = rides.filter(

    (ride) => getRideStatus(ride) === "Upcoming"

  ).length;

  const totalCompleted = rides.filter(

    (ride) => getRideStatus(ride) === "Completed"

  ).length;

  const totalCancelled = rides.filter(

    (ride) => getRideStatus(ride) === "Cancelled"

  ).length;

  const totalBookedSeats = rides.reduce(

    (total, ride) => total + getBookedSeats(ride.id),

    0

  );

  const selectedRide = useMemo(

    () => rides.find((ride) => ride.id === cancelRideId) || null,

    [rides, cancelRideId]

  );

  const openCancelModal = (rideId: string) => {

    setCancelRideId(rideId);

    setCancelReason("");

    setCancelError("");

  };

  const closeCancelModal = () => {

    if (cancelling) return;

    setCancelRideId(null);

    setCancelReason("");

    setCancelError("");

  };

  const handleCancelRide = async () => {

    const reason = cancelReason.trim();

    if (!cancelRideId) return;

    if (!reason) {

      setCancelError("Please enter a reason for cancelling this ride.");

      return;

    }

    if (reason.length < 5) {

      setCancelError("Please enter a little more detail about the reason.");

      return;

    }

    setCancelling(true);

    setCancelError("");

    try {

      const { data, error: rpcError } = await supabase.rpc(

        "cancel_offigo_ride",

        {

          p_ride_id: cancelRideId,

          p_reason: reason,

        }

      );

      if (rpcError) throw rpcError;

      if (!data) {

        throw new Error(

          "Unable to cancel this ride. Please refresh and try again."

        );

      }

      setCancelRideId(null);

      setCancelReason("");

      await loadMyRides();

    } catch (err) {

      console.error("Cancel Ride Error:", err);

      setCancelError(

        err instanceof Error

          ? err.message

          : "Unable to cancel the ride. Please try again."

      );

    } finally {

      setCancelling(false);

    }

  };

  return (
<UserPageLayout>
<section className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
<div className="mx-auto max-w-4xl">

          {/* Page Heading */}
<div className="mb-6">
<div className="flex items-center justify-between gap-3">
<div>
<p className="text-sm font-semibold text-blue-600">

                  Your journeys
</p>
<h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">

                  My Rides
</h1>
<p className="mt-2 text-sm text-slate-500">

                  Manage and view the rides you have offered on OffiGO.
</p>
</div>
<button

                onClick={loadMyRides}

                disabled={loading}

                title="Refresh rides"

                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
>
<RefreshCw

                  size={17}

                  className={loading ? "animate-spin" : ""}

                />
</button>
</div>
</div>

          {/* Summary Cards */}
<div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">

            {[

              {

                label: "Total Rides",

                value: rides.length,

                icon: CarFront,

                color: "text-blue-600",

                bg: "bg-blue-50",

              },

              {

                label: "Upcoming",

                value: totalUpcoming,

                icon: CalendarDays,

                color: "text-emerald-600",

                bg: "bg-emerald-50",

              },

              {

                label: "Seats Booked",

                value: totalBookedSeats,

                icon: Users,

                color: "text-orange-600",

                bg: "bg-orange-50",

              },

              {

                label: "Cancelled",

                value: totalCancelled,

                icon: Ban,

                color: "text-red-600",

                bg: "bg-red-50",

              },

            ].map((item) => {

              const Icon = item.icon;

              return (
<div

                  key={item.label}

                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-5"
>
<div

                    className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
>
<Icon size={19} />
</div>
<p className="text-xs font-medium text-slate-500">

                    {item.label}
</p>
<p className="mt-1 text-2xl font-extrabold text-slate-900">

                    {item.value}
</p>
</div>

              );

            })}
</div>

          {/* Error */}

          {!loading && error && (
<div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4">
<div className="flex items-start gap-3">
<AlertCircle size={20} className="mt-0.5 text-red-600" />
<div>
<p className="font-semibold text-red-800">

                    Unable to load rides
</p>
<p className="mt-1 text-sm text-red-700">{error}</p>
<button

                    onClick={loadMyRides}

                    className="mt-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
>

                    Try Again
</button>
</div>
</div>
</div>

          )}

          {/* Loading */}

          {loading && (
<div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
<RefreshCw

                className="mx-auto mb-3 animate-spin text-blue-600"

                size={27}

              />

              Loading your rides...
</div>

          )}

          {/* Empty State */}

          {!loading && !error && rides.length === 0 && (
<div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">
<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
<CarFront size={29} />
</div>
<h2 className="mt-4 font-semibold text-slate-800">

                No rides offered yet
</h2>
<p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">

                Your offered rides will appear here. Start sharing your daily

                commute with your work community.
</p>
<Link

                href="/#offer"

                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
>
<CarFront size={17} />

                Offer a Ride
<ArrowRight size={16} />
</Link>
</div>

          )}

          {/* Ride List */}

          {!loading && !error && rides.length > 0 && (
<div className="space-y-4">
<div className="mb-4">
<h2 className="text-lg font-bold text-slate-900">

                  Your Offered Rides
</h2>
<p className="mt-1 text-sm text-slate-500">

                  Select a ride to see its complete details and passenger

                  requests.
</p>
</div>

              {rides.map((ride) => {

                const rideRequests = getRideRequests(ride.id);

                const bookedSeats = getBookedSeats(ride.id);

                const isExpanded = expandedRide === ride.id;

                const rideStatus = getRideStatus(ride);

                const isCancelled = rideStatus === "Cancelled";

                const isUpcoming = rideStatus === "Upcoming";

                return (
<article

                    key={ride.id}

                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md"
>

                    {/* Ride Summary */}
<div className="p-4 sm:p-5">
<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
<span

                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${

                            isCancelled

                              ? "border-red-200 bg-red-50 text-red-700"

                              : isUpcoming

                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"

                              : "border-slate-200 bg-slate-100 text-slate-600"

                          }`}
>

                          {rideStatus}
</span>
<span className="text-xs font-medium text-slate-400">

                          Ride ID: {ride.id.slice(0, 8)}
</span>
</div>
<div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
<div className="min-w-0 flex-1">
<div className="flex flex-wrap items-center gap-2">
<h3 className="break-words text-lg font-extrabold text-slate-900">

                              {ride.from_location}
</h3>
<ArrowRight

                              className="shrink-0 text-blue-500"

                              size={18}

                            />
<h3 className="break-words text-lg font-extrabold text-slate-900">

                              {ride.to_location}
</h3>
</div>
<div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
<span className="flex items-center gap-1.5">
<CalendarDays

                                size={15}

                                className="text-blue-500"

                              />

                              {formatDate(ride.ride_date)}
</span>
<span className="flex items-center gap-1.5">
<Clock3 size={15} className="text-blue-500" />

                              {formatTime(ride.departure_time)}
</span>
<span className="flex items-center gap-1.5">

                              {ride.vehicle_type?.toLowerCase() === "bike" ? (
<Bike size={16} className="text-blue-500" />

                              ) : (
<CarFront size={16} className="text-blue-500" />

                              )}

                              {ride.vehicle_type || "Vehicle"}
</span>
</div>
</div>
<button

                          onClick={() =>

                            setExpandedRide(isExpanded ? null : ride.id)

                          }

                          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
>

                          {isExpanded ? "Hide Details" : "View Details"}

                          {isExpanded ? (
<ChevronUp size={17} />

                          ) : (
<ChevronDown size={17} />

                          )}
</button>
</div>
<div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
<div>
<p className="text-xs text-slate-400">

                            Seats Booked
</p>
<p className="mt-1 font-bold text-slate-900">

                            {bookedSeats}
</p>
</div>
<div>
<p className="text-xs text-slate-400">Seats Left</p>
<p className="mt-1 font-bold text-slate-900">

                            {ride.available_seats}
</p>
</div>
<div>
<p className="text-xs text-slate-400">Requests</p>
<p className="mt-1 font-bold text-slate-900">

                            {rideRequests.length}
</p>
</div>
</div>

                      {/* Cancelled Reason */}

                      {isCancelled && ride.cancellation_reason && (
<div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3">
<p className="flex items-center gap-2 text-sm font-semibold text-red-800">
<Ban size={16} />

                            Cancellation Reason
</p>
<p className="mt-1 text-sm text-red-700">

                            {ride.cancellation_reason}
</p>
</div>

                      )}

                      {/* Cancel Button */}

                      {isUpcoming && (
<div className="mt-4 border-t border-slate-100 pt-4">
<button

                            onClick={() => openCancelModal(ride.id)}

                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50"
>
<Ban size={16} />

                            Cancel Ride
</button>
<p className="mt-2 text-xs text-slate-400">

                            Passengers with approved or pending requests will

                            receive a cancellation notification.
</p>
</div>

                      )}
</div>

                    {/* Expanded Ride Details */}

                    {isExpanded && (
<div className="border-t border-slate-200 bg-slate-50 p-4 sm:p-5">
<h3 className="mb-4 text-lg font-extrabold text-slate-900">

                          Ride Details
</h3>
<div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
<div className="rounded-xl border border-slate-200 bg-white p-4">
<p className="text-xs font-medium text-slate-400">

                              From
</p>
<p className="mt-1 font-bold text-slate-800">

                              {ride.from_location}
</p>
</div>
<div className="rounded-xl border border-slate-200 bg-white p-4">
<p className="text-xs font-medium text-slate-400">

                              To
</p>
<p className="mt-1 font-bold text-slate-800">

                              {ride.to_location}
</p>
</div>
<div className="rounded-xl border border-slate-200 bg-white p-4">
<p className="text-xs font-medium text-slate-400">

                              Ride Date & Time
</p>
<p className="mt-1 font-bold text-slate-800">

                              {formatDate(ride.ride_date)}
</p>
<p className="mt-1 text-sm text-slate-500">

                              {formatTime(ride.departure_time)}
</p>
</div>
<div className="rounded-xl border border-slate-200 bg-white p-4">
<p className="text-xs font-medium text-slate-400">

                              Vehicle
</p>
<p className="mt-1 font-bold text-slate-800">

                              {ride.vehicle_type || "Not specified"}
</p>
</div>
<div className="rounded-xl border border-slate-200 bg-white p-4">
<p className="text-xs font-medium text-slate-400">

                              Contribution per seat
</p>
<p className="mt-1 flex items-center gap-1 font-bold text-slate-800">
<IndianRupee size={15} />

                              {Number(ride.price || 0).toLocaleString("en-IN")}
</p>
</div>
<div className="rounded-xl border border-slate-200 bg-white p-4">
<p className="text-xs font-medium text-slate-400">

                              Company
</p>
<p className="mt-1 font-bold text-slate-800">

                              {ride.company || "Not specified"}
</p>
</div>
</div>

                        {ride.notes && (
<div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
<p className="text-xs font-medium text-slate-400">

                              Additional Notes
</p>
<p className="mt-2 text-sm text-slate-700">

                              {ride.notes}
</p>
</div>

                        )}

                        {/* Passenger Requests */}
<div className="border-t border-slate-200 pt-5">
<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
<h3 className="text-lg font-extrabold text-slate-900">

                              Passenger Requests
</h3>
<span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">

                              {rideRequests.length} Requests
</span>
</div>

                          {rideRequests.length === 0 ? (
<div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
<Users

                                className="mx-auto mb-2 text-slate-400"

                                size={25}

                              />
<p className="text-sm font-medium text-slate-500">

                                No passenger requests for this ride yet.
</p>
</div>

                          ) : (
<div className="space-y-3">

                              {rideRequests.map((request) => (
<div

                                  key={request.id}

                                  className="rounded-xl border border-slate-200 bg-white p-4"
>
<div className="flex flex-wrap items-start justify-between gap-3">
<div>
<p className="font-bold text-slate-900">

                                        {request.passenger_name}
</p>
<p className="mt-1 text-sm text-slate-500">

                                        {request.seats_requested}{" "}

                                        {request.seats_requested === 1

                                          ? "seat"

                                          : "seats"}{" "}

                                        requested
</p>
</div>
<span

                                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(

                                        request.status

                                      )}`}
>

                                      {getStatusIcon(request.status)}

                                      {request.status}
</span>
</div>

                                  {request.status === "approved" &&

                                    !isCancelled && (
<div className="mt-3 border-t border-slate-100 pt-3">
<p className="mb-1 text-xs font-semibold text-emerald-700">

                                          Approved passenger contact
</p>

                                        {request.passenger_phone ? (
<a

                                            href={`tel:${request.passenger_phone}`}

                                            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
>
<Phone size={15} />

                                            {request.passenger_phone}
</a>

                                        ) : (
<p className="text-sm text-slate-500">

                                            Contact number not available.
</p>

                                        )}
</div>

                                    )}

                                  {isCancelled && (
<p className="mt-3 border-t border-slate-100 pt-3 text-xs text-red-600">

                                      This ride has been cancelled.
</p>

                                  )}

                                  {request.status === "pending" &&

                                    !isCancelled && (
<p className="mt-3 border-t border-slate-100 pt-3 text-xs text-amber-700">

                                        Contact details will be available after

                                        approval.
</p>

                                    )}
</div>

                              ))}
</div>

                          )}
</div>
</div>

                    )}
</article>

                );

              })}
</div>

          )}
</div>
</section>

      {/* Cancel Ride Modal */}

      {cancelRideId && selectedRide && (
<div

          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm"

          onClick={closeCancelModal}
>
<div

            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"

            onClick={(event) => event.stopPropagation()}
>
<div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-5 text-white">
<div className="flex items-start justify-between gap-3">
<div className="flex items-center gap-3">
<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
<Ban size={23} />
</div>
<div>
<h2 className="text-lg font-bold">

                      Cancel This Ride
</h2>
<p className="mt-0.5 text-xs text-blue-50">

                      Please tell passengers why.
</p>
</div>
</div>
<button

                  onClick={closeCancelModal}

                  disabled={cancelling}

                  className="rounded-lg p-1.5 text-white/90 transition hover:bg-white/20 disabled:opacity-50"

                  aria-label="Close cancellation popup"
>
<X size={20} />
</button>
</div>
</div>
<div className="p-5">
<div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
<p className="text-xs font-medium text-slate-500">

                  Your ride
</p>
<p className="mt-1 font-bold text-slate-900">

                  {selectedRide.from_location} → {selectedRide.to_location}
</p>
<p className="mt-1 text-xs text-slate-500">

                  {formatDate(selectedRide.ride_date)} ·{" "}

                  {formatTime(selectedRide.departure_time)}
</p>
</div>
<label

                htmlFor="cancel-reason"

                className="mb-2 block text-sm font-semibold text-slate-800"
>

                Reason for cancelling the ride
</label>
<textarea

                id="cancel-reason"

                value={cancelReason}

                onChange={(event) => {

                  setCancelReason(event.target.value);

                  setCancelError("");

                }}

                rows={4}

                maxLength={500}

                placeholder="Please explain why you need to cancel this ride..."

                disabled={cancelling}

                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"

              />
<div className="mt-1 flex justify-between gap-2">
<p className="text-xs text-slate-400">

                  This reason will be shared with passengers.
</p>
<span className="shrink-0 text-xs text-slate-400">

                  {cancelReason.length}/500
</span>
</div>

              {cancelError && (
<div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
<AlertCircle size={17} className="mt-0.5 shrink-0" />

                  {cancelError}
</div>

              )}
<div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
<button

                  onClick={closeCancelModal}

                  disabled={cancelling}

                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
>

                  Keep Ride
</button>
<button

                  onClick={handleCancelRide}

                  disabled={cancelling || !cancelReason.trim()}

                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
>

                  {cancelling ? (
<>
<RefreshCw size={16} className="animate-spin" />

                      Cancelling...
</>

                  ) : (
<>
<Ban size={16} />

                      Confirm Cancellation
</>

                  )}
</button>
</div>
<div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
<Info size={16} className="mt-0.5 shrink-0" />
<p>

                  Passengers who requested this ride will receive a

                  notification with your cancellation reason.
</p>
</div>
</div>
</div>
</div>

      )}
</UserPageLayout>

  );

}
 
