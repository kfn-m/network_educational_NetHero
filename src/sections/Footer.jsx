export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <p className="eyebrow">EDUMEDIA · FINAL PROJECT</p>
          <h2 className="site-footer__title">
            الرحلة تنتهي حيث بدأت: <span>اسم يتحوّل إلى عنوان</span>
          </h2>
          <p className="site-footer__lead">
            NetHero منصة تعليمية تفاعلية من صفحة واحدة. كل مشهد هنا مبني بالكود، وكل
            حركة مرتبطة بموضع التمرير، حتى تعود إلى أي فكرة متى شئت.
          </p>
        </div>

        <div className="site-footer__meta">
          <span>
            <b>STACK</b> React · three.js · GSAP · anime.js
          </span>
          <span>
            <b>MODULE</b> Multimedia Development
          </span>
          <span>
            <b>YEAR</b> 2026 / 2027
          </span>
          <span>
            <b>UNIV</b> 8 May 1945 · Guelma
          </span>
        </div>
      </div>

      <div className="site-footer__bottom">
        <span>NetHero — مشروع تعليمي تفاعلي.</span>
        <span className="mono">BUILD 0.5 · PHASE 3</span>
      </div>

      <div className="site-footer__refs">
        <p className="eyebrow">مراجع المحتوى</p>
        <ul>
          <li>Kurose &amp; Ross — Computer Networking: A Top-Down Approach</li>
          <li>Cisco Networking Basics</li>
          <li>
            RFC 791 (IPv4) · RFC 8200 (IPv6) · RFC 826 (ARP) · RFC 2131 (DHCP) ·
            RFC 1035 (DNS)
          </li>
          <li>Cloudflare Learning Center — OSI, DNS, DHCP</li>
        </ul>
      </div>
    </footer>
  );
}
