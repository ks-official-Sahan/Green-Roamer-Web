// next/image loader. The app has no local photos to pre-resize, so this only keeps
// next/image off Vercel's metered resizer: Cloudinary URLs are resized by Cloudinary,
// every other src goes out unchanged.
// shortcut: no build-time resize (LakeViewVilla's scripts/resize-photos.mjs); add it if photos move into public/.

/** Widths next/image asks for; also next.config's deviceSizes. */
export const WIDTHS = [384, 768, 1280, 1920];

const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

export default function loader({ src, width }) {
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS.at(-1);
  const m = CLOUDINARY.exec(src);
  return m ? `${m[1]}w_${w},q_auto,f_auto/${m[2]}` : src;
}
