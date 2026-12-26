"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button, Field, Input } from "@/components/ui/primitives";
import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from "../schemas/employee.schema";
import type {
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
} from "../schemas/employee.interface";
export function EmployeeForm({
  mode,
  defaultValues,
  pending,
  onSubmit,
  onCancel,
}: {
  mode: "create" | "edit";
  defaultValues?: Partial<CreateEmployeeRequest>;
  pending?: boolean;
  onSubmit: (values: CreateEmployeeRequest | UpdateEmployeeRequest) => void;
  onCancel: () => void;
}) {
  if (mode === "edit")
    return (
      <EditEmployeeForm
        defaultValues={defaultValues}
        pending={pending}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />
    );
  return (
    <CreateEmployeeForm
      pending={pending}
      onSubmit={onSubmit}
      onCancel={onCancel}
    />
  );
}

function CreateEmployeeForm({
  pending,
  onSubmit,
  onCancel,
}: {
  pending?: boolean;
  onSubmit: (values: CreateEmployeeRequest | UpdateEmployeeRequest) => void;
  onCancel: () => void;
}) {
  const form = useForm<CreateEmployeeRequest>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: {
      employeeId: "",
      fullName: "",
      department: "",
      designation: "",
      joiningDate: "",
    },
  });
  return (
    <form
      className="card-body"
      onSubmit={form.handleSubmit((values) => onSubmit(values))}
    >
      <div className="form-grid">
        <Field
          label="Employee ID"
          error={form.formState.errors.employeeId?.message}
        >
          <Input {...form.register("employeeId")} />
        </Field>
        <Field
          label="Full name"
          error={form.formState.errors.fullName?.message}
        >
          <Input {...form.register("fullName")} />
        </Field>
        <Field
          label="Department"
          error={form.formState.errors.department?.message}
        >
          <Input {...form.register("department")} />
        </Field>
        <Field
          label="Designation"
          error={form.formState.errors.designation?.message}
        >
          <Input {...form.register("designation")} />
        </Field>
        <Field
          label="Joining date"
          error={form.formState.errors.joiningDate?.message}
        >
          <Input type="date" {...form.register("joiningDate")} />
        </Field>
      </div>
      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating..." : "Create employee"}
        </Button>
      </div>
    </form>
  );
}
function EditEmployeeForm({
  defaultValues,
  pending,
  onSubmit,
  onCancel,
}: {
  defaultValues?: Partial<CreateEmployeeRequest>;
  pending?: boolean;
  onSubmit: (values: CreateEmployeeRequest | UpdateEmployeeRequest) => void;
  onCancel: () => void;
}) {
  const form = useForm<UpdateEmployeeRequest>({
    resolver: zodResolver(updateEmployeeSchema),
    defaultValues: {
      fullName: defaultValues?.fullName ?? "",
      department: defaultValues?.department ?? "",
      designation: defaultValues?.designation ?? "",
      joiningDate: defaultValues?.joiningDate ?? "",
    },
  });
  return (
    <form
      className="card-body"
      onSubmit={form.handleSubmit((values) => onSubmit(values))}
    >
      <div className="form-grid">
        <Field
          label="Full name"
          error={form.formState.errors.fullName?.message}
        >
          <Input {...form.register("fullName")} />
        </Field>
        <Field
          label="Department"
          error={form.formState.errors.department?.message}
        >
          <Input {...form.register("department")} />
        </Field>
        <Field
          label="Designation"
          error={form.formState.errors.designation?.message}
        >
          <Input {...form.register("designation")} />
        </Field>
        <Field
          label="Joining date"
          error={form.formState.errors.joiningDate?.message}
        >
          <Input type="date" {...form.register("joiningDate")} />
        </Field>
      </div>
      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
