"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction, type ForgotPasswordResult } from "@/app/actions/auth";

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    (prev: ForgotPasswordResult | null, formData: FormData) =>
      forgotPasswordAction(prev, formData),
    null,
  );

  return (
    <div className="login-page">
      <div className="login-inner">
        <div
          className="login-bg"
          style={{
            backgroundImage:
              "url('https://trend-luxe.monamedia.net/wp-content/uploads/2024/11/11342.jpg')",
          }}
        >
          <div className="login-bg-overlay">
            <div className="login-logo-area">
              <Link href="/" className="store-logo-link">
                <svg height="50" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg" aria-label="Nike Logo">
                  <path d="M30 10 L50 50 L40 50 L30 30 L20 50 L10 50 Z" fill="white"/>
                </svg>
              </Link>
            </div>
            <div className="login-title-area">
              <h1 className="login-hero-title">Quên<br />mật khẩu?</h1>
              <p className="login-hero-sub">
                Nhập email đã đăng ký để nhận liên kết<br />đặt lại mật khẩu qua email.
              </p>
            </div>
          </div>
        </div>

        <div className="login-form-area">
          <div className="login-form-box">
            <div className="login-form-header">
              <span className="login-kicker">Khôi phục tài khoản</span>
              <h2 className="login-heading">Đặt lại mật khẩu</h2>
            </div>

            {state?.ok ? (
              <div className="success-box" role="alert">
                <p>{state.message}</p>
                <p className="form-hint">
                  Không nhận được email? Kiểm tra thư mục spam hoặc{" "}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => window.location.reload()}
                  >
                    thử lại
                  </button>
                  .
                </p>
              </div>
            ) : (
              <>
                {state && !state.ok ? (
                  <div className="error-box" role="alert">
                    {state.message}
                  </div>
                ) : null}

                <form action={formAction} className="form-stack">
                  <div className="form-field">
                    <label htmlFor="fp-email">Email đã đăng ký</label>
                    <input
                      type="email"
                      id="fp-email"
                      name="email"
                      className="form-input"
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      autoFocus
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-submit"
                    disabled={isPending}
                  >
                    {isPending ? "Đang gửi…" : "Gửi liên kết đặt lại"}
                  </button>
                </form>
              </>
            )}

            <div className="login-links">
              <Link href="/login" className="link-back">
                ← Quay lại đăng nhập
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
