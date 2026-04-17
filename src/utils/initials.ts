function isPlaceholderName(value?: string | null) {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return ["istifadəçi", "user", "ss", "skillswap user"].includes(normalized);
}

export function getInitials(name?: string | null): string {
  if (!name || !name.trim() || isPlaceholderName(name)) return "SS";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

export function splitDisplayName(name?: string | null) {
  if (!name || isPlaceholderName(name)) {
    return { firstName: "", lastName: "" };
  }

  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.length > 1 ? parts.slice(1).join(" ") : ""
  };
}

export function getDisplayName(params: {
  displayName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}) {
  const maybeDisplay = params.displayName?.trim();
  if (maybeDisplay && !isPlaceholderName(maybeDisplay)) {
    return maybeDisplay;
  }

  const fullName = `${params.firstName || ""} ${params.lastName || ""}`.trim();
  if (fullName) return fullName;
  if (params.email) return params.email.split("@")[0];
  return "İstifadəçi";
}