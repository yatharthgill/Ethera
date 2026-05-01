import { BriefcaseBusiness, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { AuthShell } from "../components/auth/AuthShell";
import { Button } from "../components/ui/Button";
import { InputField } from "../components/ui/InputField";
import { clearAuthError, loginUser } from "../features/auth/authSlice";
import { usePageTitle } from "../hooks/usePageTitle";
import { validateEmail } from "../utils/validators";

export function LoginPage() {
  usePageTitle("Login");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, status, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate, token]);

  useEffect(() => {
    return () => dispatch(clearAuthError());
  }, [dispatch]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!validateEmail(form.email)) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!form.password.trim()) {
      nextErrors.password = "Password is required";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    await dispatch(
      loginUser({
        email: form.email.trim(),
        password: form.password
      })
    );
  };

  return (
    <AuthShell
      title="Welcome back"
      description="Step back into your workspace and keep projects moving."
      aside={
        <>
          <div>
            <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
              Team control
            </div>
            <h2 className="mt-6 max-w-md text-5xl font-bold leading-tight">
              One clear place for delivery, ownership, and accountability.
            </h2>
          </div>
          <div className="space-y-4">
            <div className="rounded-3xl bg-white/10 p-5">
              <BriefcaseBusiness className="mb-3" />
              Projects, members, and deadlines stay visible without spreadsheet drift.
            </div>
            <div className="rounded-3xl bg-white/10 p-5">
              <ShieldCheck className="mb-3" />
              Admin and member roles are separated cleanly, so permissions stay predictable.
            </div>
          </div>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <InputField
          label="Email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="you@company.com"
        />
        <InputField
          label="Password"
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="Your password"
        />

        {error ? <div className="rounded-2xl bg-ember/10 px-4 py-3 text-sm text-ember">{error}</div> : null}

        <Button className="w-full" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-5 text-sm text-slate-600">
        New here?{" "}
        <Link className="font-semibold text-tide" to="/signup">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

