import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import Heading from "../components/Heading";
import Text from "../components/Text";
import hotelsIcon from "../assets/icons/hotels.svg";
import "../styles.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <Heading level={1}>
          <img
            src={hotelsIcon}
            alt=""
            width="28"
            height="28"
            style={{
              verticalAlign: "middle",
              marginRight: "8px",
              marginBottom: "8px",
            }}
          />
          Hotel Admin
        </Heading>
        <Text className="login-subtitle">
          Sign in to manage your properties
        </Text>
        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="error-message">{error}</div>}

          <FormInput
            label="Email"
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((prev) => ({ ...prev, email: "" }));
            }}
            required
            placeholder="admin@hotel.com"
            error={fieldErrors.email}
          />

          <FormInput
            label="Password"
            id="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((prev) => ({ ...prev, password: "" }));
            }}
            required
            placeholder="Enter password"
            error={fieldErrors.password}
          />

          <Button type="submit" loading={loading} loadingText="Signing in...">
            Sign In
          </Button>
        </form>

        {/* <div className="login-hint">
          <small>Default credentials: admin@hotel.com / password123</small>
        </div> */}
      </div>
    </div>
  );
};

export default Login;
