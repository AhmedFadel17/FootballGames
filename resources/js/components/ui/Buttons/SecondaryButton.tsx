import React from "react";
import Button, { ButtonProps } from "./Button";

export default function SecondaryButton({
  className = "",
  ...props
}: Omit<ButtonProps, "variant">) {
  return <Button variant="secondary" className={className} {...props} />;
}
