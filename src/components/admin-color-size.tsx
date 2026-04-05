"use client";

import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useToast } from "@/components/toast-provider";

type Props = {
  productId?: bigint;
  colors: string[];
  sizes: string[];
  onChange: (colors: string[], sizes: string[]) => void;
};

const COLOR_PRESETS = [
  { name: "Đen", value: "#171717" },
  { name: "Trắng", value: "#f5f5f5" },
  { name: "Xám", value: "#9ca3af" },
  { name: "Đỏ", value: "#dc2626" },
  { name: "Xanh navy", value: "#1e3a5f" },
  { name: "Xanh dương", value: "#2563eb" },
  { name: "Xanh lá", value: "#16a34a" },
  { name: "Vàng", value: "#ca8a04" },
  { name: "Cam", value: "#ea580c" },
  { name: "Hồng", value: "#db2777" },
  { name: "Tím", value: "#7c3aed" },
  { name: "Beige", value: "#d4b896" },
  { name: "Nâu", value: "#78350f" },
];

export function AdminColorSize({ productId, colors, sizes, onChange }: Props) {
  const [newColor, setNewColor] = useState("");
  const [newSize, setNewSize] = useState("");

  function addColor(color: string) {
    const trimmed = color.trim();
    if (!trimmed || colors.includes(trimmed)) return;
    onChange([...colors, trimmed], sizes);
    setNewColor("");
  }

  function addSize(size: string) {
    const trimmed = size.trim();
    if (!trimmed || sizes.includes(trimmed)) return;
    onChange(colors, [...sizes, trimmed]);
    setNewSize("");
  }

  function removeColor(color: string) {
    onChange(colors.filter((c) => c !== color), sizes);
  }

  function removeSize(size: string) {
    onChange(colors, sizes.filter((s) => s !== size));
  }

  function togglePreset(colorName: string) {
    if (colors.includes(colorName)) {
      onChange(colors.filter((c) => c !== colorName), sizes);
    } else {
      onChange([...colors, colorName], sizes);
    }
  }

  function toggleSizeQuick(sz: string) {
    if (sizes.includes(sz)) removeSize(sz);
    else addSize(sz);
  }

  return (
    <div className="admin-form-card">
      <h2 className="admin-form-card__title">Màu sắc & Kích cỡ</h2>

      {/* Màu sắc */}
      <div className="form-field">
        <label>Màu sắc</label>
        <div className="color-size-tags">
          {colors.length === 0 && (
            <span style={{ color: "#9ca3af", fontSize: "0.78rem" }}>Chưa chọn màu nào</span>
          )}
          {colors.map((c) => (
            <span key={c} className="color-size-tag">
              {c}
              <button
                type="button"
                onClick={() => removeColor(c)}
                aria-label={`Xóa ${c}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>

        <div className="color-presets">
          {COLOR_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              title={p.name}
              className={`color-preset-btn ${colors.includes(p.name) ? "is-active" : ""}`}
              style={{ backgroundColor: p.value }}
              onClick={() => togglePreset(p.name)}
            >
              {colors.includes(p.name) && (
                <span className="color-preset-check">✓</span>
              )}
            </button>
          ))}
        </div>

        <div className="input-slug-wrap" style={{ marginTop: "0.5rem" }}>
          <input
            type="text"
            className="form-input"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); addColor(newColor); }
            }}
            placeholder="Nhập tên màu khác (VD: Hồng sen)"
          />
          <button
            type="button"
            className="btn-secondary"
            style={{ flexShrink: 0, fontSize: "0.78rem", padding: "0.5rem 0.75rem" }}
            onClick={() => addColor(newColor)}
          >
            Thêm
          </button>
        </div>
      </div>

      {/* Kích cỡ */}
      <div className="form-field">
        <label>Kích cỡ</label>
        <div className="color-size-tags">
          {sizes.length === 0 && (
            <span style={{ color: "#9ca3af", fontSize: "0.78rem" }}>Chưa chọn kích cỡ nào</span>
          )}
          {sizes.map((s) => (
            <span key={s} className="color-size-tag">
              {s}
              <button
                type="button"
                onClick={() => removeSize(s)}
                aria-label={`Xóa ${s}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>

        <div className="size-quick-btns" style={{ marginTop: "0.5rem", display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {["XS", "S", "M", "L", "XL", "2XL", "3XL", "28", "29", "30", "31", "32", "33", "34", "36", "38", "40", "41", "42", "43", "44"].map((sz) => (
            <button
              key={sz}
              type="button"
              className={`size-quick-btn ${sizes.includes(sz) ? "is-selected" : ""}`}
              onClick={() => toggleSizeQuick(sz)}
            >
              {sz}
            </button>
          ))}
        </div>

        <div className="input-slug-wrap" style={{ marginTop: "0.5rem" }}>
          <input
            type="text"
            className="form-input"
            value={newSize}
            onChange={(e) => setNewSize(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); addSize(newSize); }
            }}
            placeholder="Nhập kích cỡ khác (VD: 35, UNIQUE)"
          />
          <button
            type="button"
            className="btn-secondary"
            style={{ flexShrink: 0, fontSize: "0.78rem", padding: "0.5rem 0.75rem" }}
            onClick={() => addSize(newSize)}
          >
            Thêm
          </button>
        </div>
      </div>
    </div>
  );
}
