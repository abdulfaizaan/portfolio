'use client';

import { useEffect } from 'react';

export default function Effects() {
  useEffect(() => {
    // Preloader counter
    let n = 0;
    const pct = setInterval(() => {
      n = Math.min(100, n + 13);
      const el = document.getElementById('loadPct');
      if (el) el.textContent = String(n).padStart(2, '0') + '%';
      if (n >= 100) clearInterval(pct);
    }, 100);
    const done = setTimeout(() => {
      document.getElementById('preloader')?.classList.add('done');
    }, 1250);

    // Scroll-reveal animation
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );

    const observe = (root) => {
      if (root.nodeType === 1 && root.classList?.contains('reveal')) observer.observe(root);
      root.querySelectorAll?.('.reveal').forEach((el) => observer.observe(el));
    };
    observe(document);

    // Nodes added later (e.g. router.refresh after admin edits) must animate too
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) for (const node of m.addedNodes) observe(node);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearInterval(pct);
      clearTimeout(done);
      observer.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
