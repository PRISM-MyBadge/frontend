"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/ui/primitives";
import type { Employee } from "../schemas/employee.interface";

export function EmployeeTable({ employees }: { employees: Employee[] }) {
  const router = useRouter();
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Department</th>
            <th>Joined</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr
              key={employee.id}
              className="clickable-row"
              tabIndex={0}
              role="link"
              aria-label={`Open employee ${employee.fullName}`}
              onClick={() => router.push(`/company/employees/${employee.id}`)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  event.target === event.currentTarget
                )
                  router.push(`/company/employees/${employee.id}`);
              }}
            >
              <td data-label="Employee">
                <Link
                  className="table-primary"
                  href={`/company/employees/${employee.id}`}
                >
                  {employee.fullName}
                </Link>
                <span className="table-secondary">{employee.employeeId}</span>
              </td>
              <td data-label="Department">
                {employee.department}
                <span className="table-secondary">{employee.designation}</span>
              </td>
              <td data-label="Joined">
                {new Date(employee.joiningDate).toLocaleDateString()}
              </td>
              <td data-label="Status">
                <StatusBadge status={employee.status} />
              </td>
              <td>
                <Link
                  className="btn btn-secondary"
                  href={`/company/employees/${employee.id}`}
                >
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
