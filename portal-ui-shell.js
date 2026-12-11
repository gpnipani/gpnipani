/* Gram Panchayat Portal — Uniform Minimal Subpage Header/Footer, Working Font Zoom, Emoji Fallback & Skeleton Shimmer */
(function () {
    'use strict';

    const FONT_KEY = 'gp_font_scale_v1';
    const THEME_KEY = 'gp_theme_v5';

    function getCurrentPageName() {
        try {
            const p = (window.location && window.location.pathname) ? window.location.pathname : '';
            const seg = p.split('/').filter(Boolean).pop() || '';
            return seg.toLowerCase();
        } catch (e) {
            return '';
        }
    }

    const pageName = getCurrentPageName();
    const isHomePage = (pageName === '' || pageName === 'index.html' || pageName === 'index');

    // 1. Working Font Scale (CSS zoom scales px-sized typography reliably across all 17 pages)
    function applyFontScaleNow(val) {
        const scale = Math.min(1.24, Math.max(0.86, Math.round(Number(val || 1) * 100) / 100));
        try { localStorage.setItem(FONT_KEY, String(scale)); } catch (e) {}
        try {
            document.documentElement.style.zoom = String(scale);
            document.documentElement.style.fontSize = (scale * 100) + '%';
        } catch (e) {}
        document.querySelectorAll('.font-size-btn, .gp-min-fbtn').forEach(btn => {
            const mode = btn.getAttribute('data-fscale');
            btn.classList.remove('active');
            if (mode === 'reset' && Math.abs(scale - 1) < 0.02) btn.classList.add('active');
            else if (mode === 'inc' && scale > 1.02) btn.classList.add('active');
            else if (mode === 'dec' && scale < 0.98) btn.classList.add('active');
        });
    }

    window.adjustPortalFontScale = function (delta) {
        let cur = 1;
        try { cur = Number(localStorage.getItem(FONT_KEY) || '1') || 1; } catch (e) {}
        applyFontScaleNow(cur + Number(delta || 0));
    };

    window.resetPortalFontScale = function () {
        applyFontScaleNow(1);
    };

    // 2. Unified Theme Toggle helper for minimal header
    function getSavedTheme() {
        try { return localStorage.getItem(THEME_KEY) || 'light'; } catch (e) { return 'light'; }
    }

    function syncMinimalThemeBtn() {
        const th = document.documentElement.getAttribute('data-theme') || getSavedTheme();
        const btn = document.getElementById('gpMinThemeBtn');
        if (btn) {
            btn.innerHTML = th === 'dark' ? '☀ लाईट' : '🌙 डार्क';
            btn.setAttribute('title', th === 'dark' ? 'लाईट मोड चालू करा' : 'डार्क मोड चालू करा');
        }
    }

    window.togglePortalMinTheme = function () {
        if (typeof window.toggleTheme === 'function') {
            window.toggleTheme();
        } else {
            const cur = document.documentElement.getAttribute('data-theme') || getSavedTheme();
            const nxt = cur === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem(THEME_KEY, nxt); } catch (e) {}
            document.documentElement.setAttribute('data-theme', nxt);
        }
        syncMinimalThemeBtn();
    };

    // 3. Inject global CSS: Emoji font fallback + Skeleton Shimmer + Uniform Minimal Header/Footer
    function injectShellStyles() {
        if (document.getElementById('gpUiShellStyle')) return;
        const st = document.createElement('style');
        st.id = 'gpUiShellStyle';
        st.textContent = [
            "body, button, input, select, textarea, a, span, div, h1, h2, h3, h4, p, td, th, li {",
            "  font-family: 'Khand', 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;",
            "}",
            ":root { --gp-shim-base: #e2e8f0; --gp-shim-hi: #f8fafc; }",
            "[data-theme='dark'] { --gp-shim-base: #1e293b; --gp-shim-hi: #334155; }",
            "@keyframes gpShimmerWave { 0% { background-position: -700px 0; } 100% { background-position: 700px 0; } }",
            ".gp-skeleton-line, .skeleton-box {",
            "  background: linear-gradient(90deg, var(--gp-shim-base) 25%, var(--gp-shim-hi) 50%, var(--gp-shim-base) 75%);",
            "  background-size: 1400px 100%;",
            "  animation: gpShimmerWave 1.35s infinite linear;",
            "  border-radius: 8px;",
            "}",
            ".gp-skeleton-card {",
            "  background: var(--bg-card, #ffffff); border: 1.5px solid var(--border-color, #e2e8f0);",
            "  border-radius: 14px; padding: 18px; margin-bottom: 14px;",
            "  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);",
            "}",
            "#gpPageShimmerOverlay {",
            "  position: fixed; inset: 0; z-index: 99980; background: var(--bg-body, #f8fafc);",
            "  display: flex; flex-direction: column; align-items: center; justify-content: flex-start;",
            "  padding: 24px 16px; transition: opacity 0.25s ease, visibility 0.25s ease;",
            "}",
            "#gpPageShimmerOverlay.gp-shim-hidden { opacity: 0; visibility: hidden; pointer-events: none; }",
            ".gp-shim-wrap { width: 100%; max-width: 980px; }",
            ".gp-shim-bar { height: 54px; width: 100%; margin-bottom: 18px; border-radius: 12px; }",
            ".gp-shim-hero { height: 110px; width: 100%; margin-bottom: 18px; border-radius: 14px; }",
            ".gp-shim-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }",
            ".gp-min-header {",
            "  position: sticky; top: 0; z-index: 9500;",
            "  background: var(--secondary, #1e3a8a); color: #ffffff;",
            "  border-bottom: 3px solid var(--primary, #ea580c);",
            "  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.14);",
            "}",
            ".gp-min-header-inner {",
            "  max-width: 1260px; margin: 0 auto; padding: 9px 16px;",
            "  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;",
            "}",
            ".gp-min-brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #ffffff; }",
            ".gp-min-emblem {",
            "  width: 38px; height: 38px; border-radius: 10px; background: var(--primary, #ea580c);",
            "  display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #fff;",
            "}",
            ".gp-min-title { font-size: 20px; font-weight: 700; line-height: 1.15; color: #ffffff; }",
            ".gp-min-sub { font-size: 13px; color: #dbeafe; line-height: 1.15; }",
            ".gp-min-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }",
            ".gp-min-home-btn {",
            "  background: rgba(255,255,255,0.14); color: #fde047; border: 1px solid rgba(253,224,71,0.45);",
            "  border-radius: 9px; padding: 5px 12px; font-size: 14.5px; font-weight: 700; text-decoration: none;",
            "  display: inline-flex; align-items: center; gap: 5px;",
            "}",
            ".gp-min-home-btn:hover { background: #fde047; color: #0f172a; }",
            ".gp-min-fgroup {",
            "  display: inline-flex; align-items: center; gap: 3px; padding: 2px 5px;",
            "  border-radius: 9px; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.28);",
            "}",
            ".gp-min-fbtn {",
            "  background: transparent; color: #ffffff; border: none; border-radius: 6px;",
            "  padding: 2px 7px; font-size: 13.5px; font-weight: 700; cursor: pointer;",
            "}",
            ".gp-min-fbtn:hover, .gp-min-fbtn.active { background: #fde047; color: #0f172a; }",
            ".gp-min-theme-btn {",
            "  background: rgba(255,255,255,0.14); color: #ffffff; border: 1px solid rgba(255,255,255,0.28);",
            "  border-radius: 9px; padding: 5px 11px; font-size: 14px; font-weight: 700; cursor: pointer;",
            "}",
            ".gp-min-theme-btn:hover { background: var(--primary, #ea580c); border-color: var(--primary, #ea580c); }",
            ".gp-min-footer {",
            "  background: var(--secondary, #1e3a8a); color: #e2e8f0; text-align: center;",
            "  padding: 18px 14px; margin-top: 30px; border-top: 3px solid var(--primary, #ea580c);",
            "  font-size: 15px;",
            "}",
            ".gp-min-footer a { color: #fde047; text-decoration: none; }",
            ".gp-min-footer-meta {",
            "  display: inline-flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;",
            "  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);",
            "  border-radius: 999px; padding: 4px 14px; margin-bottom: 10px; font-size: 14px;",
            "}",
            "body.gp-subpage-uniform .gp-top-bar,",
            "body.gp-subpage-uniform .gp-brand-header,",
            "body.gp-subpage-uniform .gp-action-navbar,",
            "body.gp-subpage-uniform > .top-bar,",
            "body.gp-subpage-uniform #publicPortalView > .top-bar,",
            "body.gp-subpage-uniform #publicPortalView > header,",
            "body.gp-subpage-uniform #publicPortalView > nav,",
            "body.gp-subpage-uniform #publicPortalView > footer,",
            "body.gp-subpage-uniform > footer:not(.gp-min-footer) { display: none !important; }",
            "@media (max-width: 600px) {",
            "  .gp-min-title { font-size: 17px; }",
            "  .gp-min-sub { font-size: 12px; }",
            "  .gp-min-header-inner { padding: 8px 10px; }",
            "}",
            "@media print { .gp-min-header, .gp-min-footer, #gpPageShimmerOverlay { display: none !important; } }"
        ].join("\n");
        (document.head || document.documentElement).appendChild(st);
    }

    window.buildPortalSkeletonHtml = function (rowsCount) {
        const n = Math.max(1, Number(rowsCount || 3));
        let lines = '';
        for (let i = 0; i < n; i++) {
            const w = i === 0 ? '48%' : (i % 2 === 0 ? '72%' : '92%');
            lines += `<div class="gp-skeleton-line" style="height:18px; width:${w}; margin-bottom:12px;"></div>`;
        }
        return `<div class="gp-skeleton-card">${lines}</div>`;
    };

    function showInitialShimmer() {
        if (!document.body || document.getElementById('gpPageShimmerOverlay')) return;
        const ov = document.createElement('div');
        ov.id = 'gpPageShimmerOverlay';
        ov.setAttribute('aria-hidden', 'true');
        ov.innerHTML = ''
            + '<div class="gp-shim-wrap">'
            + '  <div class="gp-skeleton-line gp-shim-bar"></div>'
            + '  <div class="gp-skeleton-line gp-shim-hero"></div>'
            + '  <div class="gp-shim-grid">'
            + '    <div class="gp-skeleton-card"><div class="gp-skeleton-line" style="height:22px;width:62%;margin-bottom:12px;"></div><div class="gp-skeleton-line" style="height:15px;width:95%;margin-bottom:8px;"></div><div class="gp-skeleton-line" style="height:15px;width:82%;"></div></div>'
            + '    <div class="gp-skeleton-card"><div class="gp-skeleton-line" style="height:22px;width:55%;margin-bottom:12px;"></div><div class="gp-skeleton-line" style="height:15px;width:92%;margin-bottom:8px;"></div><div class="gp-skeleton-line" style="height:15px;width:78%;"></div></div>'
            + '  </div>'
            + '</div>';
        document.body.appendChild(ov);

        const hideNow = function () {
            if (!ov) return;
            ov.classList.add('gp-shim-hidden');
            setTimeout(function () { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); }, 320);
        };
        if (document.readyState === 'complete') {
            setTimeout(hideNow, 260);
        } else {
            window.addEventListener('load', function () { setTimeout(hideNow, 220); }, { once: true });
            setTimeout(hideNow, 950);
        }
    }

    function mountUniformSubpageHeaderAndFooter() {
        if (isHomePage || !document.body) return;
        document.body.classList.add('gp-subpage-uniform');

        if (!document.getElementById('gpUniformMinHeader')) {
            const hdr = document.createElement('header');
            hdr.id = 'gpUniformMinHeader';
            hdr.className = 'gp-min-header';
            hdr.innerHTML = ''
                + '<div class="gp-min-header-inner">'
                + '  <a href="index.html" class="gp-min-brand">'
                + '    <div class="gp-min-emblem">'
                + '      <svg style="width:22px;height:22px;stroke:currentColor;stroke-width:2.2;fill:none;" viewBox="0 0 24 24"><path d="M3 21h18M6 21V10M10 21V10M14 21V10M18 21V10M12 3 2 8h20L12 3z"/></svg>'
                + '    </div>'
                + '    <div>'
                + '      <div class="gp-min-title">ग्रामपंचायत पिंपळगाव निपाणी</div>'
                + '      <div class="gp-min-sub">ता. अकोले, जि. अहिल्यानगर (महाराष्ट्र) - ४२२६०५</div>'
                + '    </div>'
                + '  </a>'
                + '  <div class="gp-min-controls">'
                + '    <a href="index.html" class="gp-min-home-btn">← मुख्यपृष्ठ</a>'
                + '    <span class="gp-min-fgroup" role="group" aria-label="अक्षरांचा आकार बदला">'
                + '      <button type="button" class="gp-min-fbtn" data-fscale="dec" onclick="adjustPortalFontScale(-0.08)" title="अक्षरे लहान करा">A-</button>'
                + '      <button type="button" class="gp-min-fbtn" data-fscale="reset" onclick="resetPortalFontScale()" title="मूळ आकार">A</button>'
                + '      <button type="button" class="gp-min-fbtn" data-fscale="inc" onclick="adjustPortalFontScale(0.08)" title="अक्षरे मोठी करा">A+</button>'
                + '    </span>'
                + '    <button type="button" id="gpMinThemeBtn" class="gp-min-theme-btn" onclick="togglePortalMinTheme()">🌙 डार्क</button>'
                + '  </div>'
                + '</div>';
            document.body.insertBefore(hdr, document.body.firstChild);
        }

        if (!document.getElementById('gpUniformMinFooter')) {
            const oldVis = document.getElementById('portalVisitorCountVal');
            const oldUpd = document.getElementById('portalLastUpdatedVal');
            const visTxt = oldVis ? oldVis.textContent : '...';
            const updTxt = oldUpd ? oldUpd.textContent : 'अद्ययावत होत आहे...';
            if (oldVis) oldVis.removeAttribute('id');
            if (oldUpd) oldUpd.removeAttribute('id');

            const ftr = document.createElement('footer');
            ftr.id = 'gpUniformMinFooter';
            ftr.className = 'gp-min-footer';
            ftr.innerHTML = ''
                + '<div class="gp-min-footer-meta">'
                + '  <span>एकूण भेटी (Visitors): <strong id="portalVisitorCountVal">' + visTxt + '</strong></span>'
                + '  <span style="opacity:0.5;">|</span>'
                + '  <span>शेवटचे अद्ययावत: <strong id="portalLastUpdatedVal">' + updTxt + '</strong></span>'
                + '</div>'
                + '<div>मु. पो. पिंपळगाव निपाणी, ता. अकोले, जि. अहिल्यानगर (महाराष्ट्र) - ४२२६०५</div>'
                + '<div style="margin-top:5px;">© २०२६ ग्रामपंचायत पिंपळगाव निपाणी | <a href="https://gpnipani.online">https://gpnipani.online</a></div>';
            document.body.appendChild(ftr);
        }

        syncMinimalThemeBtn();
    }

    function initUiShell() {
        injectShellStyles();
        showInitialShimmer();
        mountUniformSubpageHeaderAndFooter();
        let savedScale = 1;
        try { savedScale = Number(localStorage.getItem(FONT_KEY) || '1') || 1; } catch (e) {}
        applyFontScaleNow(savedScale);
        window.adjustPortalFontScale = function (delta) {
            let cur = 1;
            try { cur = Number(localStorage.getItem(FONT_KEY) || '1') || 1; } catch (e) {}
            applyFontScaleNow(cur + Number(delta || 0));
        };
        window.resetPortalFontScale = function () {
            applyFontScaleNow(1);
        };
    }

    injectShellStyles();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initUiShell);
    } else {
        initUiShell();
    }
})();
