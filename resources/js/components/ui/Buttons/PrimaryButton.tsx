import React from "react";
import Button, { ButtonProps } from "./Button";

export default function PrimaryButton({
  className = "",
  ...props
}: Omit<ButtonProps, "variant">) {
  return <Button variant="primary" className={className} {...props} />;
}
