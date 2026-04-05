"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useActionState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { registerAction, type RegisterResult } from "@/app/actions/auth";

export function RegisterForm() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [state, formAction, isPending] = useActionState(
    (prev: RegisterResult | null, formData: FormData) => registerAction(prev, formData),
    null,
  );

  // Handle successful registration with redirect — useEffect to avoid setState during render
  useEffect(() => {
    if (state?.ok && state.redirectTo) {
      router.push(state.redirectTo);
    }
  }, [state, router]);

  return (
    <>
      {state && !state.ok && state.message ? (
        <div className="error-box" role="alert">
          {state.message}
        </div>
      ) : null}

      <form action={formAction} className="form-stack">
        <div className="form-field">
          <label htmlFor="reg-name">Họ và tên</label>
          <input
            type="text"
            id="reg-name"
            name="name"
            className="form-input"
            placeholder="Nguyễn Văn A"
            required
            autoComplete="name"
          />
        </div>

        <div className="form-field">
          <label htmlFor="reg-email">Email</label>
          <input
            type="email"
            id="reg-email"
            name="email"
            className="form-input"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div className="form-field">
          <label htmlFor="reg-phone">Số điện thoại (tùy chọn)</label>
          <input
            type="tel"
            id="reg-phone"
            name="phone"
            className="form-input"
            placeholder="0901 234 567"
            autoComplete="tel"
          />
        </div>

        <div className="form-field">
          <label htmlFor="reg-password">Mật khẩu</label>
          <div className="input-icon-wrap">
            <input
              type={showPw ? "text" : "password"}
              id="reg-password"
              name="password"
              className="form-input"
              placeholder="Ít nhất 8 ký tự"
              required
              minLength={8}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-icon-btn"
              aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              onClick={() => setShowPw((v) => !v)}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="reg-confirm">Xác nhận mật khẩu</label>
          <div className="input-icon-wrap">
            <input
              type={showConfirm ? "text" : "password"}
              id="reg-confirm"
              name="confirmPassword"
              className="form-input"
              placeholder="Nhập lại mật khẩu"
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              className="input-icon-btn"
              aria-label={showConfirm ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              onClick={() => setShowConfirm((v) => !v)}
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <p className="form-hint">
          Bằng việc đăng ký, bạn đồng ý với{" "}
          <Link href="/contact" className="underline">
            Điều khoản sử dụng
          </Link>{" "}
          và{" "}
          <Link href="/contact" className="underline">
            Chính sách bảo mật
          </Link>
          .
        </p>

        <button type="submit" className="btn-submit" disabled={isPending}>
          {isPending ? "Đang xử lý…" : "Tạo tài khoản"}
        </button>
      </form>
    </>
  );
}
