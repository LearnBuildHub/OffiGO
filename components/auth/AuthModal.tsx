"use client";

import { useState } from "react";
console.log("AUTH MODAL COMPONENT LOADED");
 
import {

  X,

  Mail,

  Phone,

  UserRound,

  Building2,

  ShieldCheck,

} from "lucide-react";

type AuthModalProps = {

  onClose: () => void;

  onSendOTP: (phone: string) => Promise<boolean>;

  onVerifyOTP: (phone: string, otp: string) => Promise<boolean>;

  onSignup: (data: {

    fullName: string;

    company: string;

    email: string;

    phone: string;

  }) => void;

};

export default function AuthModal({

  onClose,

  onSendOTP,

  onVerifyOTP,

  onSignup,

}: AuthModalProps) {

  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const [fullName, setFullName] = useState("");

  const [company, setCompany] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [otp, setOtp] = useState("");

  const [otpSent, setOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {

    setLoading(true);

    try {

      const success = await onSendOTP(phone);

      if (success) setOtpSent(true);

    } finally {

      setLoading(false);

    }

  };

  const handleVerifyOTP = async () => {

    setLoading(true);

    try {

      await onVerifyOTP(phone, otp);

    } finally {

      setLoading(false);

    }

  };

  const handleSignup = () => {

    if (!fullName.trim() || !company.trim() || !email.trim()) {

      alert("Please fill in all details.");

      return;

    }

    if (!/^[6-9]\d{9}$/.test(phone)) {

      alert("Please enter a valid mobile number.");

      return;

    }

    onSignup({ fullName, company, email, phone });

  };
console.log("AUTH MODAL RENDERING");
 
  return (
<div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4">
<div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
<button

          type="button"

          onClick={onClose}

          className="absolute right-4 top-4 z-10 rounded-full p-2 text-gray-500 hover:bg-gray-100"
>
<X size={20} />
</button>
<div className="bg-[#071b38] px-6 pb-6 pt-8 text-white">
<div className="mb-3 flex items-center gap-2">
<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500">
<ShieldCheck size={23} />
</div>
<span className="text-xl font-bold">OffiGO</span>
</div>
<h2 className="text-2xl font-bold">

            {mode === "signin"

              ? otpSent

                ? "Verify your mobile number"

                : "Welcome Back!"

              : "Join OffiGO"}
</h2>
<p className="mt-2 text-sm text-blue-100">

            {mode === "signin"

              ? otpSent

                ? `Enter the OTP sent to +91 ${phone}`

                : "Sign in with your registered mobile number."

              : "Connect with verified professionals from your workplace."}
</p>
</div>
<div className="p-6">
<div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1">
<button

              type="button"

              onClick={() => {

                setMode("signin");

                setOtpSent(false);

                setOtp("");

              }}

              className={`rounded-lg py-2.5 text-sm font-semibold ${

                mode === "signin"

                  ? "bg-white text-blue-700 shadow"

                  : "text-gray-500"

              }`}
>

              Sign In
</button>
<button

              type="button"

              onClick={() => {

                setMode("signup");

                setOtpSent(false);

                setOtp("");

              }}

              className={`rounded-lg py-2.5 text-sm font-semibold ${

                mode === "signup"

                  ? "bg-white text-blue-700 shadow"

                  : "text-gray-500"

              }`}
>

              Sign Up
</button>
</div>

          {mode === "signup" ? (
<div className="space-y-4">
<div>
<label className="mb-1.5 block text-sm font-medium text-gray-700">

                  Full Name
</label>
<div className="relative">
<UserRound className="absolute left-3 top-3 text-gray-400" size={19} />
<input

                    value={fullName}

                    onChange={(e) => setFullName(e.target.value)}

                    placeholder="Enter your full name"

                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"

                  />
</div>
</div>
<div>
<label className="mb-1.5 block text-sm font-medium text-gray-700">

                  Company Name
</label>
<div className="relative">
<Building2 className="absolute left-3 top-3 text-gray-400" size={19} />
<input

                    value={company}

                    onChange={(e) => setCompany(e.target.value)}

                    placeholder="e.g. Capgemini, Infosys"

                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"

                  />
</div>
</div>
<div>
<label className="mb-1.5 block text-sm font-medium text-gray-700">

                  Official Work Email
</label>
<div className="relative">
<Mail className="absolute left-3 top-3 text-gray-400" size={19} />
<input

                    type="email"

                    value={email}

                    onChange={(e) => setEmail(e.target.value)}

                    placeholder="name@company.com"

                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"

                  />
</div>
</div>
<div>
<label className="mb-1.5 block text-sm font-medium text-gray-700">

                  Mobile Number
</label>
<div className="relative">
<Phone className="absolute left-3 top-3 text-gray-400" size={19} />
<span className="absolute left-10 top-3 text-sm text-gray-500">

                    +91
</span>
<input

                    type="tel"

                    maxLength={10}

                    value={phone}

                    onChange={(e) =>

                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))

                    }

                    placeholder="10-digit mobile number"

                    className="w-full rounded-xl border border-gray-200 py-3 pl-[4.5rem] pr-3 text-sm outline-none focus:border-blue-500"

                  />
</div>
</div>
<button

                type="button"

                onClick={handleSignup}

                className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white hover:bg-blue-700"
>

                Continue to Verification
</button>
</div>

          ) : (
<div className="space-y-4">

              {!otpSent ? (
<>
<label className="block text-sm font-medium text-gray-700">

                    Mobile Number
</label>
<div className="relative">
<Phone className="absolute left-3 top-3 text-gray-400" size={19} />
<span className="absolute left-10 top-3 text-sm text-gray-500">

                      +91
</span>
<input

                      type="tel"

                      maxLength={10}

                      value={phone}

                      onChange={(e) =>

                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))

                      }

                      placeholder="10-digit mobile number"

                      className="w-full rounded-xl border border-gray-200 py-3 pl-[4.5rem] pr-3 text-sm outline-none focus:border-blue-500"

                    />
</div>
<button

                    type="button"

                    disabled={loading}

                    onClick={handleSendOTP}

                    className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
>

                    {loading ? "Sending..." : "Continue with OTP"}
</button>
</>

              ) : (
<>
<label className="block text-sm font-medium text-gray-700">

                    Enter 6-digit OTP
</label>
<input

                    type="tel"

                    maxLength={6}

                    value={otp}

                    onChange={(e) =>

                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))

                    }

                    placeholder="Enter OTP"

                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"

                  />
<button

                    type="button"

                    disabled={loading}

                    onClick={handleVerifyOTP}

                    className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
>

                    {loading ? "Verifying..." : "Verify & Login"}
</button>
<button

                    type="button"

                    onClick={() => {

                      setOtpSent(false);

                      setOtp("");

                    }}

                    className="w-full rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600"
>

                    Change Mobile Number
</button>
</>

              )}
</div>

          )}
<p className="mt-5 text-center text-xs leading-relaxed text-gray-500">

            By continuing, you agree to OffiGO's Terms of Service and Privacy Policy.
</p>
</div>
</div>
</div>

  );

}
 
