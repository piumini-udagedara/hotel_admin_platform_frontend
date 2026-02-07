import { createElement, type ReactNode } from "react";

interface HeadingProps {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  children: ReactNode;
  className?: string;
}

const Heading = ({ level = 2, children, className = "" }: HeadingProps) => {
  return createElement(
    `h${level}`,
    { className: className || undefined },
    children,
  );
};

export default Heading;
