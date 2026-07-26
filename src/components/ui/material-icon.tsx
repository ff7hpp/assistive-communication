interface MaterialIconProps {
  name: string;
  className?: string;
  label?: string;
}

export function MaterialIcon({
  name,
  className = "",
  label,
}: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {name}
    </span>
  );
}
