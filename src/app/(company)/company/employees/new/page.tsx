"use client";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/ui/primitives";
import { EmployeeForm } from "@/features/employees/components/employee-form";
import { useCreateEmployee } from "@/features/employees/hooks/use-create-employee";
import type { CreateEmployeeRequest } from "@/features/employees/schemas/employee.interface";
export default function NewEmployeePage() {
  const router = useRouter();
  const create = useCreateEmployee();
  return (
    <AppShell realm="company" title="Employees">
      <PageHeader
        eyebrow="People"
        title="Add employee"
        description="Create a permanent employee identity record."
      />
      <section className="card">
        <EmployeeForm
          mode="create"
          pending={create.isPending}
          onCancel={() => router.push("/company/employees")}
          onSubmit={(values) =>
            create.mutate(values as CreateEmployeeRequest, {
              onSuccess: (employee) =>
                router.push(`/company/employees/${employee.id}`),
              onError: (error) =>
                toast.error(
                  (error as { message?: string })?.message ??
                    "Employee could not be created.",
                ),
            })
          }
        />
      </section>
    </AppShell>
  );
}
