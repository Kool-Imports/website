'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Sincroniza:
 * 1) Clase `html.js` y observador de entrada única `[data-reveal]` / `[data-shutter]`
 * 2) Reproducción responsable de `<video data-ambient-video>` solo en vista y sin reduced-motion
 * 3) Sincronización accesible de `:user-invalid` con `aria-invalid`, `aria-describedby` y región `aria-live="polite"`
 *    siguiendo la guía `validate-input-after-interaction` de Modern Web Guidance.
 */
export function ClientExperienceManager() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add('js');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // 1. Entradas coreografiadas (una sola vez por sección/elemento)
    const revealTargets = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal], [data-shutter]')
    );

    if (reducedMotion.matches) {
      revealTargets.forEach((el) => el.classList.add('is-in'));
    } else if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
      );
      revealTargets.forEach((el) => io.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('is-in'));
    }

    // 2. Videos de atmósfera: pausar fuera de vista o bajo prefers-reduced-motion
    const videos = Array.from(document.querySelectorAll<HTMLVideoElement>('video[data-ambient-video]'));
    const inViewVideos = new Set<HTMLVideoElement>();

    const syncVideo = (video: HTMLVideoElement) => {
      if (reducedMotion.matches) {
        video.pause();
        return;
      }
      if (inViewVideos.has(video)) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    let videoObserver: IntersectionObserver | null = null;
    if (videos.length > 0 && 'IntersectionObserver' in window) {
      videoObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const v = entry.target as HTMLVideoElement;
            if (entry.isIntersecting) inViewVideos.add(v);
            else inViewVideos.delete(v);
            syncVideo(v);
          }
        },
        { threshold: 0.2 }
      );
      videos.forEach((v) => videoObserver?.observe(v));
    }

    const handleMotionChange = () => {
      videos.forEach((v) => syncVideo(v));
    };
    reducedMotion.addEventListener('change', handleMotionChange);

    return () => {
      videoObserver?.disconnect();
      reducedMotion.removeEventListener('change', handleMotionChange);
    };
  }, [pathname]);

  useEffect(() => {
    // 3. Sincronización ARIA para `:user-invalid` + fallback para navegadores antiguos
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.appendChild(announcer);

    let announceTimer: ReturnType<typeof setTimeout> | undefined;
    let announcedField: HTMLElement | null = null;
    const flagged = new WeakSet<HTMLElement>();
    const announced = new WeakSet<HTMLElement>();
    const dirtyFallback = new WeakMap<HTMLElement, { interacted: boolean; blurred: boolean }>();
    const supportsUserInvalid =
      typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length > 0) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announceError = (
      el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    ) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorNode = document.getElementById(errorId);
      if (!errorNode) return;
      const labelText = el.labels?.[0]?.textContent?.trim();
      const prefix = labelText ? `${labelText}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = `${prefix}${errorNode.textContent?.replace(/\s+/g, ' ').trim() || ''}`;
      }, 450);
    };

    const syncAria = (target: EventTarget | null, shouldAnnounce = false) => {
      if (
        !(
          target instanceof HTMLInputElement ||
          target instanceof HTMLSelectElement ||
          target instanceof HTMLTextAreaElement
        )
      ) {
        return;
      }

      let isInvalid = false;
      if (supportsUserInvalid) {
        isInvalid = target.matches(':user-invalid');
      } else {
        const st = dirtyFallback.get(target);
        isInvalid = Boolean(st?.interacted && st?.blurred && !target.validity.valid);
        target.classList.toggle('user-invalid-fallback', isInvalid);
        target.classList.toggle(
          'user-valid-fallback',
          Boolean(st?.interacted && st?.blurred && target.validity.valid)
        );
      }

      if (isInvalid) {
        if (shouldAnnounce && !announced.has(target)) {
          announceError(target);
          announced.add(target);
        }
        target.setAttribute('aria-invalid', 'true');
        linkError(target, true);
        flagged.add(target);
      } else if (flagged.has(target) || target.getAttribute('aria-invalid') !== 'true') {
        target.setAttribute('aria-invalid', 'false');
        linkError(target, false);
        flagged.delete(target);
        announced.delete(target);
        if (announcedField === target) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    document.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el, false));

    const onBlur = (e: Event) => {
      if (e.target instanceof HTMLElement && !supportsUserInvalid) {
        const prev = dirtyFallback.get(e.target) || { interacted: false, blurred: false };
        prev.blurred = true;
        dirtyFallback.set(e.target, prev);
      }
      syncAria(e.target, true);
    };

    const onInput = (e: Event) => {
      if (e.target instanceof HTMLElement && !supportsUserInvalid) {
        const prev = dirtyFallback.get(e.target) || { interacted: false, blurred: false };
        prev.interacted = true;
        dirtyFallback.set(e.target, prev);
      }
      syncAria(e.target, false);
    };

    const onChange = (e: Event) => syncAria(e.target, true);

    const onInvalid = (e: Event) => {
      if (e.target instanceof HTMLElement) {
        announced.add(e.target);
        dirtyFallback.set(e.target, { interacted: true, blurred: true });
      }
      syncAria(e.target, false);
    };

    document.addEventListener('blur', onBlur, true);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange, true);
    document.addEventListener('invalid', onInvalid, true);

    return () => {
      clearTimeout(announceTimer);
      announcer.remove();
      document.removeEventListener('blur', onBlur, true);
      document.removeEventListener('input', onInput);
      document.removeEventListener('change', onChange, true);
      document.removeEventListener('invalid', onInvalid, true);
    };
  }, [pathname]);

  return null;
}
