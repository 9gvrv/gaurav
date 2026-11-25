import type { SVGProps } from "react";

type ProfileAvatarProps = SVGProps<SVGSVGElement>;

/** Self-contained pixel-art avatar, so the page makes no external requests. */
export function ProfileAvatar(props: ProfileAvatarProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="Pixel-art creeper avatar"
      shapeRendering="crispEdges"
      {...props}
    >
      <rect width="64" height="64" fill="#4E7A32" />
      <rect width="64" height="4" fill="#5C8C3A" />
      <rect y="60" width="64" height="4" fill="#3D6127" />
      <rect x="4" y="4" width="4" height="4" fill="#6A9C45" />
      <rect x="56" y="8" width="4" height="4" fill="#3D6127" />
      <rect x="8" y="52" width="4" height="4" fill="#3D6127" />
      <rect x="52" y="52" width="4" height="4" fill="#6A9C45" />
      <rect x="12" y="12" width="12" height="16" fill="#11120E" />
      <rect x="40" y="12" width="12" height="16" fill="#11120E" />
      <rect x="28" y="30" width="8" height="8" fill="#11120E" />
      <rect x="20" y="42" width="24" height="6" fill="#11120E" />
      <rect x="24" y="48" width="6" height="8" fill="#11120E" />
      <rect x="34" y="48" width="6" height="8" fill="#11120E" />
    </svg>
  );
}
