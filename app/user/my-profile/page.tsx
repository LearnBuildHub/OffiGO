"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { ChangeEvent, FormEvent } from "react";

import UserPageLayout from "@/app/user/UserPageLayout";

import { supabase } from "@/lib/supabase";

import {

  UserRound,

  Camera,

  Pencil,

  Mail,

  Phone,

  Building2,

  ShieldCheck,

  Save,

  RefreshCw,

  CheckCircle2,

  AlertCircle,

  BriefcaseBusiness,

  X,

  ImagePlus,

  LockKeyhole,

} from "lucide-react";

type Profile = {

  id: string;

  full_name: string;

  company_name: string;

  work_email: string;

  phone: string;

  email_verified: boolean;

  phone_verified: boolean;

  profile_picture_url: string | null;

  cover_picture_url: string | null;

  created_at: string;

};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function MyProfilePage() {

  const profileInputRef = useRef<HTMLInputElement>(null);

  const coverInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Profile | null>(null);

  const [loginEmail, setLoginEmail] = useState("");

  const [fullName, setFullName] = useState("");

  const [companyName, setCompanyName] = useState("");

  const [workEmail, setWorkEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [profileFile, setProfileFile] = useState<File | null>(null);

  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [profilePreview, setProfilePreview] = useState("");

  const [coverPreview, setCoverPreview] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  // Load profile

  const loadProfile = useCallback(async () => {

    setLoading(true);

    setError("");

    setSuccess("");

    try {

      const {

        data: { user },

        error: authError,

      } = await supabase.auth.getUser();

      if (authError || !user) {

        throw new Error("Please login to view your profile.");

      }

      setLoginEmail(user.email || "");

      const { data, error: profileError } = await supabase

        .from("profiles")

        .select("*")

        .eq("id", user.id)

        .maybeSingle();

      if (profileError) throw profileError;

      if (!data) {

        throw new Error("Your profile was not found.");

      }

      const userProfile = data as Profile;

      setProfile(userProfile);

      setFullName(userProfile.full_name || "");

      setCompanyName(userProfile.company_name || "");

      setWorkEmail(userProfile.work_email || "");

      setPhone(userProfile.phone || "");

      setProfilePreview(userProfile.profile_picture_url || "");

      setCoverPreview(userProfile.cover_picture_url || "");

      setProfileFile(null);

      setCoverFile(null);

    } catch (err: unknown) {

      console.error("Profile loading error:", err);

      setError(

        err instanceof Error

          ? err.message

          : "Unable to load your profile."

      );

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {

    loadProfile();

  }, [loadProfile]);

  // Clean up temporary image previews

  useEffect(() => {

    return () => {

      if (profilePreview.startsWith("blob:")) {

        URL.revokeObjectURL(profilePreview);

      }

      if (coverPreview.startsWith("blob:")) {

        URL.revokeObjectURL(coverPreview);

      }

    };

  }, [profilePreview, coverPreview]);

  // Validate and select image

  const handleImageChange = (

    event: ChangeEvent<HTMLInputElement>,

    type: "profile" | "cover"

  ) => {

    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    setSuccess("");

    const allowedTypes = [

      "image/jpeg",

      "image/png",

      "image/webp",

    ];

    if (!allowedTypes.includes(file.type)) {

      setError("Please select a JPG, PNG or WEBP image.");

      event.target.value = "";

      return;

    }

    if (file.size > MAX_FILE_SIZE) {

      setError("Image size must be less than 5 MB.");

      event.target.value = "";

      return;

    }

    const previewUrl = URL.createObjectURL(file);

    if (type === "profile") {

      setProfileFile(file);

      setProfilePreview(previewUrl);

    } else {

      setCoverFile(file);

      setCoverPreview(previewUrl);

    }

    event.target.value = "";

  };

  // Upload image to Supabase Storage

  const uploadImage = async (

    file: File,

    userId: string,

    imageType: "profile" | "cover"

  ) => {

    const extension =

      file.name.split(".").pop()?.toLowerCase() || "jpg";

    const filePath =

      `${userId}/${imageType}-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage

      .from("offigo-media")

      .upload(filePath, file, {

        cacheControl: "3600",

        upsert: false,

        contentType: file.type,

      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage

      .from("offigo-media")

      .getPublicUrl(filePath);

    return data.publicUrl;

  };

  // Save profile

  const handleSave = async (

    event: FormEvent<HTMLFormElement>

  ) => {

    event.preventDefault();

    setError("");

    setSuccess("");

    if (!fullName.trim()) {

      setError("Please enter your full name.");

      return;

    }

    if (!companyName.trim()) {

      setError("Please enter your company name.");

      return;

    }

    if (!workEmail.trim()) {

      setError("Please enter your work email.");

      return;

    }

    if (

      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())

    ) {

      setError("Please enter a valid work email.");

      return;

    }

    if (!/^[0-9+\-\s()]{10,15}$/.test(phone.trim())) {

      setError("Please enter a valid mobile number.");

      return;

    }

    setSaving(true);

    try {

      const {

        data: { user },

        error: authError,

      } = await supabase.auth.getUser();

      if (authError || !user || !profile) {

        throw new Error("Please login again and try.");

      }

      let newProfilePictureUrl =

        profile.profile_picture_url;

      let newCoverPictureUrl =

        profile.cover_picture_url;

      if (profileFile) {

        newProfilePictureUrl = await uploadImage(

          profileFile,
user.id,

          "profile"

        );

      }

      if (coverFile) {

        newCoverPictureUrl = await uploadImage(

          coverFile,
user.id,

          "cover"

        );

      }

      const workEmailChanged =

        workEmail.trim() !== (profile.work_email || "");

      const phoneChanged =

        phone.trim() !== (profile.phone || "");

      const updates = {

        full_name: fullName.trim(),

        company_name: companyName.trim(),

        work_email: workEmail.trim(),

        phone: phone.trim(),

        profile_picture_url: newProfilePictureUrl,

        cover_picture_url: newCoverPictureUrl,

        // Changed details require fresh verification

        email_verified: workEmailChanged

          ? false

          : profile.email_verified,

        phone_verified: phoneChanged

          ? false

          : profile.phone_verified,

      };

      const { data, error: updateError } = await supabase

        .from("profiles")

        .update(updates)

        .eq("id", user.id)

        .select("*")

        .single();

      if (updateError) throw updateError;

      const updatedProfile = data as Profile;

      setProfile(updatedProfile);

      setProfilePreview(

        updatedProfile.profile_picture_url || ""

      );

      setCoverPreview(

        updatedProfile.cover_picture_url || ""

      );

      setProfileFile(null);

      setCoverFile(null);

      setSuccess(

        "Your profile has been updated successfully!"

      );

    } catch (err: unknown) {

      console.error("Profile update error:", err);

      setError(

        err instanceof Error

          ? err.message

          : "Unable to save your profile. Please try again."

      );

    } finally {

      setSaving(false);

    }

  };

  const inputClass =

    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

  const labelClass =

    "mb-2 flex items-center gap-2 text-sm font-bold text-slate-700";

  // Individual verification badge

  const VerificationBadge = ({

    verified,

    label,

  }: {

    verified: boolean;

    label: string;

  }) => (
<span

      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${

        verified

          ? "bg-emerald-50 text-emerald-700"

          : "bg-amber-50 text-amber-700"

      }`}
>

      {verified ? (
<CheckCircle2 size={13} />

      ) : (
<AlertCircle size={13} />

      )}

      {verified

        ? `${label} Verified`

        : `${label} Not Verified`}
</span>

  );

  // Both email and phone must be verified

  const isOffigoVerified =

    Boolean(profile?.email_verified) &&

    Boolean(profile?.phone_verified);

  return (
<UserPageLayout>
<section className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
<div className="mx-auto max-w-5xl">

          {/* Page Heading */}
<div className="mb-7">
<p className="mb-2 text-sm font-semibold text-blue-600">

              YOUR OFFIGO ACCOUNT
</p>
<h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">

              My Profile
</h1>
<p className="mt-2 text-sm text-slate-500">

              Make your OffiGO profile yours. Update your photos

              and personal details.
</p>
</div>

          {/* Loading */}

          {loading ? (
<div className="rounded-2xl border border-slate-200 bg-white py-20 text-center shadow-sm">
<RefreshCw

                size={32}

                className="mx-auto mb-4 animate-spin text-blue-600"

              />
<p className="font-semibold text-slate-500">

                Loading your profile...
</p>
</div>

          ) : !profile ? (
<div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
<AlertCircle

                className="mx-auto mb-3 text-red-500"

                size={32}

              />
<p className="font-bold text-slate-800">

                Unable to load your profile
</p>
<p className="mt-2 text-sm text-red-600">

                {error}
</p>
<button

                onClick={loadProfile}

                className="mt-5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:shadow-md"
>

                Try Again
</button>
</div>

          ) : (
<form onSubmit={handleSave}>

              {/* COVER AND PROFILE CARD */}
<div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* Cover Image */}
<div className="group relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-[#071b3b] via-[#087bfa] to-[#08dcc5] sm:h-64">

                  {coverPreview && (
<img

                      src={coverPreview}

                      alt="Profile cover"

                      className="absolute inset-0 h-full w-full object-cover"

                    />

                  )}

                  {/* Overlay ensures cover text remains visible */}
<div className="absolute inset-0 bg-gradient-to-br from-[#020e23]/65 via-[#087bfa]/45 to-[#08dcc5]/35" />

                  {/* Decorative circles */}
<div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
<div className="pointer-events-none absolute -bottom-36 left-1/4 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

                  {/* Centered Cover Text */}
<div className="relative z-10 flex w-full flex-col items-center justify-center px-16 text-center text-white">
<p className="text-xs font-extrabold tracking-[0.25em] text-white/90 sm:text-sm">

                      OFFIGO COMMUNITY
</p>
<h2 className="mt-3 text-xl font-extrabold drop-shadow-md sm:text-3xl">

                      Better journeys. Together.
</h2>
</div>

                  {/* Edit Cover */}
<button

                    type="button"

                    onClick={() =>

                      coverInputRef.current?.click()

                    }

                    className="absolute right-4 top-4 z-20 flex items-center gap-2 rounded-full border border-white/30 bg-[#020e23]/70 px-4 py-2.5 text-xs font-bold text-white shadow-lg backdrop-blur-md transition hover:bg-[#020e23]/90"
>
<Camera size={16} />
<span className="hidden sm:inline">

                      Edit Cover
</span>
<Pencil size={13} />
</button>
<input

                    ref={coverInputRef}

                    type="file"

                    accept="image/jpeg,image/png,image/webp"

                    className="hidden"

                    onChange={(event) =>

                      handleImageChange(event, "cover")

                    }

                  />
</div>

                {/* Profile Information */}
<div className="relative px-5 pb-6 sm:px-8">
<div className="-mt-14 flex flex-col gap-4 sm:-mt-[68px] sm:flex-row sm:items-end sm:justify-between">

                    {/* Profile Photo */}
<div className="relative z-10 w-fit">
<div className="h-28 w-28 overflow-hidden rounded-full border-[5px] border-white bg-blue-50 shadow-lg sm:h-36 sm:w-36">

                        {profilePreview ? (
<img

                            src={profilePreview}

                            alt="Profile picture"

                            className="h-full w-full object-cover"

                          />

                        ) : (
<div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-100 to-cyan-100 text-blue-600">
<UserRound

                              size={58}

                              strokeWidth={1.5}

                            />
</div>

                        )}
</div>

                      {/* Profile Photo Pencil */}
<button

                        type="button"

                        onClick={() =>

                          profileInputRef.current?.click()

                        }

                        title="Change profile picture"

                        className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md transition hover:scale-105"
>
<Pencil size={16} />
</button>
<input

                        ref={profileInputRef}

                        type="file"

                        accept="image/jpeg,image/png,image/webp"

                        className="hidden"

                        onChange={(event) =>

                          handleImageChange(event, "profile")

                        }

                      />
</div>

                    {/* Verification Status */}
<div className="sm:mb-2">
<span

                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${

                          isOffigoVerified

                            ? "border border-emerald-100 bg-emerald-50 text-emerald-700"

                            : "border border-amber-100 bg-amber-50 text-amber-700"

                        }`}
>

                        {isOffigoVerified ? (
<ShieldCheck size={16} />

                        ) : (
<AlertCircle size={16} />

                        )}

                        {isOffigoVerified

                          ? "OffiGO Verified Member"

                          : "OffiGO Not Verified"}
</span>
</div>
</div>

                  {/* Name and Company */}
<div className="mt-4">
<h2 className="text-2xl font-extrabold text-slate-900">

                      {fullName || "Your Name"}
</h2>
<p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
<Building2 size={15} />

                      {companyName || "Your Company"}
</p>
<p className="mt-3 text-xs text-slate-400">

                      JPG, PNG or WEBP · Maximum image size 5 MB
</p>
</div>
</div>
</div>

              {/* Error Message */}

              {error && (
<div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
<AlertCircle

                    size={19}

                    className="mt-0.5 shrink-0"

                  />
<p>{error}</p>
<button

                    type="button"

                    onClick={() => setError("")}

                    className="ml-auto"
>
<X size={17} />
</button>
</div>

              )}

              {/* Success Message */}

              {success && (
<div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
<CheckCircle2

                    size={19}

                    className="shrink-0"

                  />

                  {success}
</div>

              )}

              {/* PERSONAL INFORMATION */}
<div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
<div className="mb-7 flex items-center justify-between">
<div>
<h2 className="text-xl font-extrabold text-slate-900">

                      Personal Information
</h2>
<p className="mt-1 text-sm text-slate-500">

                      Keep your account information up to date.
</p>
</div>
<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
<UserRound size={22} />
</div>
</div>
<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                  {/* Full Name */}
<div>
<label className={labelClass}>
<UserRound

                        size={16}

                        className="text-blue-600"

                      />

                      Full Name
</label>
<input

                      type="text"

                      value={fullName}

                      onChange={(e) =>

                        setFullName(e.target.value)

                      }

                      placeholder="Enter your full name"

                      className={inputClass}

                      required

                    />
</div>

                  {/* Login Email */}
<div>
<label className={labelClass}>
<LockKeyhole

                        size={16}

                        className="text-blue-600"

                      />

                      Login Email
</label>
<input

                      type="email"

                      value={loginEmail}

                      disabled

                      className={`${inputClass} cursor-not-allowed bg-slate-100 text-slate-500`}

                    />
<p className="mt-2 text-xs text-slate-400">

                      Your account login email is read-only here.
</p>
</div>

                  {/* Work Email */}
<div>
<label className={labelClass}>
<BriefcaseBusiness

                        size={16}

                        className="text-blue-600"

                      />

                      Work Email
</label>
<input

                      type="email"

                      value={workEmail}

                      onChange={(e) =>

                        setWorkEmail(e.target.value)

                      }

                      placeholder="your.name@company.com"

                      className={inputClass}

                      required

                    />
<div className="mt-2">
<VerificationBadge

                        verified={profile.email_verified}

                        label="Email"

                      />
</div>
</div>

                  {/* Mobile Number */}
<div>
<label className={labelClass}>
<Phone

                        size={16}

                        className="text-blue-600"

                      />

                      Mobile Number
</label>
<input

                      type="tel"

                      value={phone}

                      onChange={(e) =>

                        setPhone(e.target.value)

                      }

                      placeholder="Enter mobile number"

                      className={inputClass}

                      required

                    />
<div className="mt-2">
<VerificationBadge

                        verified={profile.phone_verified}

                        label="Phone"

                      />
</div>
</div>

                  {/* Company */}
<div className="sm:col-span-2">
<label className={labelClass}>
<Building2

                        size={16}

                        className="text-blue-600"

                      />

                      Company Name
</label>
<input

                      type="text"

                      value={companyName}

                      onChange={(e) =>

                        setCompanyName(e.target.value)

                      }

                      placeholder="Enter your company name"

                      className={inputClass}

                      required

                    />
</div>
</div>
</div>

              {/* PROFILE PHOTO INFO */}
<div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
<div className="flex items-start gap-3">
<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
<ImagePlus size={20} />
</div>
<div>
<p className="font-bold text-blue-900">

                      Make your profile stand out
</p>
<p className="mt-1 text-sm leading-relaxed text-blue-700">

                      Add a clear profile picture and a beautiful

                      cover image so your OffiGO community can

                      recognise you.
</p>
</div>
</div>
</div>

              {/* SAVE ACTIONS */}
<div className="mb-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
<button

                  type="button"

                  onClick={loadProfile}

                  disabled={saving}

                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
>
<RefreshCw size={16} />

                  Reset Changes
</button>
<button

                  type="submit"

                  disabled={saving}

                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
>

                  {saving ? (
<>
<RefreshCw

                        size={17}

                        className="animate-spin"

                      />

                      Saving Profile...
</>

                  ) : (
<>
<Save size={17} />

                      Save Changes
</>

                  )}
</button>
</div>
</form>

          )}
</div>
</section>
</UserPageLayout>

  );

}
 
