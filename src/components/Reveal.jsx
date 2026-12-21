import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Reveal({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  y = 26,
  variant = 'fade',
  once = true,
  ...rest
}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(element, { clearProps: 'all' });
      return undefined;
    }

    const context = gsap.context(() => {
      const trigger = { trigger: element, start: 'top 88%', once };
      if (variant === 'image') {
        gsap.fromTo(
          element,
          { clipPath: 'inset(0 0 100% 0)', scale: 1.04 },
          {
            clipPath: 'inset(0 0 0% 0)',
            scale: 1,
            duration: 1.25,
            ease: 'power3.out',
            delay,
            scrollTrigger: trigger,
          },
        );
      } else if (variant === 'line') {
        gsap.fromTo(
          element,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 1,
            ease: 'power2.out',
            delay,
            scrollTrigger: trigger,
          },
        );
      } else {
        gsap.fromTo(
          element,
          { y, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.95,
            ease: 'power3.out',
            delay,
            scrollTrigger: trigger,
          },
        );
      }
    }, ref);

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => {
      window.clearTimeout(refresh);
      context.revert();
    };
  }, [delay, once, variant, y]);

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}
