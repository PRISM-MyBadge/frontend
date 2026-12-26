"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { AppShell } from "@/components/layout/app-shell";
import { Pagination } from "@/components/data-display/pagination";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, Field, Input, PageHeader, StatusBadge, Button } from "@/components/ui/primitives";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useCompanyUsers } from "@/features/accounts/hooks/use-company-users";
import {
  changeCompanyUserStatus,
  createCompanyUser,
  sendCompanyUserPasswordReset,
  updateCompanyUser,
} from "@/features/accounts/api/account.api";
import {
  userCreateSchema,
  userUpdateSchema,
  type CompanyUser,
  type UserCreateInput,
  type UserCreateFormInput,
  type UserUpdateInput,
} from "@/features/accounts/schemas/account.schema";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getCompanyMe } from "@/features/auth/api/auth.api";
import { useQuery } from "@tanstack/react-query";
import { KeyRound, Pencil, Plus, UserRoundPlus } from "lucide-react";

type EditingUser = CompanyUser | null;

export default function CompanyUsersPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EditingUser>(null);
  const [statusTarget, setStatusTarget] = useState<CompanyUser | null>(null);
  const [resetTarget, setResetTarget] = useState<CompanyUser | null>(null);
  const search = useDebouncedValue(searchInput, 250);
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: ["company-me"], queryFn: getCompanyMe });
  const isOwner = me.data?.role === "OWNER";
  const usersQuery = useCompanyUsers({
    page,
    limit,
    ...(search ? { search } : {}),
    ...(statusFilter ? { isActive: statusFilter === "active" } : {}),
  });
  const createForm = useForm<UserCreateFormInput, unknown, UserCreateInput>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: { name: "", email: "", password: "", role: "ADMIN" },
  });
  const updateForm = useForm<UserUpdateInput>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: { name: "", role: "ADMIN" },
  });

  useEffect(() => {
    if (editing) updateForm.reset({ name: editing.name, role: "ADMIN" });
  }, [editing, updateForm]);

  const invalidateUsers = async () => {
    await queryClient.invalidateQueries({ queryKey: ["company-users"] });
  };
  const create = useMutation({
    mutationFn: createCompanyUser,
    onSuccess: async () => {
      toast.success("Administrator account created.");
      setDialogOpen(false);
      createForm.reset();
      await invalidateUsers();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const update = useMutation({
    mutationFn: (input: { id: string; payload: UserUpdateInput }) =>
      updateCompanyUser(input.id, input.payload),
    onSuccess: async () => {
      toast.success("User details updated.");
      setEditing(null);
      await invalidateUsers();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const changeStatus = useMutation({
    mutationFn: (user: CompanyUser) => changeCompanyUserStatus(user.id, !user.isActive),
    onSuccess: async (_data, user) => {
      toast.success(user.isActive ? "Account deactivated." : "Account activated.");
      setStatusTarget(null);
      await invalidateUsers();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const sendResetLink = useMutation({
    mutationFn: sendCompanyUserPasswordReset,
    onSuccess: () => {
      toast.success("Password reset email sent.");
      setResetTarget(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const response = usersQuery.data;
  const users = response?.data ?? [];

  return (
    <AppShell realm="company" title={me.data?.name ?? "Company"}>
      <PageHeader
        eyebrow="Workspace access"
        title="User management"
        description="Manage the people who can access your organization’s Prism workspace."
        action={isOwner ? <Button onClick={() => { createForm.reset(); setDialogOpen(true); }}><Plus size={16} /> Add administrator</Button> : undefined}
      />
      <section className="card">
        <div className="toolbar account-toolbar">
          <label className="search-field">
            <span className="sr-only">Search users</span>
            <Input value={searchInput} onChange={(event) => { setSearchInput(event.target.value); setPage(1); }} placeholder="Search by name or email" />
          </label>
          <label className="filter-field">
            <span className="sr-only">Filter by account status</span>
            <select className="field" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </div>
        {usersQuery.isLoading ? <Skeleton rows={5} /> : usersQuery.isError ? (
          <ErrorState message={(usersQuery.error as Error).message} onRetry={() => void usersQuery.refetch()} />
        ) : users.length ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Added</th>{isOwner ? <th><span className="sr-only">Actions</span></th> : null}</tr></thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td data-label="Name"><span className="table-primary">{user.name}</span>{user.id === me.data?.id ? <span className="table-secondary">You</span> : null}</td>
                      <td data-label="Email">{user.email}</td>
                      <td data-label="Role">{user.role}</td>
                      <td data-label="Status"><StatusBadge status={user.isActive ? "ACTIVE" : "INACTIVE"} /></td>
                      <td data-label="Added">{new Date(user.createdAt).toLocaleDateString()}</td>
                      {isOwner ? <td data-label="Actions"><div className="table-actions">
                        {user.role !== "OWNER" ? <Button variant="secondary" onClick={() => setEditing(user)} aria-label={`Edit ${user.name}`}><Pencil size={14} /> Edit</Button> : null}
                        {user.id !== me.data?.id ? <Button variant="secondary" onClick={() => setResetTarget(user)} aria-label={`Send password reset link to ${user.name}`}><KeyRound size={14} /> Send reset link</Button> : null}
                        {user.id !== me.data?.id ? <Button variant={user.isActive ? "secondary" : "primary"} onClick={() => setStatusTarget(user)}>{user.isActive ? "Deactivate" : "Activate"}</Button> : null}
                      </div></td> : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {response ? <Pagination page={response.meta.page} pageSize={response.meta.limit} total={response.meta.total} totalPages={response.meta.totalPages} loading={usersQuery.isFetching} onPageChange={setPage} onPageSizeChange={(size) => { setLimit(size); setPage(1); }} /> : null}
          </>
        ) : (
          <EmptyState title={search || statusFilter ? "No users match" : "No users found"} description={search || statusFilter ? "Try changing your search or status filter." : "Company accounts will appear here."} action={isOwner && !search && !statusFilter ? <Button onClick={() => setDialogOpen(true)}><UserRoundPlus size={15} /> Add administrator</Button> : undefined} />
        )}
      </section>

      {dialogOpen ? <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setDialogOpen(false)}>
        <div className="dialog account-dialog" role="dialog" aria-modal="true" aria-labelledby="user-dialog-title">
          <h2 id="user-dialog-title">Add administrator</h2>
          <p>Create an ADMIN account for someone in your organization. The email address must not already be used in Prism.</p>
          <form className="auth-form account-form" onSubmit={createForm.handleSubmit((values) => create.mutate(values))}>
            <Field label="Full name" error={createForm.formState.errors.name?.message}><Input autoComplete="name" {...createForm.register("name")} /></Field>
            <Field label="Email address" error={createForm.formState.errors.email?.message}><Input type="email" autoComplete="email" {...createForm.register("email")} /></Field>
            <Field label="Initial password" hint="Share it securely; the user can change it after signing in." error={createForm.formState.errors.password?.message}><Input type="password" autoComplete="new-password" {...createForm.register("password")} /></Field>
            <div className="account-role-note"><strong>Role</strong><span>Administrator (ADMIN)</span></div>
            <div className="dialog-actions"><Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={create.isPending}>{create.isPending ? "Creating…" : "Create account"}</Button></div>
          </form>
        </div>
      </div> : null}

      {editing ? <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setEditing(null)}>
        <div className="dialog account-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
          <h2 id="edit-user-title">Edit administrator</h2>
          <p>Update this user’s display name. The company owner role is protected.</p>
          <form className="auth-form account-form" onSubmit={updateForm.handleSubmit((values) => update.mutate({ id: editing.id, payload: values }))}>
            <Field label="Full name" error={updateForm.formState.errors.name?.message}><Input autoComplete="name" {...updateForm.register("name")} /></Field>
            <div className="account-role-note"><strong>Role</strong><span>Administrator (ADMIN)</span></div>
            <div className="dialog-actions"><Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={update.isPending}>{update.isPending ? "Saving…" : "Save changes"}</Button></div>
          </form>
        </div>
      </div> : null}

      <ConfirmDialog
        open={!!statusTarget}
        title={statusTarget?.isActive ? "Deactivate this account?" : "Activate this account?"}
        description={statusTarget?.isActive ? "This user will immediately lose access to the workspace, and their active refresh sessions will be revoked." : "This user will be able to sign in to the workspace again."}
        confirmLabel={changeStatus.isPending ? "Updating…" : statusTarget?.isActive ? "Deactivate account" : "Activate account"}
        danger={!!statusTarget?.isActive}
        onCancel={() => setStatusTarget(null)}
        onConfirm={() => { if (statusTarget) changeStatus.mutate(statusTarget); }}
      />
      <ConfirmDialog
        open={!!resetTarget}
        title="Send password reset link?"
        description={
          resetTarget
            ? `A single-use password reset link will be sent to ${resetTarget.email}. Any existing unused reset link for this account will stop working.`
            : ""
        }
        confirmLabel={sendResetLink.isPending ? "Sending…" : "Send reset link"}
        onCancel={() => setResetTarget(null)}
        onConfirm={() => {
          if (resetTarget) sendResetLink.mutate(resetTarget.id);
        }}
      />
    </AppShell>
  );
}
