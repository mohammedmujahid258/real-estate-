import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

export function Footer() {
  const [footerRef, footerVisible] = useRevealOnScroll({ threshold: 0.2 });

  return (
    <footer className="site-footer">
      <div
        ref={footerRef}
        className={`container footer-inner reveal-item ${footerVisible ? 'is-visible' : ''}`}
      >
        <span className="footer-brand">
          APEX<span className="brand-accent">TIMELAPSE</span>
        </span>
        <span className="footer-note mono">
          240-FRAME CONSTRUCTION ARCHIVE &bull; 1920&times;1080 SEQUENCE
        </span>
      </div>
    </footer>
  );
}
