"use client";

import { useCallback, useEffect, useState } from "react";

import UserPageLayout from "@/app/user/UserPageLayout";

import { supabase } from "@/lib/supabase";

import {

  CalendarDays,

  Clock3,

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

  ShieldCheck,

  Route,

  IndianRupee,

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

  status?: string;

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

  const [cancelRide, setCancelRide] = useState<Ride | null>(null);

  const [cancelReason, setCancelReason] = useState("");

  const [cancelling, setCancelling] = useState(false);

  const [cancelError, setCancelError] = useState("");

  const [successMessage, setSuccessMessage] = useState("");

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

      if (!myRides.length) {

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

    } catch (err: any) {

      console.error("My Rides Error:", err);

      setError(err?.message || "Unable to load your rides. Please try again.");

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    loadMyRides();

  }, [loadMyRides]);

  const getRideRequests = (rideId: string) =>

    requests.filter((request) => request.ride_id === rideId);

  const getBookedSeats = (rideId: string) =>

    getRideRequests(rideId)

      .filter((request) => request.status === "approved")

      .reduce(

        (total, request) => total + Number(request.seats_requested || 0),

        0

      );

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

    return new Date(ride.ride_date + "T00:00:00") < today

      ? "Completed"

      : "Upcoming";

  };

  const getStatusStyle = (status: string) => {

    switch (status?.toLowerCase()) {

      case "approved":

        return "border-teal-200 bg-teal-50 text-teal-700";

      case "rejected":

        return "border-red-200 bg-red-50 text-red-700";

      default:

        return "border-orange-200 bg-orange-50 text-orange-700";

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

  const openCancelPopup = (ride: Ride) => {

    setCancelRide(ride);

    setCancelReason("");

    setCancelError("");

  };

  const closeCancelPopup = () => {

    if (cancelling) return;

    setCancelRide(null);

    setCancelReason("");

    setCancelError("");

  };

  const handleCancelRide = async () => {

    if (!cancelRide) return;

    const reason = cancelReason.trim();

    if (!reason) {

      setCancelError("Please enter a reason for cancelling this ride.");

      return;

    }

    if (reason.length < 5) {

      setCancelError("Please enter at least 5 characters.");

      return;

    }

    setCancelling(true);

    setCancelError("");

    try {

      const { data, error: rpcError } = await supabase.rpc(

        "cancel_offigo_ride",

        {

          p_ride_id: cancelRide.id,

          p_reason: reason,

        }

      );

      if (rpcError) throw rpcError;

      if (!data) {

        throw new Error(

          "This ride could not be cancelled. It may already be cancelled."

        );

      }

      setRides((current) =>

        current.map((ride) =>
ride.id === cancelRide.id

            ? {

                ...ride,

                status: "cancelled",

                cancellation_reason: reason,

                cancelled_at: new Date().toISOString(),

              }

            : ride

        )

      );

      setSuccessMessage(

        "Ride cancelled successfully. Passenger notifications have been created."

      );

      setCancelRide(null);

      setCancelReason("");

      await loadMyRides();

    } catch (err: any) {

      console.error("Cancel Ride Error:", err);

      setCancelError(

        err?.message || "Unable to cancel this ride. Please try again."

      );

    } finally {

      setCancelling(false);

    }

  };

  const totalUpcoming = rides.filter(

    (ride) => getRideStatus(ride) === "Upcoming"

  ).length;

  const totalCompleted = rides.filter(

    (ride) => getRideStatus(ride) === "Completed"

  ).length;

  const totalBookedSeats = rides.reduce(

    (total, ride) => total + getBookedSeats(ride.id),

    0

  );

  const summaryCards = [

    {

      title: "Total Rides",

      value: rides.length,

      icon: <CarFront size={22} />,

      accent: "bg-blue-50 text-[#087bfa]",

      line: "bg-[#087bfa]",

    },

    {

      title: "Upcoming Rides",

      value: totalUpcoming,

      icon: <CalendarDays size={22} />,

      accent: "bg-teal-50 text-teal-600",

      line: "bg-[#08dcc5]",

    },

    {

      title: "Seats Booked",

      value: totalBookedSeats,

      icon: <Users size={22} />,

      accent: "bg-orange-50 text-orange-500",

      line: "bg-[#ff941a]",

    },

  ];

  return (
<UserPageLayout>
<div

        className="min-h-screen px-4 py-9 sm:px-6 lg:px-8"

        style={{

          background:

            "linear-gradient(180deg, #f3f8ff 0%, #f8fafc 250px, #f8fafc 100%)",

          fontFamily: "'DM Sans', sans-serif",

        }}
>
<div className="mx-auto max-w-5xl">

          {/* Page Heading */}
<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
<div>
<div className="mb-2 flex items-center gap-2">
<span className="h-1.5 w-7 rounded-full bg-[#08dcc5]" />
<p className="text-xs font-extrabold tracking-[0.16em] text-[#087bfa]">

                  YOUR JOURNEYS
</p>
</div>
<h1

                className="text-3xl font-extrabold tracking-tight text-[#020e23] sm:text-4xl"

                style={{ fontFamily: "'Manrope', sans-serif" }}
>

                My Rides
</h1>
<p className="mt-2 text-sm text-slate-500">

                Manage and view the rides you have offered on OffiGO.
</p>
</div>
<button

              onClick={loadMyRides}

              disabled={loading}

              className="flex items-center gap-2 rounded-xl border border-[#dbe7f5] bg-white px-5 py-3 text-sm font-bold text-[#020e23] shadow-sm transition-all duration-200 hover:border-[#087bfa] hover:bg-blue-50 hover:text-[#087bfa] disabled:cursor-not-allowed disabled:opacity-50"
>
<RefreshCw

                size={16}

                className={loading ? "animate-spin" : ""}

              />

              Refresh
</button>
</div>

          {/* Success Message */}

          {successMessage && (
<div className="mb-6 flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4">
<CheckCircle2

                size={21}

                className="mt-0.5 shrink-0 text-teal-600"

              />
<div className="flex-1">
<p className="text-sm font-bold text-teal-800">

                  {successMessage}
</p>
</div>
<button

                onClick={() => setSuccessMessage("")}

                className="rounded-lg p-1 text-teal-700 hover:bg-teal-100"
>
<X size={17} />
</button>
</div>

          )}

          {/* Summary Cards */}
<div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

            {summaryCards.map((card) => (
<div

                key={card.title}

                className="group relative overflow-hidden rounded-2xl border border-[#e2eaf4] bg-white p-5 shadow-[0_4px_20px_rgba(2,14,35,0.035)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(2,14,35,0.08)]"
>
<div

                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}
>

                  {card.icon}
</div>
<p className="text-sm font-medium text-slate-500">

                  {card.title}
</p>
<p

                  className="mt-1 text-3xl font-extrabold text-[#020e23]"

                  style={{ fontFamily: "'Manrope', sans-serif" }}
>

                  {card.value}
</p>
<div className="absolute bottom-0 left-0 h-1 w-full bg-slate-100">
<div className={`h-full w-1/3 ${card.line}`} />
</div>
</div>

            ))}
</div>

          {/* Loading */}

          {loading && (
<div className="rounded-2xl border border-[#e2eaf4] bg-white py-16 text-center shadow-sm">
<RefreshCw

                className="mx-auto mb-4 animate-spin text-[#087bfa]"

                size={32}

              />
<p className="text-sm font-semibold text-[#020e23]">

                Loading your rides...
</p>
<p className="mt-1 text-xs text-slate-400">

                Please wait a moment.
</p>
</div>

          )}

          {/* Error */}

          {!loading && error && (
<div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
<div className="flex items-start gap-3">
<AlertCircle className="mt-0.5 text-red-600" size={22} />
<div>
<p className="font-bold text-[#020e23]">

                    Unable to load rides
</p>
<p className="mt-1 text-sm text-slate-500">{error}</p>
<button

                    onClick={loadMyRides}

                    className="mt-4 rounded-xl bg-[#087bfa] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0068dc]"
>

                    Try Again
</button>
</div>
</div>
</div>

          )}

          {/* Empty State */}

          {!loading && !error && rides.length === 0 && (
<div className="overflow-hidden rounded-2xl border border-[#e2eaf4] bg-white shadow-[0_5px_25px_rgba(2,14,35,0.04)]">
<div className="h-1.5 bg-gradient-to-r from-[#087bfa] via-[#08dcc5] to-[#ff941a]" />
<div className="px-5 py-16 text-center">
<div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#eef6ff] text-[#087bfa]">
<CarFront size={38} />
</div>
<h2

                  className="text-xl font-extrabold text-[#020e23]"

                  style={{ fontFamily: "'Manrope', sans-serif" }}
>

                  No rides offered yet
</h2>
<p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">

                  Your offered rides will appear here. Start sharing your daily

                  commute with your work community.
</p>
<a

                  href="/#offer"

                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#087bfa] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_5px_14px_rgba(8,123,250,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0068dc] hover:shadow-lg"
>
<CarFront size={18} />

                  Offer a Ride
<ArrowRight size={17} />
</a>
</div>
</div>

          )}

          {/* Ride List */}

          {!loading && !error && rides.length > 0 && (
<div>
<div className="mb-5 flex flex-wrap items-end justify-between gap-3">
<div>
<h2

                    className="text-xl font-extrabold text-[#020e23]"

                    style={{ fontFamily: "'Manrope', sans-serif" }}
>

                    Your Offered Rides
</h2>
<p className="mt-1 text-sm text-slate-500">

                    Select a ride to see its complete details and passenger

                    requests.
</p>
</div>
<span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#087bfa]">

                  {rides.length} {rides.length === 1 ? "Ride" : "Rides"}
</span>
</div>
<div className="space-y-5">

                {rides.map((ride) => {

                  const rideRequests = getRideRequests(ride.id);

                  const bookedSeats = getBookedSeats(ride.id);

                  const isExpanded = expandedRide === ride.id;

                  const rideStatus = getRideStatus(ride);

                  const isCancelled = rideStatus === "Cancelled";

                  return (
<div

                      key={ride.id}

                      className="overflow-hidden rounded-2xl border border-[#e2eaf4] bg-white shadow-[0_4px_20px_rgba(2,14,35,0.035)] transition-all duration-200 hover:border-[#b9d8fa] hover:shadow-[0_9px_25px_rgba(2,14,35,0.07)]"
>

                      {/* Ride Summary */}
<div className="p-5 sm:p-6">
<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
<span

                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold ${

                              rideStatus === "Upcoming"

                                ? "border-teal-200 bg-teal-50 text-teal-700"

                                : rideStatus === "Cancelled"

                                ? "border-red-200 bg-red-50 text-red-700"

                                : "border-slate-200 bg-slate-100 text-slate-600"

                            }`}
>

                            {rideStatus === "Upcoming" && (
<CheckCircle2 size={13} />

                            )}

                            {rideStatus === "Cancelled" && (
<XCircle size={13} />

                            )}

                            {rideStatus === "Completed" && (
<CheckCircle2 size={13} />

                            )}

                            {rideStatus}
</span>
<span className="text-xs font-semibold text-slate-400">

                            Ride ID: {ride.id.slice(0, 8)}
</span>
</div>

                        {/* Route */}
<div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
<div className="min-w-0 flex-1">
<div className="flex flex-wrap items-center gap-2">
<h3 className="break-words text-lg font-extrabold text-[#020e23]">

                                {ride.from_location}
</h3>
<ArrowRight

                                size={19}

                                className="shrink-0 text-[#087bfa]"

                              />
<h3 className="break-words text-lg font-extrabold text-[#020e23]">

                                {ride.to_location}
</h3>
</div>
<div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
<span className="flex items-center gap-1.5">
<CalendarDays

                                  size={15}

                                  className="text-[#087bfa]"

                                />

                                {formatDate(ride.ride_date)}
</span>
<span className="flex items-center gap-1.5">
<Clock3

                                  size={15}

                                  className="text-[#087bfa]"

                                />

                                {formatTime(ride.departure_time)}
</span>
<span className="flex items-center gap-1.5">

                                {ride.vehicle_type?.toLowerCase() === "bike" ? (
<Bike

                                    size={16}

                                    className="text-[#087bfa]"

                                  />

                                ) : (
<CarFront

                                    size={16}

                                    className="text-[#087bfa]"

                                  />

                                )}

                                {ride.vehicle_type || "Vehicle"}
</span>
</div>
</div>
<button

                            onClick={() =>

                              setExpandedRide(isExpanded ? null : ride.id)

                            }

                            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#020e23] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#087bfa]"
>

                            {isExpanded ? "Hide Details" : "View Details"}

                            {isExpanded ? (
<ChevronUp size={17} />

                            ) : (
<ChevronDown size={17} />

                            )}
</button>
</div>

                        {/* Ride Statistics */}
<div className="grid grid-cols-3 gap-2 border-t border-[#edf1f7] pt-4 sm:gap-5">
<div>
<p className="text-xs font-medium text-slate-400">

                              Seats Booked
</p>
<p className="mt-1 text-lg font-extrabold text-[#020e23]">

                              {bookedSeats}
</p>
</div>
<div>
<p className="text-xs font-medium text-slate-400">

                              Seats Left
</p>
<p className="mt-1 text-lg font-extrabold text-[#087bfa]">

                              {ride.available_seats}
</p>
</div>
<div>
<p className="text-xs font-medium text-slate-400">

                              Requests
</p>
<p className="mt-1 text-lg font-extrabold text-[#020e23]">

                              {rideRequests.length}
</p>
</div>
</div>
</div>

                      {/* Expanded Details */}

                      {isExpanded && (
<div className="border-t border-[#e5edf6] bg-[#f7faff] p-5 sm:p-6">
<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
<div>
<p className="text-xs font-extrabold tracking-wider text-[#087bfa]">

                                RIDE INFORMATION
</p>
<h3 className="mt-1 text-lg font-extrabold text-[#020e23]">

                                Complete Ride Details
</h3>
</div>

                            {!isCancelled && rideStatus === "Upcoming" && (
<button

                                onClick={() => openCancelPopup(ride)}

                                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 shadow-sm transition hover:border-red-400 hover:bg-red-50"
>
<Ban size={16} />

                                Cancel Ride
</button>

                            )}
</div>

                          {isCancelled && (
<div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4">
<div className="flex items-start gap-3">
<XCircle

                                  className="mt-0.5 shrink-0 text-red-600"

                                  size={21}

                                />
<div>
<p className="font-extrabold text-red-800">

                                    This ride has been cancelled
</p>

                                  {ride.cancellation_reason && (
<p className="mt-2 text-sm leading-6 text-red-700">
<strong>Reason:</strong>{" "}

                                      {ride.cancellation_reason}
</p>

                                  )}
</div>
</div>
</div>

                          )}

                          {/* Detail Cards */}
<div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
<div className="rounded-xl border border-[#e3ebf5] bg-white p-4">
<div className="flex items-center gap-2 text-xs font-bold text-slate-400">
<Route size={15} className="text-[#087bfa]" />

                                FROM
</div>
<p className="mt-2 font-extrabold text-[#020e23]">

                                {ride.from_location}
</p>
</div>
<div className="rounded-xl border border-[#e3ebf5] bg-white p-4">
<div className="flex items-center gap-2 text-xs font-bold text-slate-400">
<MapPinFallback />

                                TO
</div>
<p className="mt-2 font-extrabold text-[#020e23]">

                                {ride.to_location}
</p>
</div>
<div className="rounded-xl border border-[#e3ebf5] bg-white p-4">
<div className="flex items-center gap-2 text-xs font-bold text-slate-400">
<CalendarDays

                                  size={15}

                                  className="text-[#087bfa]"

                                />

                                RIDE DATE & TIME
</div>
<p className="mt-2 font-extrabold text-[#020e23]">

                                {formatDate(ride.ride_date)}
</p>
<p className="mt-1 text-sm text-slate-500">

                                {formatTime(ride.departure_time)}
</p>
</div>
<div className="rounded-xl border border-[#e3ebf5] bg-white p-4">
<div className="flex items-center gap-2 text-xs font-bold text-slate-400">
<CarFront

                                  size={15}

                                  className="text-[#087bfa]"

                                />

                                VEHICLE
</div>
<p className="mt-2 font-extrabold capitalize text-[#020e23]">

                                {ride.vehicle_type || "Not specified"}
</p>
</div>
<div className="rounded-xl border border-[#e3ebf5] bg-white p-4">
<div className="flex items-center gap-2 text-xs font-bold text-slate-400">
<IndianRupee

                                  size={15}

                                  className="text-[#ff941a]"

                                />

                                CONTRIBUTION PER SEAT
</div>
<p className="mt-2 font-extrabold text-[#020e23]">

                                ₹

                                {Number(ride.price || 0).toLocaleString(

                                  "en-IN"

                                )}
</p>
</div>
<div className="rounded-xl border border-[#e3ebf5] bg-white p-4">
<div className="flex items-center gap-2 text-xs font-bold text-slate-400">
<ShieldCheck

                                  size={15}

                                  className="text-teal-600"

                                />

                                COMPANY
</div>
<p className="mt-2 font-extrabold text-[#020e23]">

                                {ride.company || "Not specified"}
</p>
</div>
</div>

                          {ride.notes && (
<div className="mb-6 rounded-xl border border-[#e3ebf5] bg-white p-4">
<p className="text-xs font-extrabold tracking-wider text-slate-400">

                                ADDITIONAL NOTES
</p>
<p className="mt-2 text-sm leading-6 text-[#10213c]">

                                {ride.notes}
</p>
</div>

                          )}

                          {/* Passenger Requests */}
<div className="border-t border-[#e3ebf5] pt-5">
<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
<div>
<h3 className="text-lg font-extrabold text-[#020e23]">

                                  Passenger Requests
</h3>
<p className="mt-1 text-xs text-slate-500">

                                  People who requested to join your ride.
</p>
</div>
<span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-[#087bfa]">

                                {rideRequests.length} Requests
</span>
</div>

                            {rideRequests.length === 0 ? (
<div className="rounded-xl border border-dashed border-[#cbd9e9] bg-white p-7 text-center">
<Users

                                  className="mx-auto mb-3 text-[#087bfa]"

                                  size={27}

                                />
<p className="text-sm font-semibold text-[#020e23]">

                                  No passenger requests yet
</p>
<p className="mt-1 text-xs text-slate-400">

                                  Passenger requests will appear here.
</p>
</div>

                            ) : (
<div className="space-y-3">

                                {rideRequests.map((request) => (
<div

                                    key={request.id}

                                    className="rounded-xl border border-[#e3ebf5] bg-white p-4"
>
<div className="flex flex-wrap items-start justify-between gap-3">
<div>
<p className="font-extrabold text-[#020e23]">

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

                                        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(

                                          request.status

                                        )}`}
>

                                        {getStatusIcon(request.status)}

                                        {request.status}
</span>
</div>

                                    {request.status === "approved" && (
<div className="mt-3 border-t border-[#edf1f7] pt-3">
<p className="mb-2 text-xs font-bold text-teal-700">

                                          APPROVED PASSENGER CONTACT
</p>

                                        {request.passenger_phone ? (
<a

                                            href={`tel:${request.passenger_phone}`}

                                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-[#087bfa] transition hover:bg-blue-100"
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

                                    {request.status === "pending" && (
<p className="mt-3 border-t border-[#edf1f7] pt-3 text-xs font-medium text-orange-600">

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
</div>

                  );

                })}
</div>
</div>

          )}
</div>
</div>

      {/* Cancel Ride Modal */}

      {cancelRide && (
<div

          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020e23]/75 px-4 py-6 backdrop-blur-sm"

          onClick={closeCancelPopup}
>
<div

            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e3ebf5] bg-white shadow-2xl"

            onClick={(e) => e.stopPropagation()}
>

            {/* Modal Brand Header */}
<div className="relative overflow-hidden bg-[#020e23] px-5 py-5">
<div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[20px] border-[#087bfa]/20" />
<div className="absolute -bottom-12 right-20 h-28 w-28 rounded-full bg-[#08dcc5]/10" />
<div className="relative flex items-center justify-between">
<div className="flex items-center gap-3">
<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
<Ban size={22} />
</div>
<div>
<h2

                      className="text-lg font-extrabold text-white"

                      style={{ fontFamily: "'Manrope', sans-serif" }}
>

                      Cancel This Ride?
</h2>
<p className="mt-0.5 text-xs text-slate-300">

                      Passenger notification will be sent.
</p>
</div>
</div>
<button

                  onClick={closeCancelPopup}

                  disabled={cancelling}

                  className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
>
<X size={20} />
</button>
</div>
</div>
<div className="p-5 sm:p-6">

              {/* Ride Preview */}
<div className="mb-4 rounded-xl border border-[#e3ebf5] bg-[#f5f9ff] p-4">
<p className="mb-2 text-[11px] font-extrabold tracking-wider text-[#087bfa]">

                  SELECTED RIDE
</p>
<p className="font-extrabold text-[#020e23]">

                  {cancelRide.from_location}
</p>
<div className="my-1 flex items-center gap-2 text-slate-400">
<div className="h-px w-5 bg-[#08dcc5]" />
<ArrowRight size={15} className="text-[#087bfa]" />
</div>
<p className="font-extrabold text-[#020e23]">

                  {cancelRide.to_location}
</p>
<div className="mt-3 flex flex-wrap gap-3 border-t border-[#e3ebf5] pt-3 text-xs font-medium text-slate-500">
<span className="flex items-center gap-1.5">
<CalendarDays size={14} className="text-[#087bfa]" />

                    {formatDate(cancelRide.ride_date)}
</span>
<span className="flex items-center gap-1.5">
<Clock3 size={14} className="text-[#087bfa]" />

                    {formatTime(cancelRide.departure_time)}
</span>
</div>
</div>

              {/* Warning */}
<div className="mb-5 flex items-start gap-2.5 rounded-xl border border-orange-200 bg-orange-50 p-3">
<AlertCircle

                  size={18}

                  className="mt-0.5 shrink-0 text-[#ff941a]"

                />
<p className="text-xs leading-5 text-orange-800">

                  All passengers with pending or approved requests will be

                  notified about this cancellation along with your reason.
</p>
</div>

              {/* Reason */}
<label className="mb-2 block text-sm font-extrabold text-[#020e23]">

                Reason for cancelling this ride
<span className="ml-1 text-red-500">*</span>
</label>
<textarea

                value={cancelReason}

                onChange={(e) => {

                  setCancelReason(e.target.value);

                  setCancelError("");

                }}

                rows={4}

                maxLength={500}

                disabled={cancelling}

                placeholder="Please explain why you need to cancel this ride..."

                className="w-full resize-none rounded-xl border border-[#dbe5f0] bg-white p-3.5 text-sm text-[#10213c] outline-none transition placeholder:text-slate-400 focus:border-[#087bfa] focus:ring-4 focus:ring-[#087bfa]/10 disabled:bg-slate-50"

              />
<div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
<span>Minimum 5 characters required</span>
<span>{cancelReason.length}/500</span>
</div>

              {cancelError && (
<div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
<AlertCircle

                    size={16}

                    className="mt-0.5 shrink-0 text-red-600"

                  />
<p className="text-xs font-semibold text-red-700">

                    {cancelError}
</p>
</div>

              )}

              {/* Modal Actions */}
<div className="mt-6 grid grid-cols-2 gap-3">
<button

                  onClick={closeCancelPopup}

                  disabled={cancelling}

                  className="rounded-xl border border-[#dbe5f0] bg-white px-3 py-3 text-sm font-extrabold text-[#020e23] transition hover:border-[#087bfa] hover:bg-blue-50 disabled:opacity-50"
>

                  Go Back
</button>
<button

                  onClick={handleCancelRide}

                  disabled={cancelling || !cancelReason.trim()}

                  className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-3 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
>

                  {cancelling ? (
<>
<RefreshCw size={16} className="animate-spin" />

                      Cancelling
</>

                  ) : (
<>
<Ban size={16} />

                      Confirm Cancel
</>

                  )}
</button>
</div>
<p className="mt-4 text-center text-[11px] text-slate-400">

                OffiGO · Same Office. Same Route. Better Together.
</p>
</div>
</div>
</div>

      )}
</UserPageLayout>

  );

}

function MapPinFallback() {

  return <Route size={15} className="text-[#08dcc5]" />;

}
 
