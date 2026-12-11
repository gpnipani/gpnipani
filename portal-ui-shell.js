/* Gram Panchayat Portal — Website-Matched Subpage Header (Big Logo + Home/Theme/Menu), Exact Dark Footer, Dark Mode Contrast Fixes, Font Zoom & Shimmer */
(function () {
    'use strict';

    const FONT_KEY = 'gp_font_scale_v1';
    const THEME_KEY = 'gp_theme_v5';
    const PORTAL_CACHE_KEY = 'gp_portal_v6';

    function getCurrentPageName() {
        try {
            const p = (window.location && window.location.pathname) ? window.location.pathname : '';
            const seg = p.split('/').filter(Boolean).pop() || '';
            return seg.toLowerCase();
        } catch (e) {
            return '';
        }
    }

    function escHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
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

    // 2. Unified Theme Toggle helper
    function getSavedTheme() {
        try { return localStorage.getItem(THEME_KEY) || 'light'; } catch (e) { return 'light'; }
    }

    function applyInitialThemeSafe() {
        const th = getSavedTheme();
        if (!document.documentElement.getAttribute('data-theme')) {
            document.documentElement.setAttribute('data-theme', th);
        }
    }

    function syncMinimalThemeBtn() {
        const th = document.documentElement.getAttribute('data-theme') || getSavedTheme();
        const btn = document.getElementById('gpMinThemeBtn');
        if (btn) {
            const isDark = (th === 'dark');
            btn.innerHTML = isDark
                ? '<svg class="gp-hdr-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg><span class="gp-hdr-lbl">लाईट</span>'
                : '<svg class="gp-hdr-svg" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span class="gp-hdr-lbl">डार्क</span>';
            btn.setAttribute('title', isDark ? 'लाईट मोड चालू करा' : 'डार्क मोड चालू करा');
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

    // 3. Apply Footer Config (Visitor Count Show/Hide + Copyright/Designer/Phone) across ALL pages
    window.applyPortalShellFooterConfig = function (portalData) {
        const fc = (portalData && portalData.footerConfig && typeof portalData.footerConfig === 'object')
            ? portalData.footerConfig : {};
        const showVis = (fc.showVisitorCount !== false);
        document.querySelectorAll('[data-visitor-meta="1"]').forEach(el => {
            el.style.display = showVis ? '' : 'none';
        });
        const cpEl = document.getElementById('gpMinCopyrightText');
        if (cpEl && fc.copyrightText) cpEl.textContent = fc.copyrightText;
        const dcEl = document.getElementById('gpMinDesignerCredit');
        if (dcEl && fc.designerCredit) dcEl.textContent = fc.designerCredit;
        const phLink = document.getElementById('gpMinDesignerPhoneLink');
        const phTxt = document.getElementById('gpMinDesignerPhoneText');
        if (fc.designerPhone) {
            const digits = String(fc.designerPhone).replace(/\D/g, '');
            if (phLink && digits) phLink.href = 'tel:+91' + digits.slice(-10);
            if (phTxt) phTxt.textContent = 'संपर्क करा: ' + fc.designerPhone;
        }
        buildSubpageMenuLinks(portalData);
    };

    function isSubpageItemVisible(key, vis, portalData) {
        if (!key) return true;
        // Opt-in items: strictly hidden unless explicitly enabled via Admin Panel Tab 23 toggle
        if (key === 'bannermaker' || key === 'taxcollector' || key === 'verify' || key === 'adminlogin') {
            return vis[key] === true;
        }
        if (key === 'tax') {
            if (vis.tax === false) return false;
            if (portalData && typeof portalData.taxPortalHomeEnabled === 'boolean' && portalData.taxPortalHomeEnabled === false) return false;
            return true;
        }
        return vis[key] !== false;
    }

    function buildSubpageMenuLinks(portalData) {
        const listEl = document.getElementById('gpMinMenuList');
        if (!listEl) return;
        const hasValidVis = Boolean(portalData && portalData.visibility && typeof portalData.visibility === 'object');
        if (!hasValidVis) {
            listEl.innerHTML = '<a href="index.html" class="gp-min-menu-item">मुख्य पृष्ठ</a><div style="padding:6px 10px;font-size:13.5px;color:var(--text-muted,#64748b);">मेनू लोड होत आहे...</div>';
            return;
        }
        const vis = portalData.visibility;
        const items = [
            { label: 'मुख्य पृष्ठ', href: 'index.html', key: null },
            { label: 'गावाचा परिचय', href: 'index.html#sec-about', key: 'about' },
            { label: 'गावाची आकडेवारी', href: 'index.html#sec-stats', key: 'stats' },
            { label: 'विकासकामे', href: 'index.html#sec-works', key: 'works' },
            { label: 'प्रशासन व सदस्य मंडळ', href: 'index.html#sec-members', key: 'members' },
            { label: 'नागरिक सेवा', href: 'index.html#sec-services', key: 'services' },
            { label: 'ग्रामसभा व ठराव', href: 'index.html#sec-notices', key: 'notices' },
            { label: 'नमुना अर्ज', href: 'sample-forms.html', key: 'sampleforms' },
            { label: 'शासकीय योजना', href: 'schemes.html', key: 'schemes' },
            { label: 'आपले सरकार केंद्र', href: 'aaple-sarkar.html', key: 'aaplesarkar' },
            { label: 'पंचायत समिती विभाग', href: 'panchayat-samiti.html', key: 'panchayatsamiti' },
            { label: 'इतर शासकीय कर्मचारी', href: 'village-officials.html', key: 'villageofficials' },
            { label: 'महत्त्वाच्या समित्या', href: 'committees.html', key: 'committees' },
            { label: 'घरपट्टी व पाणीपट्टी', href: 'tax-payment.html', key: 'tax' },
            { label: 'पावती / दाखला पडताळणी', href: 'verify.html', key: 'verify' },
            { label: 'वसुली कर्मचारी पोर्टल', href: 'tax-collector.html', key: 'taxcollector' },
            { label: 'अंदाजपत्रक व निधी', href: 'budget.html', key: 'budget' },
            { label: 'गावातील संस्था व सुविधा', href: 'directory.html', key: 'directory' },
            { label: 'फोटो व व्हिडिओ गॅलरी', href: 'gallery.html', key: 'gallery' },
            { label: 'बॅनर तयार करा', href: 'banner-maker.html', key: 'bannermaker' }
        ];
        const htmlParts = [];
        items.forEach(it => {
            if (!isSubpageItemVisible(it.key, vis, portalData)) return;
            const targetFile = it.href.split('#')[0].toLowerCase();
            const isAct = (it.href.indexOf('#') === -1 && pageName === targetFile);
            htmlParts.push(`<a href="${it.href}" class="gp-min-menu-item${isAct ? ' active' : ''}">${escHtml(it.label)}</a>`);
        });
        const csList = (portalData && Array.isArray(portalData.customSections)) ? portalData.customSections : [];
        const urlParams = new URLSearchParams(window.location.search || '');
        const activeCsId = urlParams.get('id') || '';
        if (vis.customsections !== false && csList.length) {
            csList.forEach((cs, idx) => {
                if (!cs || cs.visible === false || cs.showInMenu === false || !cs.title) return;
                const cid = cs.id || ('cs_' + idx);
                const isCsAct = (pageName === 'custom-section.html' && activeCsId === cid);
                htmlParts.push(`<a href="custom-section.html?id=${encodeURIComponent(cid)}" class="gp-min-menu-item${isCsAct ? ' active' : ''}">${escHtml(cs.title)}</a>`);
            });
        }
        // Admin Login link strictly controlled by Tab 23 toggle `adminlogin` (hidden by default)
        if (pageName !== 'admin.html' && pageName !== 'master-login.html' && isSubpageItemVisible('adminlogin', vis, portalData)) {
            htmlParts.push('<div style="border-top:1px solid var(--border-color,#e2e8f0); margin:5px 0;"></div>');
            htmlParts.push('<a href="admin.html" class="gp-min-menu-item">🔐 प्रशासन लॉगिन</a>');
        }
        listEl.innerHTML = htmlParts.join('');
    }

    window.togglePortalMinMenu = function (forceState) {
        const panel = document.getElementById('gpMinMenuDropdown');
        if (!panel) return;
        const willOpen = (typeof forceState === 'boolean') ? forceState : !panel.classList.contains('open');
        panel.classList.toggle('open', willOpen);
    };

    // 4. Inject Global CSS (Website-matched Header, Exact Dark Footer, Dark Mode Contrast Fixes, Emoji Fallback & Shimmer)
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
            "  background-size: 1400px 100%; animation: gpShimmerWave 1.35s infinite linear; border-radius: 8px;",
            "}",
            ".gp-skeleton-card {",
            "  background: var(--bg-card, #ffffff); border: 1.5px solid var(--border-color, #e2e8f0);",
            "  border-radius: 14px; padding: 18px; margin-bottom: 14px; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);",
            "}",
            "#gpPageShimmerOverlay {",
            "  position: fixed; inset: 0; z-index: 99980; background: var(--bg-body, #f8fafc);",
            "  display: flex; flex-direction: column; align-items: center; justify-content: flex-start;",
            "  padding: 24px 16px; transition: opacity 0.25s ease, visibility 0.25s ease;",
            "}",
            "#gpPageShimmerOverlay.gp-shim-hidden { opacity: 0; visibility: hidden; pointer-events: none; }",
            ".gp-shim-wrap { width: 100%; max-width: 980px; }",
            ".gp-shim-bar { height: 64px; width: 100%; margin-bottom: 18px; border-radius: 12px; }",
            ".gp-shim-hero { height: 110px; width: 100%; margin-bottom: 18px; border-radius: 14px; }",
            ".gp-shim-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }",

            /* Website-Matched Subpage Header (Big Logo + Full-Fit GP Name + Slim Right-Aligned Controls & Slim Right Dropdown) */
            ".gp-min-header {",
            "  position: sticky; top: 0; z-index: 9500;",
            "  background: var(--bg-card, #ffffff); color: var(--text-main, #0f172a);",
            "  border-top: 4px solid var(--secondary, #1e3a8a);",
            "  border-bottom: 2.5px solid var(--primary, #ea580c);",
            "  box-shadow: 0 4px 18px rgba(15, 23, 42, 0.09);",
            "}",
            "[data-theme='dark'] .gp-min-header {",
            "  background: #0f172a; color: #f8fafc; border-top-color: #3b82f6; border-bottom-color: #f97316;",
            "  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.45);",
            "}",
            ".gp-min-header-inner { position: relative;",
            "  max-width: 1280px; margin: 0 auto; padding: 10px 16px;",
            "  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: nowrap;",
            "}",
            ".gp-min-brand { display: flex; align-items: center; gap: 12px; text-decoration: none; flex: 1 1 auto; min-width: 0; }",
            ".gp-min-brand-text { min-width: 0; flex: 1 1 auto; }",
            ".gp-min-emblem {",
            "  width: 58px; height: 58px; border-radius: 14px;",
            "  background: linear-gradient(135deg, #ea580c, #c2410c); color: #ffffff;",
            "  display: flex; align-items: center; justify-content: center; flex-shrink: 0;",
            "  box-shadow: 0 4px 12px rgba(234, 88, 12, 0.32);",
            "}",
            ".gp-min-title {",
            "  font-size: clamp(23px, 3vw, 32px); font-weight: 700; line-height: 1.08;",
            "  color: #c2410c; letter-spacing: 0.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;",
            "}",
            "[data-theme='dark'] .gp-min-title { color: #fb923c; }",
            ".gp-min-sub {",
            "  font-size: clamp(13px, 1.5vw, 15.5px); color: var(--text-muted, #475569); line-height: 1.2;",
            "  margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;",
            "}",
            "[data-theme='dark'] .gp-min-sub { color: #cbd5e1; }",
            ".gp-min-controls {",
            "  display: flex; align-items: center; justify-content: flex-end; gap: 5px;",
            "  flex-shrink: 0; margin-left: auto; position: static;",
            "}",
            ".gp-hdr-svg { width: 16px; height: 16px; stroke: currentColor; stroke-width: 2.2; fill: none; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }",
            ".gp-min-icon-btn {",
            "  background: var(--bg-subtle, #f1f5f9); color: var(--secondary, #1e3a8a);",
            "  border: 1.5px solid var(--border-color, #cbd5e1); border-radius: 8px;",
            "  padding: 5px 9px; font-size: 13.5px; font-weight: 700; cursor: pointer;",
            "  display: inline-flex; align-items: center; justify-content: center; gap: 4px; text-decoration: none;",
            "  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;",
            "}",
            ".gp-min-icon-btn:hover { background: var(--primary, #ea580c); color: #ffffff; border-color: var(--primary, #ea580c); }",
            "[data-theme='dark'] .gp-min-icon-btn { background: #1e293b; color: #f8fafc; border-color: #334155; }",
            "[data-theme='dark'] .gp-min-icon-btn:hover { background: #f97316; color: #ffffff; border-color: #f97316; }",
            ".gp-min-menu-btn { background: var(--primary, #ea580c); color: #ffffff; border-color: var(--primary, #ea580c); }",
            ".gp-min-menu-btn:hover { background: var(--primary-dark, #c2410c); border-color: var(--primary-dark, #c2410c); }",
            "[data-theme='dark'] .gp-min-menu-btn { background: #ea580c; color: #ffffff; border-color: #ea580c; }",
            ".gp-min-fgroup {",
            "  display: inline-flex; align-items: center; gap: 1px; padding: 2px 3px;",
            "  border-radius: 8px; background: var(--bg-subtle, #f1f5f9); border: 1.5px solid var(--border-color, #cbd5e1);",
            "}",
            "[data-theme='dark'] .gp-min-fgroup { background: #1e293b; border-color: #334155; }",
            ".gp-min-fbtn {",
            "  background: transparent; color: var(--secondary, #1e3a8a); border: none; border-radius: 6px;",
            "  padding: 2px 6px; font-size: 13px; font-weight: 700; cursor: pointer;",
            "}",
            "[data-theme='dark'] .gp-min-fbtn { color: #e2e8f0; }",
            ".gp-min-fbtn:hover, .gp-min-fbtn.active { background: var(--primary, #ea580c); color: #ffffff; }",
            /* Slim Right-Aligned Subpage Menu Dropdown */
            "#gpMinMenuDropdown {",
            "  display: none; position: absolute; right: 12px; left: auto; top: calc(100% + 4px);",
            "  width: 225px; max-width: calc(100vw - 24px); max-height: 76vh; overflow-y: auto;",
            "  background: var(--bg-card, #ffffff); border: 1.5px solid var(--border-color, #cbd5e1); border-radius: 12px;",
            "  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.22); padding: 6px; z-index: 9600;",
            "}",
            "#gpMinMenuDropdown.open { display: block; }",
            "[data-theme='dark'] #gpMinMenuDropdown { background: #111827; border-color: #334155; box-shadow: 0 18px 44px rgba(0,0,0,0.6); }",
            ".gp-min-menu-item {",
            "  display: block; padding: 7px 11px; border-radius: 8px; text-decoration: none;",
            "  color: var(--text-main, #0f172a); font-size: 15px; font-weight: 700; margin-bottom: 2px;",
            "}",
            ".gp-min-menu-item:hover { background: var(--bg-subtle, #f1f5f9); color: var(--primary, #ea580c); }",
            ".gp-min-menu-item.active { background: var(--primary, #ea580c); color: #ffffff; }",
            "[data-theme='dark'] .gp-min-menu-item { color: #f1f5f9; }",
            "[data-theme='dark'] .gp-min-menu-item:hover { background: #1e293b; color: #fb923c; }",
            "[data-theme='dark'] .gp-min-menu-item.active { background: #ea580c; color: #ffffff; }",

            /* Exact Dark Footer matching screenshot on all 16 subpages */
            ".gp-min-footer {",
            "  background: #0f172a; color: #e2e8f0; text-align: center;",
            "  padding: 22px 16px 20px; margin-top: 34px; border-top: 2px solid #1e293b;",
            "}",
            ".gp-min-footer-inner { max-width: 1120px; margin: 0 auto; }",
            ".gp-min-footer-bar {",
            "  display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap;",
            "  background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.14);",
            "  border-radius: 12px; padding: 12px 18px; font-size: 16px; color: #f1f5f9;",
            "}",
            ".gp-min-meta-item { display: inline-flex; align-items: center; gap: 7px; }",
            ".gp-min-meta-val { color: #facc15; font-weight: 700; }",
            ".gp-min-footer-hr { border: none; border-top: 1px solid rgba(255, 255, 255, 0.12); margin: 16px 0 14px; }",
            ".gp-min-footer-bottom {",
            "  display: flex; align-items: center; justify-content: center; gap: 10px 14px; flex-wrap: wrap;",
            "  font-size: 15.5px; color: #e2e8f0;",
            "}",
            ".gp-min-footer-site { display: inline-flex; align-items: center; gap: 6px; color: #facc15; text-decoration: none; }",
            ".gp-min-footer-site:hover { text-decoration: underline; }",
            ".gp-min-footer-phone {",
            "  display: inline-flex; align-items: center; gap: 6px; color: #facc15; text-decoration: none;",
            "  background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.18);",
            "  border-radius: 999px; padding: 5px 14px; font-size: 15px; font-weight: 700;",
            "}",
            ".gp-min-footer-phone:hover { background: rgba(250, 204, 21, 0.16); border-color: #facc15; }",

            /* Hide bulky legacy subpage headers/navbars & legacy footers on non-home pages */
            "body.gp-subpage-uniform .gp-top-bar,",
            "body.gp-subpage-uniform .gp-brand-header,",
            "body.gp-subpage-uniform .gp-action-navbar,",
            "body.gp-subpage-uniform > .top-bar,",
            "body.gp-subpage-uniform #publicPortalView > .top-bar,",
            "body.gp-subpage-uniform #publicPortalView > header,",
            "body.gp-subpage-uniform #publicPortalView > nav,",
            "body.gp-subpage-uniform #publicPortalView > footer,",
            "body.gp-subpage-uniform > footer:not(.gp-min-footer) { display: none !important; }",

            /* Comprehensive Dark Mode Contrast Fixes across all pages (keep .namuna10-paper white for printing) */
            "[data-theme='dark'] body { background: #0b1120 !important; color: #f8fafc !important; }",
            "[data-theme='dark'] .info-card,",
            "[data-theme='dark'] .card,",
            "[data-theme='dark'] .tax-fund-card,",
            "[data-theme='dark'] .modal-box {",
            "  background: #111827 !important; color: #f8fafc !important; border-color: #334155 !important;",
            "}",
            "[data-theme='dark'] #citizenBillResultHost .info-card {",
            "  background: linear-gradient(135deg, #111827, #1e293b) !important; border-color: #3b82f6 !important; color: #f8fafc !important;",
            "}",
            "[data-theme='dark'] .bank-transfer-box,",
            "[data-theme='dark'] .qr-panel,",
            "[data-theme='dark'] .legal-foot-note {",
            "  background: #1e293b !important; border-color: #334155 !important; color: #e2e8f0 !important;",
            "}",
            "[data-theme='dark'] .bank-row {",
            "  background: #0f172a !important; border-color: #334155 !important; color: #f8fafc !important;",
            "}",
            "[data-theme='dark'] .bank-row-val { color: #f8fafc !important; }",
            "[data-theme='dark'] .bank-row-lbl, [data-theme='dark'] .bank-help-note { color: #cbd5e1 !important; }",
            "[data-theme='dark'] .form-control, [data-theme='dark'] input, [data-theme='dark'] select, [data-theme='dark'] textarea {",
            "  background: #1e293b !important; color: #f8fafc !important; border-color: #475569 !important;",
            "}",
            "[data-theme='dark'] input::placeholder, [data-theme='dark'] textarea::placeholder { color: #94a3b8 !important; }",
            "[data-theme='dark'] table th { background: #1e293b !important; color: #93c5fd !important; border-color: #334155 !important; }",
            "[data-theme='dark'] table td { color: #f1f5f9 !important; border-color: #334155 !important; }",
            "[data-theme='dark'] .tax-fund-house h3, [data-theme='dark'] .mtax-fund-house h4 { color: #fb7185 !important; }",
            "[data-theme='dark'] .tax-fund-water h3, [data-theme='dark'] .mtax-fund-water h4 { color: #2dd4bf !important; }",
            "[data-theme='dark'] .status-valid { background: #052e16 !important; color: #bbf7d0 !important; border-color: #22c55e !important; }",
            "[data-theme='dark'] .status-revoked, [data-theme='dark'] .status-notfound { background: #450a0a !important; color: #fecaca !important; border-color: #ef4444 !important; }",
            "[data-theme='dark'] .status-pending { background: #451a03 !important; color: #fde68a !important; border-color: #f59e0b !important; }",
            "[data-theme='dark'] .btn-secondary, [data-theme='dark'] .btn-copy-mini { background: #1e293b !important; color: #e2e8f0 !important; border-color: #475569 !important; }",
            "[data-theme='dark'] .btn-secondary:hover, [data-theme='dark'] .btn-copy-mini:hover { background: #334155 !important; color: #ffffff !important; }",
            /* Always keep printable Namuna 10 receipt paper crisp white with dark ink */
            "[data-theme='dark'] .namuna10-paper, [data-theme='dark'] .namuna10-paper * { color: #0f172a !important; }",
            "[data-theme='dark'] .namuna10-paper { background: #ffffff !important; border-color: #334155 !important; }",
            "[data-theme='dark'] .namuna10-paper table th { background: #f1f5f9 !important; color: #0f172a !important; border-color: #334155 !important; }",
            "[data-theme='dark'] .namuna10-paper table td { background: #ffffff !important; color: #0f172a !important; border-color: #334155 !important; }",

            "@media (max-width: 720px) {",
            "  .gp-min-header-inner { flex-wrap: wrap; padding: 8px 12px; gap: 6px; }",
            "  .gp-min-brand { width: 100%; gap: 11px; }",
            "  .gp-min-emblem { width: 52px; height: 52px; border-radius: 12px; }",
            "  .gp-min-emblem svg { width: 29px !important; height: 29px !important; }",
            "  .gp-min-title { font-size: clamp(23px, 6.7vw, 29px); letter-spacing: 0.1px; }",
            "  .gp-min-sub { font-size: clamp(12.5px, 3.6vw, 14.5px); }",
            "  .gp-min-controls { width: 100%; justify-content: flex-end; gap: 5px; }",
            "  .gp-hdr-lbl { display: none; }",
            "  .gp-min-icon-btn { padding: 5px 8px; border-radius: 8px; }",
            "  .gp-min-fbtn { padding: 2px 6px; font-size: 12.5px; }",
            "  #gpMinMenuDropdown { right: 10px; left: auto; width: 210px; max-width: 72vw; padding: 5px; }",
            "  .gp-min-menu-item { padding: 6px 10px; font-size: 14.5px; }",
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

        // 1. Website-Matched Header (Big Emblem + Big GP Name + Right Home Icon, Font A-/A/A+, Theme Toggle & Menu)
        if (!document.getElementById('gpUniformMinHeader')) {
            const hdr = document.createElement('header');
            hdr.id = 'gpUniformMinHeader';
            hdr.className = 'gp-min-header';
            hdr.innerHTML = ''
                + '<div class="gp-min-header-inner">'
                + '  <a href="index.html" class="gp-min-brand">'
                + '    <div class="gp-min-emblem">'
                + '      <svg style="width:33px;height:33px;stroke:currentColor;stroke-width:2.1;fill:none;stroke-linecap:round;stroke-linejoin:round;" viewBox="0 0 24 24"><path d="M3 21h18M6 21V10M10 21V10M14 21V10M18 21V10M12 3 2 8h20L12 3z"/></svg>'
                + '    </div>'
                + '    <div class="gp-min-brand-text">'
                + '      <div class="gp-min-title">ग्रामपंचायत पिंपळगाव निपाणी</div>'
                + '      <div class="gp-min-sub">ता. अकोले, जि. अहिल्यानगर (महाराष्ट्र) - ४२२६०५</div>'
                + '    </div>'
                + '  </a>'
                + '  <div class="gp-min-controls">'
                + '    <a href="index.html" class="gp-min-icon-btn" title="मुख्यपृष्ठावर जा" aria-label="मुख्यपृष्ठ">'
                + '      <svg class="gp-hdr-svg" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'
                + '      <span class="gp-hdr-lbl">मुख्यपृष्ठ</span>'
                + '    </a>'
                + '    <span class="gp-min-fgroup" role="group" aria-label="अक्षरांचा आकार बदला">'
                + '      <button type="button" class="gp-min-fbtn" data-fscale="dec" onclick="adjustPortalFontScale(-0.08)" title="अक्षरे लहान करा">A-</button>'
                + '      <button type="button" class="gp-min-fbtn" data-fscale="reset" onclick="resetPortalFontScale()" title="मूळ आकार">A</button>'
                + '      <button type="button" class="gp-min-fbtn" data-fscale="inc" onclick="adjustPortalFontScale(0.08)" title="अक्षरे मोठी करा">A+</button>'
                + '    </span>'
                + '    <button type="button" id="gpMinThemeBtn" class="gp-min-icon-btn" onclick="togglePortalMinTheme()" title="डार्क / लाईट मोड"></button>'
                + '    <button type="button" id="gpMinMenuBtn" class="gp-min-icon-btn gp-min-menu-btn" onclick="togglePortalMinMenu()" title="मेनू उघडा" aria-label="मेनू">'
                + '      <svg class="gp-hdr-svg" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
                + '      <span class="gp-hdr-lbl">मेनू</span>'
                + '    </button>'
                + '    <div id="gpMinMenuDropdown" role="menu"><div id="gpMinMenuList"></div></div>'
                + '  </div>'
                + '</div>';
            document.body.insertBefore(hdr, document.body.firstChild);

            document.addEventListener('click', function (ev) {
                const panel = document.getElementById('gpMinMenuDropdown');
                const btn = document.getElementById('gpMinMenuBtn');
                if (panel && panel.classList.contains('open') && !panel.contains(ev.target) && (!btn || !btn.contains(ev.target))) {
                    panel.classList.remove('open');
                }
            });
        }

        // 2. Exact Screenshot-Style Dark Footer on all 16 subpages
        if (!document.getElementById('gpUniformMinFooter')) {
            const oldVis = document.getElementById('portalVisitorCountVal');
            const oldUpd = document.getElementById('portalLastUpdatedVal');
            const visTxt = oldVis ? oldVis.textContent : '...';
            const updTxt = oldUpd ? oldUpd.textContent : new Date().toLocaleDateString('mr-IN', { day: '2-digit', month: 'long', year: 'numeric' });
            if (oldVis) oldVis.removeAttribute('id');
            if (oldUpd) oldUpd.removeAttribute('id');

            const ftr = document.createElement('footer');
            ftr.id = 'gpUniformMinFooter';
            ftr.className = 'gp-min-footer';
            ftr.innerHTML = ''
                + '<div class="gp-min-footer-inner">'
                + '  <div class="gp-min-footer-bar">'
                + '    <span class="gp-min-meta-item" data-visitor-meta="1">'
                + '      <svg style="width:17px;height:17px;stroke:#facc15;stroke-width:2.1;fill:none;" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
                + '      <span>एकूण भेटी (Total Visitors): <strong id="portalVisitorCountVal" class="gp-min-meta-val">' + escHtml(visTxt) + '</strong></span>'
                + '    </span>'
                + '    <span data-visitor-meta="1" style="color:#64748b;">|</span>'
                + '    <span class="gp-min-meta-item">'
                + '      <svg style="width:17px;height:17px;stroke:#facc15;stroke-width:2.1;fill:none;" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
                + '      <span>शेवटचे अद्ययावत (Last Updated): <strong id="portalLastUpdatedVal" class="gp-min-meta-val">' + escHtml(updTxt) + '</strong></span>'
                + '    </span>'
                + '  </div>'
                + '  <hr class="gp-min-footer-hr">'
                + '  <div class="gp-min-footer-bottom">'
                + '    <span id="gpMinCopyrightText">© २०२६ ग्रामपंचायत पिंपळगाव निपाणी</span>'
                + '    <span style="color:#64748b;">|</span>'
                + '    <a href="https://gpnipani.online" class="gp-min-footer-site">'
                + '      <svg style="width:16px;height:16px;stroke:#facc15;stroke-width:2.1;fill:none;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
                + '      <span>https://gpnipani.online</span>'
                + '    </a>'
                + '    <span id="gpMinDesignerCredit">Website Design &amp; Managed by Anil Bhaurao Tormal</span>'
                + '    <a id="gpMinDesignerPhoneLink" href="tel:+919975571585" class="gp-min-footer-phone">'
                + '      <svg style="width:15px;height:15px;stroke:#facc15;stroke-width:2.1;fill:none;" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
                + '      <span id="gpMinDesignerPhoneText">संपर्क करा: 9975571585</span>'
                + '    </a>'
                + '  </div>'
                + '</div>';
            document.body.appendChild(ftr);
        }

        syncMinimalThemeBtn();
    }

    function initUiShell() {
        applyInitialThemeSafe();
        injectShellStyles();
        showInitialShimmer();
        mountUniformSubpageHeaderAndFooter();

        let cachedPortal = null;
        try { cachedPortal = JSON.parse(localStorage.getItem(PORTAL_CACHE_KEY) || 'null'); } catch (e) {}
        window.applyPortalShellFooterConfig(cachedPortal);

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
