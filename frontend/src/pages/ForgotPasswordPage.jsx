import { Link } from "react-router-dom";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-3xl items-center justify-center">
        <div className="w-full max-w-md rounded-3xl bg-white p-10 shadow-soft">
          <h1 className="text-2xl font-semibold">Reset Password</h1>
          <p className="mt-2 text-sm text-slate-500">
            Enter your email and we will send reset instructions.
          </p>
          <div className="mt-6 space-y-4">
            <input
              type="email"
              placeholder="you@company.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
            <button className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm text-white">
              Send Reset Link
            </button>
          </div>
          <Link to="/login" className="mt-4 inline-block text-sm text-slate-500">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}