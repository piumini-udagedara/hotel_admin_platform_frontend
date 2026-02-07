import type { ButtonHTMLAttributes } from "react";
import { Link } from "react-router-dom";

type Variant =
  | "primary"
  | "secondary"
  | "danger"
  | "danger-solid"
  | "logout"
  | "close"
  | "back-link";

type ButtonBaseProps = {
  variant?: Variant;
  loading?: boolean;
  loadingText?: string;
};

type AsButton = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    to?: never;
  };

type AsLink = ButtonBaseProps & {
  to: string;
  children: React.ReactNode;
  onClick?: never;
  disabled?: never;
  type?: never;
};

type ButtonProps = AsButton | AsLink;

const variantClassMap: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  danger: "btn-danger",
  "danger-solid": "btn-danger-solid",
  logout: "btn-logout",
  close: "close-btn",
  "back-link": "back-link",
};

const Button = (props: ButtonProps) => {
  const {
    variant = "primary",
    loading = false,
    loadingText,
    children,
    ...rest
  } = props;

  const className = variantClassMap[variant];

  // Link variant
  if ("to" in rest && rest.to) {
    const { to, ...linkRest } = rest;
    return (
      <Link
        to={to}
        className={className}
        {...(linkRest as Record<string, unknown>)}
      >
        {children}
      </Link>
    );
  }

  // Button variant
  const { to: _to, ...buttonRest } = rest as AsButton;
  const isDisabled = loading || buttonRest.disabled;

  return (
    <button {...buttonRest} className={className} disabled={isDisabled}>
      {loading && loadingText ? loadingText : children}
    </button>
  );
};

export default Button;
