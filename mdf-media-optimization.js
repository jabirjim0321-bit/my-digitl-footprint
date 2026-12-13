/* MY DIGITAL FOOTPRINT — safe media loading optimization
 * Does not rename, move, compress, replace, or delete any stored media.
 * Defers off-screen images and public gallery video metadata until needed.
 */
(() => {
  'use strict';

  const optimizeImage = (img) => {
    if (!(img instanceof HTMLImageElement)) return;
    if (img.id === 'lbImg' || img.dataset.mdfKeepEager === 'true') {
      img.decoding = 'async';
      return;
    }

    // The browser loads lazy images shortly before they enter the viewport.
    img.loading = 'lazy';
    img.decoding = 'async';

    // Avoid competing with essential page resources for network priority.
    if (!img.hasAttribute('fetchpriority')) {
      img.setAttribute('fetchpriority', 'low');
    }
  };

  const optimizeVideo = (video) => {
    if (!(video instanceof HTMLVideoElement)) return;

    // Public gallery cards are not the active player. Wait until a visitor presses Play.
    // Keep the app's main player behavior unchanged.
    if (video.closest('.mdf-public-media-card')) {
      video.preload = 'none';
    }
  };

  const processNode = (node) => {
    if (!(node instanceof Element)) return;

    if (node.matches('img')) optimizeImage(node);
    if (node.matches('video')) optimizeVideo(node);

    node.querySelectorAll?.('img').forEach(optimizeImage);
    node.querySelectorAll?.('video').forEach(optimizeVideo);
  };

  const start = () => {
    document.querySelectorAll('img').forEach(optimizeImage);
    document.querySelectorAll('video').forEach(optimizeVideo);

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'childList') {
          record.addedNodes.forEach(processNode);
        } else if (record.type === 'attributes') {
          processNode(record.target);
        }
      }
    });

    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['src', 'srcset']
    });

    window.MDFMediaOptimization = {
      enabled: true,
      note: 'Off-screen images are lazy-loaded; public gallery video metadata is deferred.'
    };
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
