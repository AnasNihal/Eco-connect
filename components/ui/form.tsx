"use client";

import * as React from "react";
import { Controller, FormProvider, useFormContext, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const Form = FormProvider;
const FormField = <TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>(
  props: ControllerProps<TFieldValues, TName>
) => <Controller {...props} />;
const FormItem = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("space-y-2", className)} {...props} />
);
const FormLabel = Label;
const FormControl = ({ ...props }: React.HTMLAttributes<HTMLDivElement>) => <div {...props} />;
const FormMessage = ({ name }: { name?: string }) => {
  const { formState } = useFormContext();
  const error = name ? formState.errors[name]?.message : undefined;
  if (!error || typeof error !== "string") return null;
  return <p className="text-sm font-medium text-destructive">{error}</p>;
};

export { Form, FormControl, FormField, FormItem, FormLabel, FormMessage };
