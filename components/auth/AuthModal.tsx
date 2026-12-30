"use client";

import { useState } from "react";

import {

  X,

  Mail,

  Phone,

  UserRound,

  Building2,

  ShieldCheck,

  ArrowRight,

  LockKeyhole,

  Sparkles,

  LogIn,

  UserPlus,

  CarFront,

  Bike,

} from "lucide-react";

type AuthModalProps = {

  onClose: () => void;

  onSendOTP: (phone: string) => Promise<boolean>;

  onVerifyOTP: (phone: string, otp: string) => Promise<boolean>;

  onVerifySignupOTP: (phone: string, otp: string) => Promise<boolean>;

  onSignup: (data: {

    fullName: string;

    company: string;

    email: string;

    phone: string;

  }) => Promise<boolean>;

};

export default function AuthModal({

  onClose,

  onSendOTP,

  onVerifyOTP,

  onVerifySignupOTP,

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

  const [signupComplete, setSignupComplete] = useState(false);

  const handleSendOTP = async () => {

    if (!/^[6-9]\d{9}$/.test(phone)) {

      alert("Please enter a valid 10-digit mobile number.");

      return;

    }

    setLoading(true);

    try {

      const success = await onSendOTP(phone);

      if (success) setOtpSent(true);

    } finally {

      setLoading(false);

    }

  };

  const handleVerifyOTP = async () => {

    if (!/^\d{6}$/.test(otp)) {

      alert("Please enter a valid 6-digit OTP.");

      return;

    }

    setLoading(true);

    try {

      await onVerifyOTP(phone, otp);

    } finally {

      setLoading(false);

    }

  };

  const handleVerifySignupOTP = async () => {

    if (!/^\d{6}$/.test(otp)) {

      alert("Please enter a valid 6-digit OTP.");

      return;

    }

    setLoading(true);

    try {

      const success = await onVerifySignupOTP(phone, otp);

      if (success) {

        setSignupComplete(true);

      }

    } finally {

      setLoading(false);

    }

  };

  const handleSignup = async () => {

    if (!fullName.trim() || !company.trim() || !email.trim()) {

      alert("Please fill in all details.");

      return;

    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

      alert("Please enter a valid email address.");

      return;

    }

    if (!/^[6-9]\d{9}$/.test(phone)) {

      alert("Please enter a valid mobile number.");

      return;

    }

    setLoading(true);

    try {

      const success = await onSignup({

        fullName: fullName.trim(),

        company: company.trim(),

        email: email.trim().toLowerCase(),

        phone,

      });

      if (success) {

        setOtp("");

        setOtpSent(true);

      }

    } finally {

      setLoading(false);

    }

  };

  const switchMode = (nextMode: "signin" | "signup") => {

    setMode(nextMode);

    setOtpSent(false);

    setOtp("");

    setSignupComplete(false);

  };

  return (
<div className="modal-backdrop auth-modal-backdrop">
<div

        className="modal auth-modal-card"

        role="dialog"

        aria-modal="true"

        aria-labelledby="auth-modal-title"
>
<button

          type="button"

          onClick={onClose}

          className="modal-close auth-modal-close"

          aria-label="Close"
>
<X size={18} />
</button>
<div className="auth-modal-header auth-modal-header-centered">
<div className="auth-brand auth-brand-centered">
<img

              src="/offigo-logo.png"

              alt="OffiGO"

              className="auth-brand-image"

            />
</div>
<p className="auth-tagline">

            YOUR DAILY CORPORATE COMMUTE NETWORK
</p>
<div className="auth-feature-row">
<div className="auth-feature">
<CarFront size={21} />
<span>Carpool</span>
</div>
<span className="auth-feature-divider" />
<div className="auth-feature">
<Bike size={21} />
<span>Bikepool</span>
</div>
<span className="auth-feature-divider" />
<div className="auth-feature">
<ShieldCheck size={21} />
<span>Safe & Verified</span>
</div>
</div>
<div className="auth-header-copy auth-header-copy-centered">
<span className="auth-eyebrow">
<Sparkles size={14} />

              YOUR WORKPLACE COMMUNITY
</span>
<h2 id="auth-modal-title">

              {signupComplete

                ? "You're one of us!"

                : mode === "signin"

                  ? otpSent

                    ? "Verify your number"

                    : "Welcome back!"

                  : otpSent

                    ? "Verify your number"

                    : "Join your community"}
</h2>
<p>

              {signupComplete

                ? "Your OffiGO registration is successful."

                : mode === "signin"

                  ? otpSent

                    ? `Enter the OTP sent to +91 ${phone}`

                    : "Sign in and connect with colleagues on your daily commute."

                  : "A smarter commute starts with people from your workplace."}
</p>
</div>
</div>
<div className="auth-modal-body">

          {!signupComplete && (
<div className="auth-tabs">
<button

                type="button"

                onClick={() => switchMode("signin")}

                className={mode === "signin" ? "active" : ""}
>

                Sign In
<LogIn size={16} />
</button>
<button

                type="button"

                onClick={() => switchMode("signup")}

                className={mode === "signup" ? "active" : ""}
>

                Sign Up
<UserPlus size={16} />
</button>
</div>

          )}

          {mode === "signup" ? (
<div className="auth-form">

              {signupComplete ? (
<div className="auth-success-screen">
<div className="auth-otp-icon">
<ShieldCheck size={30} />
</div>
<h2>Welcome to OffiGO!</h2>
<p>

                    Thank you for registering with OffiGO.

                    Your mobile number has been verified successfully.
</p>
<div className="auth-otp-info">
<div className="auth-otp-icon">
<Mail size={21} />
</div>
<div>
<strong>Verify your work email</strong>
<span>

                        Please check your inbox and click the verification

                        link sent to {email}.
</span>
</div>
</div>
<p>

                    Your daily corporate commute starts here!
</p>
<button

                    type="button"

                    onClick={onClose}

                    className="primary-btn auth-submit"
>

                    Start Exploring OffiGO
<ArrowRight size={17} />
</button>
</div>

              ) : !otpSent ? (
<>
<div className="auth-field">
<label>FULL NAME</label>
<div className="auth-input-wrap">
<UserRound size={17} />
<input

                        value={fullName}

                        onChange={(e) => setFullName(e.target.value)}

                        placeholder="Enter your full name"

                        autoComplete="name"

                      />
</div>
</div>
<div className="auth-field">
<label>COMPANY NAME</label>
<div className="auth-input-wrap">
<Building2 size={17} />
<input

                        value={company}

                        onChange={(e) => setCompany(e.target.value)}

                        placeholder="e.g. Capgemini, Infosys"

                        autoComplete="organization"

                      />
</div>
</div>
<div className="auth-field">
<label>OFFICIAL WORK EMAIL</label>
<div className="auth-input-wrap">
<Mail size={17} />
<input

                        type="email"

                        value={email}

                        onChange={(e) => setEmail(e.target.value)}

                        placeholder="name@company.com"

                        autoComplete="email"

                      />
</div>
<small>Use your company email address.</small>
</div>
<div className="auth-field">
<label>MOBILE NUMBER</label>
<div className="auth-input-wrap">
<Phone size={17} />
<span className="auth-country-code">+91</span>
<input

                        type="tel"

                        maxLength={10}

                        value={phone}

                        onChange={(e) =>

                          setPhone(

                            e.target.value.replace(/\D/g, "").slice(0, 10)

                          )

                        }

                        placeholder="10-digit mobile number"

                        autoComplete="tel-national"

                      />
</div>
</div>
<button

                    type="button"

                    disabled={loading}

                    onClick={handleSignup}

                    className="primary-btn auth-submit"
>

                    {loading ? "Sending OTP..." : "Continue to Verification"}

                    {!loading && <ArrowRight size={17} />}
</button>
</>

              ) : (
<>
<div className="auth-otp-info">
<div className="auth-otp-icon">
<LockKeyhole size={21} />
</div>
<div>
<strong>Verify your mobile number</strong>
<span>OTP sent to +91 {phone}</span>
</div>
</div>
<div className="auth-field">
<label>ENTER 6-DIGIT OTP</label>
<input

                      className="auth-otp-input"

                      type="tel"

                      maxLength={6}

                      value={otp}

                      onChange={(e) =>

                        setOtp(

                          e.target.value.replace(/\D/g, "").slice(0, 6)

                        )

                      }

                      placeholder="Enter OTP"

                      autoComplete="one-time-code"

                    />
</div>
<button

                    type="button"

                    disabled={loading}

                    onClick={handleVerifySignupOTP}

                    className="primary-btn auth-submit"
>

                    {loading ? "Verifying..." : "Verify Mobile Number"}

                    {!loading && <ArrowRight size={17} />}
</button>
<button

                    type="button"

                    onClick={() => {

                      setOtpSent(false);

                      setOtp("");

                    }}

                    className="auth-change-number"
>

                    Go back and edit details
</button>
</>

              )}
</div>

          ) : (
<div className="auth-form">

              {!otpSent ? (
<>
<div className="auth-field">
<label>REGISTERED MOBILE NUMBER</label>
<div className="auth-input-wrap">
<Phone size={17} />
<span className="auth-country-code">+91</span>
<input

                        type="tel"

                        maxLength={10}

                        value={phone}

                        onChange={(e) =>

                          setPhone(

                            e.target.value.replace(/\D/g, "").slice(0, 10)

                          )

                        }

                        placeholder="10-digit mobile number"

                        autoComplete="tel-national"

                      />
</div>
</div>
<button

                    type="button"

                    disabled={loading}

                    onClick={handleSendOTP}

                    className="primary-btn auth-submit"
>

                    {loading ? "Sending OTP..." : "Continue with OTP"}

                    {!loading && <ArrowRight size={17} />}
</button>
</>

              ) : (
<>
<div className="auth-otp-info">
<div className="auth-otp-icon">
<LockKeyhole size={21} />
</div>
<div>
<strong>OTP verification</strong>
<span>We've sent a code to +91 {phone}</span>
</div>
</div>
<div className="auth-field">
<label>ENTER 6-DIGIT OTP</label>
<input

                      className="auth-otp-input"

                      type="tel"

                      maxLength={6}

                      value={otp}

                      onChange={(e) =>

                        setOtp(

                          e.target.value.replace(/\D/g, "").slice(0, 6)

                        )

                      }

                      placeholder="Enter OTP"

                      autoComplete="one-time-code"

                    />
</div>
<button

                    type="button"

                    disabled={loading}

                    onClick={handleVerifyOTP}

                    className="primary-btn auth-submit"
>

                    {loading ? "Verifying..." : "Verify & Login"}

                    {!loading && <ArrowRight size={17} />}
</button>
<button

                    type="button"

                    onClick={() => {

                      setOtpSent(false);

                      setOtp("");

                    }}

                    className="auth-change-number"
>

                    Change mobile number
</button>
</>

              )}
</div>

          )}

          {!signupComplete && (
<>
<div className="auth-security-note">
<ShieldCheck size={15} />
<span>Your information stays private and secure.</span>
</div>
<p className="terms auth-terms">

                By continuing, you agree to OffiGO's Terms of Service and

                Privacy Policy.
</p>
</>

          )}
</div>
</div>
</div>

  );

}
 
