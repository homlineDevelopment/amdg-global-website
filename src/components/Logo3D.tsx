/**
 * The AMDG logo as a 3D object: it turns toward the cursor (or finger), driven by
 * useLogoTilt, which writes --lrx/--lry on .logo-3d-inner. A darkened copy sits
 * behind it (translateZ) so turning it reveals depth, like a thick badge.
 * Float/bob animations go on the outer wrapper (`motion`), so both layers move together.
 * Used for every logo: header, footer, hero, intro, and post viewer avatars.
 */
import Picture from "@/components/Picture";
import { company } from "@/data/site";

interface Logo3DProps {
  /** Classes for the outer wrapper (positioning, entry/exit animations). */
  className?: string;
  /** Classes for the logo image(s) (size, glow). */
  imgClassName?: string;
  alt?: string;
  /** Idle motion of the whole object. */
  motion?: "float" | "bob" | "none";
  /** Show the back layer (off for tiny logos). */
  depth?: boolean;
}

export default function Logo3D({ className = "", imgClassName = "", alt = `${company.name} logo`, motion = "none", depth = true }: Logo3DProps) {
  return (
    <span className={`logo-3d ${motion !== "none" ? `is-${motion}` : ""} ${className}`}>
      <span className="logo-3d-inner">
        {depth && <Picture src={company.logo} alt="" aria-hidden="true" className={`${imgClassName} logo-3d-back`} />}
        <Picture src={company.logo} alt={alt} className={`${imgClassName} logo-3d-front`} />
      </span>
    </span>
  );
}
