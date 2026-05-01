import { Layers2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { AuthShell } from "../components/auth/AuthShell";
import { Button } from "../components/ui/Button";
import { InputField } from "../components/ui/InputField";
import { SelectField } from "../components/ui/SelectField";
import { clearAuthError, signupUser } from "../features/auth/authSlice";
import { usePageTitle } from "../hooks/usePageTitle";
import { roleOptions } from "../utils/constants";
import { validateEmail, validatePassword } from "../utils/validators";

export function SignupPage() {
  usePageTitle("Sign Up");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, status, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Member"
  });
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

    if (!form.name.trim()) {
      nextErrors.name = "Name is required";
    }
    if (!validateEmail(form.email)) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!validatePassword(form.password)) {
      nextErrors.password = "Use at least 8 characters";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    await dispatch(
      signupUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role
      })
    );
  };

  return (
    <AuthShell
      title="Create your workspace"
      description="Set up a secure project hub with the right role from day one."
      aside={
        <>
          <div>
            <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
              Scalable flow
            </div>
            <h2 className="mt-6 max-w-md text-5xl font-bold leading-tight">
              Built for teams that need momentum, not more ceremony.
            </h2>
          </div>
          <div className="space-y-4">
            <div className="rounded-3xl bg-white/10 p-5">
              <Layers2 className="mb-3" />
              Separate projects, members, and tasks without losing cross-team visibility.
            </div>
            <div className="rounded-3xl bg-white/10 p-5">
              <Sparkles className="mb-3" />
              Start as an admin or member and keep permissions aligned with responsibility.
            </div>
          </div>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <InputField
          label="Full name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="Aarav Sharma"
        />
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
          placeholder="At least 8 characters"
        />
        <SelectField label="Role" name="role" value={form.role} onChange={handleChange}>
          {roleOptions.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </SelectField>

        {error ? <div className="rounded-2xl bg-ember/10 px-4 py-3 text-sm text-ember">{error}</div> : null}

        <Button className="w-full" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-5 text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="font-semibold text-tide" to="/login">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
