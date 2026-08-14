import { avatarDataUri, DEFAULT_AVATAR_ID } from "../../lib/avatars";

/**
 * Unified avatar for customers (cartoon avatarId preferred over photoURL so Google
 * users still show the avatar they chose; admin sees the same) and writers.
 */
export default function UserAvatar({
  user,
  name,
  photoURL,
  avatarId,
  avatarColor,
  /** Force Google/photo instead of cartoon */
  preferPhoto = false,
  size = "md",
  className = "",
}) {
  const n = name || user?.name || user?.displayName || "?";
  const photo = photoURL || user?.photoURL || "";
  const aid = avatarId || user?.avatarId || (user?.role === "customer" ? DEFAULT_AVATAR_ID : "");
  const color = avatarColor || user?.avatarColor || "#007BFF";
  // Prefer chosen cartoon for customers (including Google) so client + admin match.
  const useCartoon = !!aid && !preferPhoto;

  const sizeClass =
    size === "sm"
      ? "h-8 w-8 text-[0.65rem]"
      : size === "lg"
        ? "h-14 w-14 text-base"
        : size === "xl"
          ? "h-20 w-20 text-lg"
          : "h-11 w-11 text-sm";

  const initials =
    String(n)
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  if (useCartoon) {
    return (
      <img
        src={avatarDataUri(aid)}
        alt=""
        className={`${sizeClass} shrink-0 rounded-full border border-line object-cover ${className}`}
      />
    );
  }
  if (photo) {
    return (
      <img
        src={photo}
        alt=""
        className={`${sizeClass} shrink-0 rounded-full border border-line object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${sizeClass} ${className}`}
      style={{ background: color }}
      aria-hidden
    >
      {initials}
    </div>
  );
}
