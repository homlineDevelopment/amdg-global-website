/**
 * The AMDG logo as a 3D object: it turns toward the cursor (or finger), driven by
 * useLogoTilt, which writes --lrx/--lry on .logo-3d-inner. A single flat image: a
 * darkened depth copy used to sit behind it, but it showed as a ghost under the
 * "AMDG GROUP" lettering, so it was removed.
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
}

export default function Logo3D({ className = "", imgClassName = "", alt = `${company.name} logo`, motion = "none" }: Logo3DProps) {
  return (
    <span className={`logo-3d ${motion !== "none" ? `is-${motion}` : ""} ${className}`}>
      <span className="logo-3d-inner">
        <Picture src={company.logo} alt={alt} className={`${imgClassName} logo-3d-front`} />
      </span>
    </span>
  );
}
