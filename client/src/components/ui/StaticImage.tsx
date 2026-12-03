import { getImageProps, type ImageProps } from 'next/image';

type StaticImageProps = Omit<ImageProps, 'placeholder' | 'blurDataURL' | 'onLoad' | 'onError' | 'preload' | 'priority'>;

/**
 * An optimised image (next/image's sizes, srcset and formats) rendered on the
 * server, with no client code. next/image itself is a client component, so
 * every page that used it shipped and hydrated it just to show still images.
 * No placeholder: nothing would remove it. For the largest image above the
 * fold, pass `loading="eager"` and `fetchPriority="high"`.
 */
export default function StaticImage(props: StaticImageProps) {
  const { props: img } = getImageProps(props);
  // These are next/image's own <img> props, so the optimisation is kept.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...img} alt={img.alt} />;
}
