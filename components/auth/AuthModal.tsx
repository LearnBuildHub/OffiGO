"use client";

import { useState } from "react";

import { X, Mail, Phone, UserRound, Building2, ShieldCheck } from "lucide-react";

type AuthPayload =

  | { mode: "signin"; phone: string }

  | {

      mode: "signup";

      fullName: string;

      company: string;

      email: string;

      phone: string;

    };

type AuthModalProps = {

  onClose: () => void;

  onSubmit: (payload: AuthPayload) => void;

};

export default function AuthModal({ onClose, onSubmit }: AuthModalProps) {

  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const [fullName, setFullName] = useState("");

  const [company, setCompany] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {

    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(phone)) {

      alert("Please enter a valid 10-digit mobile number.");

      return;

    }

    if (mode === "signin") {

      onSubmit({ mode: "signin", phone });

      return;

    }

    if (!fullName.trim() || !company.trim() || !email.trim()) {

      alert("Please fill in all the details.");

      return;

    }

    onSubmit({

      mode: "signup",

      fullName,

      company,

      email,

      phone,

    });

  };

  return (
<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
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

            {mode === "signin" ? "Welcome Back!" : "Join OffiGO"}
</h2>
<p className="mt-2 text-sm text-blue-100">

            {mode === "signin"

              ? "Sign in with your registered mobile number."

              : "Connect with verified professionals from your workplace."}
</p>
</div>
<div className="p-6">
<div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1">
<button

              type="button"

              onClick={() => setMode("signin")}

              className={`rounded-lg py-2.5 text-sm font-semibold transition ${

                mode === "signin"

                  ? "bg-white text-blue-700 shadow"

                  : "text-gray-500"

              }`}
>

              Sign In
</button>
<button

              type="button"

              onClick={() => setMode("signup")}

              className={`rounded-lg py-2.5 text-sm font-semibold transition ${

                mode === "signup"

                  ? "bg-white text-blue-700 shadow"

                  : "text-gray-500"

              }`}
>

              Sign Up
</button>
</div>
<form onSubmit={handleSubmit} className="space-y-4">

            {mode === "signup" && (
<>
<div>
<label className="mb-1.5 block text-sm font-medium text-gray-700">

                    Full Name
</label>
<div className="relative">
<UserRound className="absolute left-3 top-3 text-gray-400" size={19} />
<input

                      required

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

                      required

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

                      required

                      type="email"

                      value={email}

                      onChange={(e) => setEmail(e.target.value)}

                      placeholder="name@company.com"

                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"

                    />
</div>
<p className="mt-1.5 text-xs text-gray-500">

                    Your work email will be verified before registration.
</p>
</div>
</>

            )}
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

                  required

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

              type="submit"

              className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
>

              {mode === "signin" ? "Continue with OTP" : "Verify & Create Account"}
</button>
</form>
<p className="mt-5 text-center text-xs leading-relaxed text-gray-500">

            By continuing, you agree to OffiGO's Terms of Service and Privacy Policy.
</p>
</div>
</div>
</div>

  );

}
 
