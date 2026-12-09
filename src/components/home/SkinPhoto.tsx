/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

/**
 * Real skin photographs from the ISIC Archive (isic-archive.com), all CC0 (public domain).
 * Clinical = taken with a normal camera; dermoscopic = taken through a dermatoscope.
 * Replace with the product's own consented photos when available.
 */
export const SKIN_PHOTOS = {
  /** clinical · common mole, centred (ISIC_5879786) */
  moleClinical: "https://isic-archive.s3.us-east-1.amazonaws.com/images/ISIC_5879786.jpg",
  /** clinical · small mole (ISIC_5083884) */
  moleSmall: "https://isic-archive.s3.us-east-1.amazonaws.com/images/ISIC_5083884.jpg",
  /** dermoscopic · benign nevus (ISIC_0000001) */
  nevusDermoscopic: "https://isic-archive.s3.us-east-1.amazonaws.com/images/ISIC_0000001.jpg",
  /** dermoscopic · benign nevus (ISIC_0000017) */
  nevusTracked: "https://isic-archive.s3.us-east-1.amazonaws.com/images/ISIC_0000017.jpg",
} as const;

type SkinPhotoProps = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** zoom into the centre of the frame, e.g. 1.4 */
  zoom?: number;
  /** "x% y%" focal point */
  focus?: string;
  /** soft AI attention overlay */
  heatmap?: boolean;
  priority?: boolean;
};

export function SkinPhoto({ src, alt, className, imgClassName, zoom = 1, focus = "50% 50%", heatmap, priority }: SkinPhotoProps) {
  return (
    <div className={cn("relative overflow-hidden bg-[#e9c9b2]", className)}>
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={cn("h-full w-full select-none object-cover transition-transform duration-500", imgClassName)}
        style={{ objectPosition: focus, transform: zoom !== 1 ? `scale(${zoom})` : undefined, transformOrigin: focus }}
      />
      {heatmap && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-multiply opacity-80"
          style={{
            background:
              "radial-gradient(28% 26% at 50% 50%, rgba(239,68,68,.85), rgba(250,204,21,.55) 55%, rgba(59,130,246,.25) 80%, transparent 100%)",
          }}
        />
      )}
    </div>
  );
}
