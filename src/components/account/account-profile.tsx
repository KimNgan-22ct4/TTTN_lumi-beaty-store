"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions/account";
import { logoutAction } from "@/app/actions/auth";

type User = {
  id: bigint;
  name: string;
  email: string;
  phone: string | null;
  role: string;
};

export function AccountProfile({ user }: { user: User }) {
  const [state, action, isPending] = useActionState(
    (_s: { ok: boolean; message: string } | null, formData: FormData) => updateProfileAction(formData),
    null,
  );

  return (
    <div className="account-profile">
      <h2 className="account-section-title">Thông tin cá nhân</h2>

      {state?.ok ? (
        <div className="success-box" role="status">{state.message}</div>
      ) : null}
      {state && !state.ok ? (
        <div className="error-box" role="alert">{state.message}</div>
      ) : null}

      <form action={action} className="profile-form">
        <div className="form-field">
          <label htmlFor="prof-name">Họ và tên *</label>
          <input
            type="text"
            id="prof-name"
            name="name"
            className="form-input"
            defaultValue={user.name}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="prof-phone">Số điện thoại</label>
          <input
            type="tel"
            id="prof-phone"
            name="phone"
            className="form-input"
            defaultValue={user.phone ?? ""}
            placeholder="0901 234 567"
          />
        </div>

        <div className="form-field">
          <label htmlFor="prof-email">Email</label>
          <input
            type="email"
            id="prof-email"
            className="form-input"
            value={user.email}
            disabled
            aria-disabled
          />
          <p className="form-hint">Email không thể thay đổi.</p>
        </div>

        <button type="submit" className="btn-primary" disabled={isPending}>
          {isPending ? "Đang cập nhật…" : "Lưu thay đổi"}
        </button>
      </form>

      <div className="profile-logout">
        <h3 className="account-section-title">Đăng xuất</h3>
        <form action={logoutAction}>
          <button type="submit" className="btn-ghost">
            Đăng xuất khỏi tài khoản
          </button>
        </form>
      </div>
    </div>
  );
}
