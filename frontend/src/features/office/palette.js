// Shared role identity for timeline, roster, clothing and desk details.
export const rolePalette = {
  ceo: { color: "#1E293B", pill: "#1E293B", ink: "#FFFFFF", chair: "#3B82F6" },
  "tech-lead": {
    color: "#EAB308",
    pill: "#FEF3C7",
    ink: "#713F12",
    chair: "#FACC15",
  },
  frontend: {
    color: "#2563EB",
    pill: "#2563EB",
    ink: "#FFFFFF",
    chair: "#FACC15",
  },
  backend: {
    color: "#F97316",
    pill: "#C2410C",
    ink: "#FFFFFF",
    chair: "#14B8A6",
  },
  database: {
    color: "#FB7185",
    pill: "#BE185D",
    ink: "#FFFFFF",
    chair: "#3B82F6",
  },
  qa: { color: "#14B8A6", pill: "#0F766E", ink: "#FFFFFF", chair: "#FB7185" },
  "code-review": {
    color: "#0EA5E9",
    pill: "#0369A1",
    ink: "#FFFFFF",
    chair: "#FACC15",
  },
  devops: {
    color: "#F97316",
    pill: "#C2410C",
    ink: "#FFFFFF",
    chair: "#14B8A6",
  },
};

export const roleStyle = (id) => {
  const role = rolePalette[id] || rolePalette.ceo;
  return {
    "--role-color": role.color,
    "--role-pill": role.pill,
    "--role-ink": role.ink,
  };
};
