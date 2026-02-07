import { createElement, type ReactNode, type CSSProperties } from "react";

interface TextProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const Text = ({ children, className, style }: TextProps) => {
  return createElement(
    "p",
    { className: className || undefined, style },
    children,
  );
};

export default Text;
