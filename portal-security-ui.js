/* Gram Panchayat Portal — Client-Side Inspect Deterrent & UI Protection (All 5 Options) */
(function () {
    'use strict';

    // Option 3: Official Government Console Warning
    try {
        console.log(
            '%cथांबा! (STOP!)',
            'color:#dc2626; font-size:38px; font-weight:900; text-shadow:1px 1px 0 #000;'
        );
        console.log(
            '%cही ग्रामपंचायत पिंपळगाव निपाणीची अधिकृत शासकीय वेबसाईट आहे. येथील कोड, नेटवर्क किंवा डेटाची अनधिकृत तपासणी अथवा फेरफार करण्याचा प्रयत्न कायदेशीर गुन्हा आहे.',
            'color:#1e3a8a; font-size:16px; font-weight:700; line-height:1.5;'
        );
        console.log(
            '%cWARNING: Unauthorized inspection, scraping, or tampering with this official Gram Panchayat portal is strictly prohibited.',
            'color:#b91c1c; font-size:13px; font-weight:600;'
        );
    } catch (e) {}

    // Option 5: Prevent unnecessary text selection & copy-paste (keep form inputs 100% usable)
    function injectSelectionProtectionCss() {
        if (document.getElementById('gpSecNoSelectStyle')) return;
        const st = document.createElement('style');
        st.id = 'gpSecNoSelectStyle';
        st.textContent = [
            'body { -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none; }',
            'input, textarea, select, [contenteditable="true"], .allow-select { -webkit-user-select: text !important; -moz-user-select: text !important; -ms-user-select: text !important; user-select: text !important; }',
            'img { -webkit-user-drag: none; user-drag: none; }',
            '#gpDevToolsBlurOverlay { position: fixed; inset: 0; z-index: 2147483647; background: rgba(15, 23, 42, 0.78); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); display: none; align-items: center; justify-content: center; padding: 20px; text-align: center; }',
            '#gpDevToolsBlurOverlay.active { display: flex; }',
            '.gp-dt-box { max-width: 480px; background: #ffffff; color: #0f172a; border-radius: 16px; padding: 26px 22px; border: 3px solid #dc2626; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45); font-family: inherit; }',
            '.gp-dt-box h3 { color: #dc2626; font-size: 24px; margin: 0 0 10px; }',
            '.gp-dt-box p { font-size: 16.5px; color: #334155; margin: 0; line-height: 1.5; }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(st);
    }

    function isEditableTarget(el) {
        if (!el) return false;
        const tag = (el.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
        if (el.isContentEditable) return true;
        return Boolean(el.closest && el.closest('input, textarea, select, [contenteditable="true"], .allow-select'));
    }

    // Option 1: Disable Right-Click (contextmenu) across the portal
    document.addEventListener('contextmenu', function (e) {
        if (isEditableTarget(e.target)) return;
        e.preventDefault();
    }, true);

    // Option 5b: Block copy/cut outside editable inputs & prevent image dragging
    document.addEventListener('copy', function (e) {
        if (isEditableTarget(e.target)) return;
        e.preventDefault();
    }, true);
    document.addEventListener('cut', function (e) {
        if (isEditableTarget(e.target)) return;
        e.preventDefault();
    }, true);
    document.addEventListener('dragstart', function (e) {
        if (e.target && (e.target.tagName === 'IMG' || (e.target.closest && e.target.closest('img')))) {
            e.preventDefault();
        }
    }, true);

    // Option 2: Block DevTools & View-Source keyboard shortcuts
    document.addEventListener('keydown', function (e) {
        const key = (e.key || '').toUpperCase();
        const code = e.keyCode || e.which || 0;
        const ctrlOrMeta = e.ctrlKey || e.metaKey;

        // F12
        if (key === 'F12' || code === 123) {
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
        // Ctrl+Shift+I / J / C  or  Cmd+Option+I / J / C
        if (ctrlOrMeta && (e.shiftKey || e.altKey) && (key === 'I' || key === 'J' || key === 'C' || code === 73 || code === 74 || code === 67)) {
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
        // Ctrl+U / Cmd+U (View Source) or Ctrl+S / Cmd+S (Save Page)
        if (ctrlOrMeta && !e.shiftKey && !e.altKey && (key === 'U' || key === 'S' || code === 85 || code === 83)) {
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
    }, true);

    // Option 4: Desktop-Only DevTools Detection & Temporary Screen Blur Overlay
    function isDesktopNonTouch() {
        const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
        const ua = navigator.userAgent || '';
        const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
        return !hasTouch && !isMobileUa && window.screen && window.screen.width >= 960;
    }

    function ensureDevToolsOverlay() {
        let ov = document.getElementById('gpDevToolsBlurOverlay');
        if (!ov && document.body) {
            ov = document.createElement('div');
            ov.id = 'gpDevToolsBlurOverlay';
            ov.innerHTML = '<div class="gp-dt-box">'
                + '<h3>⚠ सुरक्षा चेतावणी (Security Alert)</h3>'
                + '<p>या अधिकृत ग्रामपंचायत पोर्टलवर <strong>Inspect / Developer Tools</strong> उघडलेले आढळले आहे.<br><br>पुढे जाण्यासाठी कृपया ब्राउझरमधील Inspect पॅनल बंद करा — पॅनल बंद करताच स्क्रीन आपोआप पुन्हा दिसेल.</p>'
                + '</div>';
            document.body.appendChild(ov);
        }
        return ov;
    }

    function checkDesktopDevToolsDocked() {
        if (!isDesktopNonTouch()) return;
        const wDiff = Math.abs((window.outerWidth || 0) - (window.innerWidth || 0));
        const hDiff = Math.abs((window.outerHeight || 0) - (window.innerHeight || 0));
        const isOpen = (wDiff > 180) || (hDiff > 210);
        const ov = ensureDevToolsOverlay();
        if (ov) {
            ov.classList.toggle('active', isOpen);
        }
    }

    function initSecurityUi() {
        injectSelectionProtectionCss();
        if (isDesktopNonTouch()) {
            ensureDevToolsOverlay();
            checkDesktopDevToolsDocked();
            window.addEventListener('resize', checkDesktopDevToolsDocked);
            setInterval(checkDesktopDevToolsDocked, 900);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSecurityUi);
    } else {
        initSecurityUi();
    }
})();
