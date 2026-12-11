/* Gram Panchayat Portal — Marathi Cookie & Privacy Consent Banner (Theme-Aware & Print-Safe) */
(function () {
    'use strict';

    const STORAGE_KEY = 'gp_cookie_consent_v1';
    const COOKIE_NAME = 'gp_cookie_consent';

    function hasConsent() {
        try {
            if (localStorage.getItem(STORAGE_KEY)) return true;
        } catch (e) {}
        try {
            if (document.cookie && document.cookie.indexOf(COOKIE_NAME + '=') !== -1) return true;
        } catch (e) {}
        return false;
    }

    function saveConsent(choice) {
        const payload = JSON.stringify({
            choice: choice,
            savedAt: Date.now(),
            version: 1
        });
        try { localStorage.setItem(STORAGE_KEY, payload); } catch (e) {}
        try {
            const maxAge = 180 * 24 * 60 * 60; // 180 days
            const secureFlag = (window.location && window.location.protocol === 'https:') ? '; Secure' : '';
            document.cookie = COOKIE_NAME + '=' + encodeURIComponent(choice) + '; max-age=' + maxAge + '; path=/; SameSite=Lax' + secureFlag;
        } catch (e) {}
    }

    function injectStyles() {
        if (document.getElementById('gpCookieConsentStyle')) return;
        const st = document.createElement('style');
        st.id = 'gpCookieConsentStyle';
        st.textContent = [
            '#gpCookieConsentBanner {',
            '  position: fixed; left: 50%; bottom: 14px; transform: translateX(-50%);',
            '  width: calc(100% - 24px); max-width: 920px; z-index: 99990;',
            '  background: var(--bg-card, #ffffff); color: var(--text-main, #0f172a);',
            '  border: 1.5px solid var(--border-color, #cbd5e1);',
            '  border-left: 5px solid var(--primary, #ea580c);',
            '  border-radius: 14px; padding: 14px 18px;',
            '  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.22);',
            '  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;',
            '  font-family: inherit; animation: gpCookieSlideUp 0.28s ease-out;',
            '}',
            '@keyframes gpCookieSlideUp { from { opacity: 0; transform: translate(-50%, 24px); } to { opacity: 1; transform: translate(-50%, 0); } }',
            '.gp-cookie-text { flex: 1 1 360px; min-width: 220px; }',
            '.gp-cookie-title { font-size: 16.5px; font-weight: 700; color: var(--secondary, #1e3a8a); margin: 0 0 4px; display: flex; align-items: center; gap: 6px; }',
            '.gp-cookie-desc { font-size: 14.5px; color: var(--text-muted, #475569); margin: 0; line-height: 1.48; }',
            '.gp-cookie-link { color: var(--primary, #ea580c); font-weight: 700; text-decoration: underline; cursor: pointer; background: none; border: none; padding: 0; font-family: inherit; font-size: 14.5px; }',
            '.gp-cookie-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }',
            '.gp-cookie-btn-accept {',
            '  background: var(--primary, #ea580c); color: #ffffff; border: none;',
            '  border-radius: 10px; padding: 9px 16px; font-size: 14.5px; font-weight: 700;',
            '  font-family: inherit; cursor: pointer; white-space: nowrap;',
            '}',
            '.gp-cookie-btn-accept:hover { filter: brightness(0.94); }',
            '.gp-cookie-btn-essential {',
            '  background: var(--bg-subtle, #f1f5f9); color: var(--secondary, #1e3a8a);',
            '  border: 1.5px solid var(--border-color, #cbd5e1); border-radius: 10px;',
            '  padding: 8px 14px; font-size: 14.5px; font-weight: 700;',
            '  font-family: inherit; cursor: pointer; white-space: nowrap;',
            '}',
            '.gp-cookie-btn-essential:hover { background: var(--hover-tint, #e2e8f0); }',
            '#gpCookiePolicyModal {',
            '  position: fixed; inset: 0; z-index: 99995; background: rgba(15, 23, 42, 0.62);',
            '  display: none; align-items: center; justify-content: center; padding: 16px;',
            '}',
            '#gpCookiePolicyModal.active { display: flex; }',
            '.gp-cookie-modal-card {',
            '  background: var(--bg-card, #ffffff); color: var(--text-main, #0f172a);',
            '  border: 1.5px solid var(--border-color, #cbd5e1); border-radius: 14px;',
            '  max-width: 520px; width: 100%; padding: 20px; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);',
            '}',
            '.gp-cookie-modal-card h4 { margin: 0 0 10px; font-size: 19px; color: var(--secondary, #1e3a8a); }',
            '.gp-cookie-modal-card p, .gp-cookie-modal-card li { font-size: 14.5px; color: var(--text-muted, #475569); line-height: 1.55; }',
            '.gp-cookie-modal-card ul { margin: 8px 0 14px 18px; padding: 0; }',
            '@media (max-width: 600px) {',
            '  #gpCookieConsentBanner { bottom: 8px; padding: 12px 14px; gap: 10px; }',
            '  .gp-cookie-actions { width: 100%; }',
            '  .gp-cookie-btn-accept, .gp-cookie-btn-essential { flex: 1; text-align: center; }',
            '}',
            '@media print { #gpCookieConsentBanner, #gpCookiePolicyModal { display: none !important; } }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(st);
    }

    function openPrivacyDetails() {
        if (typeof window.openPolicyModal === 'function') {
            try {
                window.openPolicyModal('privacy');
                return;
            } catch (e) {}
        }
        let modal = document.getElementById('gpCookiePolicyModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'gpCookiePolicyModal';
            modal.innerHTML = ''
                + '<div class="gp-cookie-modal-card">'
                + '  <h4>🔒 गोपनीयता व कुकीज धोरण (Cookie & Privacy Policy)</h4>'
                + '  <p>हे अधिकृत ग्रामपंचायत पोर्टल कोणत्याही व्यावसायिक जाहिरातीसाठी किंवा तृतीय-पक्ष ट्रॅकिंगसाठी तुमचा वैयक्तिक डेटा वापरत नाही. फक्त खालील आवश्यक तांत्रिक कारणांसाठी Cookies व Local Storage वापरले जाते:</p>'
                + '  <ul>'
                + '    <li><strong>थीम व फॉन्ट सेटिंग्ज:</strong> तुमचा निवडलेला लाईट/डार्क मोड आणि अक्षरांचा आकार (A- / A / A+) लक्षात ठेवण्यासाठी.</li>'
                + '    <li><strong>सुरक्षित लॉगिन सेशन:</strong> नागरिक व ग्रामपंचायत कर्मचाऱ्यांचे अधिकृत लॉगिन सेशन सुरक्षित ठेवण्यासाठी.</li>'
                + '    <li><strong>वेगवान सेवा:</strong> ग्रामपंचायतीची माहिती व कर भरणा पृष्ठे कमी इंटरनेटवरही वेगाने उघडण्यासाठी.</li>'
                + '  </ul>'
                + '  <div style="text-align:right;">'
                + '    <button type="button" class="gp-cookie-btn-accept" id="gpCookiePolicyCloseBtn">बंद करा</button>'
                + '  </div>'
                + '</div>';
            modal.addEventListener('click', function (ev) {
                if (ev.target === modal) modal.classList.remove('active');
            });
            document.body.appendChild(modal);
            const closeBtn = document.getElementById('gpCookiePolicyCloseBtn');
            if (closeBtn) {
                closeBtn.addEventListener('click', function () {
                    modal.classList.remove('active');
                });
            }
        }
        modal.classList.add('active');
    }

    function showBanner() {
        if (hasConsent() || !document.body || document.getElementById('gpCookieConsentBanner')) return;
        injectStyles();

        const banner = document.createElement('div');
        banner.id = 'gpCookieConsentBanner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', 'कुकीज संमती सूचना');
        banner.innerHTML = ''
            + '<div class="gp-cookie-text">'
            + '  <div class="gp-cookie-title">🍪 कुकीज व गोपनीयता सूचना (Cookies Consent)</div>'
            + '  <p class="gp-cookie-desc">'
            + '    हे अधिकृत ग्रामपंचायत पोर्टल तुमचा अनुभव सुधारण्यासाठी, थीम/फॉन्ट सेटिंग्ज जतन करण्यासाठी व सुरक्षित सेशनसाठी आवश्यक Cookies वापरते. '
            + '    <button type="button" class="gp-cookie-link" id="gpCookiePrivacyBtn">गोपनीयता धोरण पहा</button>'
            + '  </p>'
            + '</div>'
            + '<div class="gp-cookie-actions">'
            + '  <button type="button" class="gp-cookie-btn-essential" id="gpCookieEssentialBtn">फक्त आवश्यक</button>'
            + '  <button type="button" class="gp-cookie-btn-accept" id="gpCookieAcceptBtn">✓ मान्य आहे (Accept)</button>'
            + '</div>';

        document.body.appendChild(banner);

        const dismiss = function (choice) {
            saveConsent(choice);
            if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
        };

        const btnAccept = document.getElementById('gpCookieAcceptBtn');
        const btnEssential = document.getElementById('gpCookieEssentialBtn');
        const btnPrivacy = document.getElementById('gpCookiePrivacyBtn');

        if (btnAccept) btnAccept.addEventListener('click', function () { dismiss('all'); });
        if (btnEssential) btnEssential.addEventListener('click', function () { dismiss('essential'); });
        if (btnPrivacy) btnPrivacy.addEventListener('click', openPrivacyDetails);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', showBanner);
    } else {
        showBanner();
    }
})();
