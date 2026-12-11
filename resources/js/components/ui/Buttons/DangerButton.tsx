import React from "react";
import Button, { ButtonProps } from "./Button";

export default function DangerButton({
  className = "",
  ...props
}: Omit<ButtonProps, "variant">) {
  return <Button variant="danger" className={className} {...props} />;
}
