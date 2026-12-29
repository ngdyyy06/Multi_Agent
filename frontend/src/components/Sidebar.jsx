import { NavLink } from "react-router";
import { House, Box, UsersRound, Settings2 } from "lucide-react";

export default function Sidebar({ onSettings }) {
  return (
    <aside className="office-rail" aria-label="Điều hướng Agent Office">
      <NavLink className="office-brand" to="/" aria-label="Duy Nguyen — Home">
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <rect x="2" y="2" width="38" height="38" rx="11" fill="#2563EB" />
          <path d="M2 29v3a8 8 0 0 0 8 8h9l-7-11z" fill="#14B8A6" />
          <circle cx="38" cy="6" r="5" fill="#FACC15" />
          <text
            x="21"
            y="27"
            textAnchor="middle"
            fill="white"
            fontSize="17"
            fontWeight="700"
            letterSpacing="-1"
          >
            DN
          </text>
        </svg>
      </NavLink>
      <nav className="office-rail-nav" aria-label="Các trang">
        {[
          ["/", House, "Home"],
          ["/van-phong", Box, "Văn phòng Agent"],
          ["/agents", UsersRound, "Danh sách Agent"],
        ].map(([to, Icon, label]) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `office-rail-item ${isActive ? "active" : ""}`
            }
            aria-label={label}
          >
            <Icon size={24} aria-hidden="true" />
            <span className="office-rail-tooltip">{label}</span>
          </NavLink>
        ))}
        {onSettings && (
          <button
            className="office-rail-item"
            aria-label="Thiết lập mô phỏng"
            onClick={onSettings}
          >
            <Settings2 size={24} />
            <span className="office-rail-tooltip">Thiết lập mô phỏng</span>
          </button>
        )}
      </nav>
      <span className="office-director" aria-label="Duy Nguyen — Giám đốc">
        DN
      </span>
    </aside>
  );
}
