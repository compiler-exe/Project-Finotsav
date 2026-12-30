import Link from "next/link";
import { ignoreRepeats } from "./ignoreRepeats";

type CutActionProps = {
  children: string;
  variant: "solid" | "outline";
} & ({ href: string; onClick?: never } | { href?: never; onClick: () => void });

const outerClasses = {
  solid:
    "jolt cut-corner-[20px] bg-lime px-7 py-[19px] text-ink transition-colors hover:bg-paper focus-visible:-outline-offset-6 focus-visible:outline-ink",
  outline:
    "jolt group cut-corner-[20px] bg-pink p-[3px] focus-visible:outline-none",
};

/** The large call-to-action with a clipped corner, as a link or a button. */
export function CutAction({
  children,
  variant,
  href,
  onClick,
}: CutActionProps) {
  const label =
    variant === "solid" ? (
      children
    ) : (
      <span className="cut-corner-[19px] block bg-ink px-[25px] py-4 text-pink outline-lime transition-colors group-hover:text-paper group-focus-visible:outline-2 group-focus-visible:-outline-offset-6">
        {children}
      </span>
    );

  if (href !== undefined) {
    return (
      <Link href={href} className={outerClasses[variant]}>
        {label}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      onKeyDown={ignoreRepeats}
      className={`cursor-pointer ${outerClasses[variant]}`}
    >
      {label}
    </button>
  );
}
