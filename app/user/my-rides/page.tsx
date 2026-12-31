"use client";

import { useCallback, useEffect, useState } from "react";

import UserPageLayout from "@/app/user/UserPageLayout";

import { supabase } from "@/lib/supabase";

import {

  MapPin,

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

      // Fetch rides offered by the logged-in user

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

      // Fetch requests related to these rides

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

  const getRideStatus = (date: string) => {

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const rideDate = new Date(date + "T00:00:00");

    return rideDate < today ? "Completed" : "Upcoming";

  };

  const getStatusStyle = (status: string) => {

    switch (status?.toLowerCase()) {

      case "approved":

        return "bg-green-50 text-green-700 border-green-200";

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

    (ride) => getRideStatus(ride.ride_date) === "Upcoming"

  ).length;

  const totalCompleted = rides.filter(

    (ride) => getRideStatus(ride.ride_date) === "Completed"

  ).length;

  const totalBookedSeats = rides.reduce(

    (total, ride) => total + getBookedSeats(ride.id),

    0

  );

  return (
<UserPageLayout>
<div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
<div className="mx-auto max-w-5xl">

          {/* Page Heading */}
<div className="mb-7 flex flex-wrap items-center justify-between gap-4">
<div>
<p className="mb-2 text-sm font-semibold text-blue-600">

                YOUR JOURNEYS
</p>
<h1 className="text-3xl font-extrabold tracking-tight text-slate-900">

                My Rides
</h1>
<p className="mt-2 text-sm text-slate-500">

                Manage and view the rides you have offered on OffiGO.
</p>
</div>
<button

              onClick={loadMyRides}

              disabled={loading}

              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
>
<RefreshCw

                size={16}

                className={loading ? "animate-spin" : ""}

              />

              Refresh
</button>
</div>

          {/* Summary Cards */}
<div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
<div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
<CarFront size={21} />
</div>
<p className="text-sm text-slate-500">Total Rides</p>
<p className="mt-1 text-2xl font-extrabold text-slate-900">

                {rides.length}
</p>
</div>
<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
<div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
<CalendarDays size={21} />
</div>
<p className="text-sm text-slate-500">Upcoming Rides</p>
<p className="mt-1 text-2xl font-extrabold text-slate-900">

                {totalUpcoming}
</p>
</div>
<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
<div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
<Users size={21} />
</div>
<p className="text-sm text-slate-500">Seats Booked</p>
<p className="mt-1 text-2xl font-extrabold text-slate-900">

                {totalBookedSeats}
</p>
</div>
</div>

          {/* Loading */}

          {loading && (
<div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
<RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" size={30} />
<p className="text-sm font-medium text-slate-500">

                Loading your rides...
</p>
</div>

          )}

          {/* Error */}

          {!loading && error && (
<div className="rounded-2xl border border-red-200 bg-red-50 p-5">
<div className="flex items-start gap-3">
<AlertCircle className="mt-0.5 text-red-600" size={20} />
<div>
<p className="font-semibold text-red-800">

                    Unable to load rides
</p>
<p className="mt-1 text-sm text-red-700">{error}</p>
<button

                    onClick={loadMyRides}

                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
>

                    Try Again
</button>
</div>
</div>
</div>

          )}

          {/* Empty State */}

          {!loading && !error && rides.length === 0 && (
<div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
<CarFront size={32} />
</div>
<h2 className="text-xl font-bold text-slate-900">

                No rides offered yet
</h2>
<p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">

                Your offered rides will appear here. Start sharing your daily

                commute with your work community.
</p>
<a

                href="/#offer"

                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
>

                Offer a Ride
<ArrowRight size={17} />
</a>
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

                  Select a ride to see its complete details and passenger requests.
</p>
</div>

              {rides.map((ride) => {

                const rideRequests = getRideRequests(ride.id);

                const bookedSeats = getBookedSeats(ride.id);

                const isExpanded = expandedRide === ride.id;

                const rideStatus = getRideStatus(ride.ride_date);

                return (
<div

                    key={ride.id}

                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200"
>

                    {/* Ride Summary */}
<div className="p-5 sm:p-6">
<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
<span

                          className={`rounded-full border px-3 py-1 text-xs font-bold ${

                            rideStatus === "Upcoming"

                              ? "border-green-200 bg-green-50 text-green-700"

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
<ArrowRight className="shrink-0 text-blue-500" size={19} />
<h3 className="break-words text-lg font-extrabold text-slate-900">

                              {ride.to_location}
</h3>
</div>
<div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
<span className="flex items-center gap-1.5">
<CalendarDays size={15} className="text-blue-500" />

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

                          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
>

                          {isExpanded ? "Hide Details" : "View Details"}

                          {isExpanded ? (
<ChevronUp size={17} />

                          ) : (
<ChevronDown size={17} />

                          )}
</button>
</div>
<div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
<div>
<p className="text-xs text-slate-400">Seats Booked</p>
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
<p className="text-xs text-slate-400">Requests Received</p>
<p className="mt-1 font-bold text-slate-900">

                            {rideRequests.length}
</p>
</div>
</div>
</div>

                    {/* Expanded Ride Details */}

                    {isExpanded && (
<div className="border-t border-slate-200 bg-slate-50 p-5 sm:p-6">
<h3 className="mb-4 text-lg font-extrabold text-slate-900">

                          Ride Details
</h3>
<div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
<p className="mt-1 font-bold text-slate-800">

                              ₹{Number(ride.price || 0).toLocaleString("en-IN")}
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
<span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">

                              {rideRequests.length} Requests
</span>
</div>

                          {rideRequests.length === 0 ? (
<div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
<Users className="mx-auto mb-2 text-slate-400" size={25} />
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

                                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(

                                        request.status

                                      )}`}
>

                                      {getStatusIcon(request.status)}

                                      {request.status}
</span>
</div>

                                  {request.status === "approved" && (
<div className="mt-3 border-t border-slate-100 pt-3">
<p className="mb-1 text-xs font-semibold text-green-700">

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

                                  {request.status === "pending" && (
<p className="mt-3 border-t border-slate-100 pt-3 text-xs text-amber-700">

                                      Contact details will be available after approval.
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

          )}
</div>
</div>
</UserPageLayout>

  );

}
 
