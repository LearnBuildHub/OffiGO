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

  Eye,

  EyeOff,

  KeyRound,

  CheckCircle2,

} from "lucide-react";

type SignupData = {

  fullName: string;

  company: string;

  email: string;

  phone: string;

  password: string;

};

type AuthModalProps = {

  onClose: () => void;

  onSignup: (data: SignupData) => Promise<boolean>;

  onSignIn: (email: string, password: string) => Promise<boolean>;

  onForgotPassword: (email: string) => Promise<boolean>;

};

export default function AuthModal({

  onClose,

  onSignup,

  onSignIn,

  onForgotPassword,

}: AuthModalProps) {

  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");

  const [fullName, setFullName] = useState("");

  const [company, setCompany] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [signupComplete, setSignupComplete] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const validEmail = (value: string) =>

    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const resetMessages = () => {

    setErrorMessage("");

    setSuccessMessage("");

  };

  const switchMode = (nextMode: "signin" | "signup" | "forgot") => {

    setMode(nextMode);

    resetMessages();

    setSignupComplete(false);

    setPassword("");

    setConfirmPassword("");

    setShowPassword(false);

    setShowConfirmPassword(false);

  };

  const handleSignup = async () => {

    resetMessages();

    if (!fullName.trim() || !company.trim() || !email.trim() || !phone) {

      setErrorMessage("Please fill in all the required details.");

      return;

    }

    if (!validEmail(email.trim())) {

      setErrorMessage("Please enter a valid work email address.");

      return;

    }

    if (!/^[6-9]\d{9}$/.test(phone)) {

      setErrorMessage("Please enter a valid 10-digit mobile number.");

      return;

    }

    if (password.length < 8) {

      setErrorMessage("Password must contain at least 8 characters.");

      return;

    }

    if (password !== confirmPassword) {

      setErrorMessage("Passwords do not match.");

      return;

    }

    setLoading(true);

    try {

      const success = await onSignup({

        fullName: fullName.trim(),

        company: company.trim(),

        email: email.trim().toLowerCase(),

        phone,

        password,

      });

      if (success) {

        setSignupComplete(true);

        setErrorMessage("");

      } else {

        setErrorMessage("Signup could not be completed. Please try again.");

      }

    } catch {

      setErrorMessage("Something went wrong. Please try again.");

    } finally {

      setLoading(false);

    }

  };

  const handleSignIn = async () => {

    resetMessages();

    if (!email.trim() || !password) {

      setErrorMessage("Please enter your email and password.");

      return;

    }

    if (!validEmail(email.trim())) {

      setErrorMessage("Please enter a valid email address.");

      return;

    }

    setLoading(true);

    try {

      const success = await onSignIn(email.trim().toLowerCase(), password);

      if (!success) {

        setErrorMessage("Unable to sign in. Please check your credentials.");

      }

    } catch {

      setErrorMessage("Something went wrong. Please try again.");

    } finally {

      setLoading(false);

    }

  };

  const handleForgotPassword = async () => {

    resetMessages();

    if (!validEmail(email.trim())) {

      setErrorMessage("Please enter your registered email address.");

      return;

    }

    setLoading(true);

    try {

      const success = await onForgotPassword(email.trim().toLowerCase());

      if (success) {

        setSuccessMessage(

          "If an account exists with this email, a password reset link will be sent."

        );

      } else {

        setErrorMessage("Unable to process your request. Please try again.");

      }

    } catch {

      setErrorMessage("Something went wrong. Please try again.");

    } finally {

      setLoading(false);

    }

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
<span>Safe & Secure</span>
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

                : mode === "signup"

                ? "Join your community"

                : mode === "forgot"

                ? "Reset your password"

                : "Welcome back!"}
</h2>
<p>

              {signupComplete

                ? "Your OffiGO account is ready. Let's make your daily commute better."

                : mode === "signup"

                ? "A smarter commute starts with people from your workplace."

                : mode === "forgot"

                ? "Enter your registered email to receive password reset instructions."

                : "Sign in and connect with colleagues on your daily commute."}
</p>
</div>
</div>
<div className="auth-modal-body">

          {!signupComplete && mode !== "forgot" && (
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

          {signupComplete ? (
<div className="auth-success-screen">
<div className="auth-otp-icon">
<CheckCircle2 size={30} />
</div>
<h2>Welcome to OffiGO!</h2>
<p>

                Hey {fullName.trim()}, your registration was successful.

                Your OffiGO account has been created.
</p>
<div className="auth-otp-info">
<div className="auth-otp-icon">
<ShieldCheck size={21} />
</div>
<div>
<strong>Your account is ready</strong>
<span>

                    You can now explore available rides, connect with

                    colleagues and offer rides from your workplace.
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

          ) : mode === "signup" ? (
<div className="auth-form">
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
<div className="auth-field">
<label>CREATE PASSWORD</label>
<div className="auth-input-wrap">
<LockKeyhole size={17} />
<input

                    type={showPassword ? "text" : "password"}

                    value={password}

                    onChange={(e) => setPassword(e.target.value)}

                    placeholder="Minimum 8 characters"

                    autoComplete="new-password"

                  />
<button

                    type="button"

                    onClick={() => setShowPassword(!showPassword)}

                    aria-label={showPassword ? "Hide password" : "Show password"}
>

                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
</button>
</div>
</div>
<div className="auth-field">
<label>CONFIRM PASSWORD</label>
<div className="auth-input-wrap">
<LockKeyhole size={17} />
<input

                    type={showConfirmPassword ? "text" : "password"}

                    value={confirmPassword}

                    onChange={(e) => setConfirmPassword(e.target.value)}

                    placeholder="Re-enter your password"

                    autoComplete="new-password"

                  />
<button

                    type="button"

                    onClick={() =>

                      setShowConfirmPassword(!showConfirmPassword)

                    }

                    aria-label={

                      showConfirmPassword ? "Hide password" : "Show password"

                    }
>

                    {showConfirmPassword ? (
<EyeOff size={17} />

                    ) : (
<Eye size={17} />

                    )}
</button>
</div>
</div>

              {errorMessage && (
<div className="auth-otp-info">
<span>{errorMessage}</span>
</div>

              )}
<button

                type="button"

                disabled={loading}

                onClick={handleSignup}

                className="primary-btn auth-submit"
>

                {loading ? "Creating your account..." : "Create My Account"}

                {!loading && <ArrowRight size={17} />}
</button>
</div>

          ) : mode === "forgot" ? (
<div className="auth-form">
<div className="auth-field">
<label>REGISTERED EMAIL ADDRESS</label>
<div className="auth-input-wrap">
<Mail size={17} />
<input

                    type="email"

                    value={email}

                    onChange={(e) => {

                      setEmail(e.target.value);

                      resetMessages();

                    }}

                    placeholder="Enter your registered email"

                    autoComplete="email"

                  />
</div>
</div>

              {errorMessage && (
<div className="auth-otp-info">
<span>{errorMessage}</span>
</div>

              )}

              {successMessage && (
<div className="auth-otp-info">
<CheckCircle2 size={20} />
<span>{successMessage}</span>
</div>

              )}
<button

                type="button"

                disabled={loading}

                onClick={handleForgotPassword}

                className="primary-btn auth-submit"
>

                {loading ? "Sending..." : "Send Reset Link"}

                {!loading && <ArrowRight size={17} />}
</button>
<button

                type="button"

                onClick={() => switchMode("signin")}

                className="auth-change-number"
>

                Back to Sign In
</button>
</div>

          ) : (
<div className="auth-form">
<div className="auth-field">
<label>WORK EMAIL ADDRESS</label>
<div className="auth-input-wrap">
<Mail size={17} />
<input

                    type="email"

                    value={email}

                    onChange={(e) => setEmail(e.target.value)}

                    placeholder="Enter your registered email"

                    autoComplete="email"

                  />
</div>
</div>
<div className="auth-field">
<label>PASSWORD</label>
<div className="auth-input-wrap">
<LockKeyhole size={17} />
<input

                    type={showPassword ? "text" : "password"}

                    value={password}

                    onChange={(e) => setPassword(e.target.value)}

                    placeholder="Enter your password"

                    autoComplete="current-password"

                  />
<button

                    type="button"

                    onClick={() => setShowPassword(!showPassword)}

                    aria-label={showPassword ? "Hide password" : "Show password"}
>

                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
</button>
</div>
</div>
<div style={{ textAlign: "right" }}>
<button

                  type="button"

                  onClick={() => switchMode("forgot")}

                  className="auth-change-number"
>

                  Forgot Password?
</button>
</div>

              {errorMessage && (
<div className="auth-otp-info">
<span>{errorMessage}</span>
</div>

              )}
<button

                type="button"

                disabled={loading}

                onClick={handleSignIn}

                className="primary-btn auth-submit"
>

                {loading ? "Signing In..." : "Sign In to OffiGO"}

                {!loading && <ArrowRight size={17} />}
</button>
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
 
