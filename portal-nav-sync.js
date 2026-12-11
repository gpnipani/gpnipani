/* Shared Subpage Navigation Visibility & Footer Meta Sync (Permanent Fix) */
(function () {
    const FB_DB_URL = 'https://gpnipani-f8271-default-rtdb.asia-southeast1.firebasedatabase.app';

    function escNavHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function toMarDigitsNav(num) {
        const d = ['०','१','२','३','४','५','६','७','८','९'];
        return String(num == null ? '0' : num).replace(/\d/g, x => d[Number(x)] || x);
    }

    function applySubpageNavVisibility(portalData) {
        const nav = document.getElementById('subNavLinks');
        if (!nav || !portalData || typeof portalData !== 'object') return;
        const vis = portalData.visibility || {};
        nav.querySelectorAll('[data-nav-sec]').forEach(el => {
            const k = el.getAttribute('data-nav-sec');
            if (k === 'bannermaker' || k === 'taxcollector' || k === 'verify' || k === 'adminlogin') {
                el.style.display = (vis.bannermaker === true) ? '' : 'none';
            } else if (k === 'tax' && (vis.tax === false || portalData.taxPortalHomeEnabled === false)) {
                el.style.display = 'none';
            } else if (k && vis[k] === false) {
                el.style.display = 'none';
            } else {
                el.style.display = '';
            }
        });
        nav.querySelectorAll('.dynamic-custom-nav-item').forEach(el => el.remove());
        const csList = Array.isArray(portalData.customSections) ? portalData.customSections : [];
        if (vis.customsections === false || !csList.length) return;
        const urlParams = new URLSearchParams(window.location.search);
        const activeCsId = urlParams.get('id') || '';
        csList.forEach((cs, idx) => {
            if (!cs || cs.visible === false || cs.showInMenu === false || !cs.title) return;
            const cid = cs.id || ('cs_' + idx);
            const li = document.createElement('li');
            li.className = 'dynamic-custom-nav-item';
            const isAct = (window.location.pathname.endsWith('custom-section.html') && activeCsId === cid);
            li.innerHTML = `<a href="custom-section.html?id=${encodeURIComponent(cid)}"${isAct ? ' class="active-page"' : ''}>${escNavHtml(cs.title)}</a>`;
            nav.appendChild(li);
        });
    }

    async function ensureFooterMetaFilled() {
        const luEl = document.getElementById('portalLastUpdatedVal');
        if (luEl && (!luEl.textContent || luEl.textContent.includes('अद्ययावत होत आहे'))) {
            luEl.textContent = new Date().toLocaleDateString('mr-IN', { day: '2-digit', month: 'long', year: 'numeric' });
        }
        const vcEl = document.getElementById('portalVisitorCountVal');
        if (vcEl && (!vcEl.textContent || vcEl.textContent.trim() === '...')) {
            try {
                const cached = Number(localStorage.getItem('gp_last_visitor_count_v1') || '0');
                if (cached > 0) vcEl.textContent = toMarDigitsNav(Math.floor(cached));
            } catch (e) {}
            try {
                const res = await fetch(FB_DB_URL + '/grampanchayatPortalMeta/visitorCount.json', { cache: 'no-store' });
                if (res.ok) {
                    const raw = await res.json();
                    if (typeof raw === 'number' && raw > 0) {
                        const val = Math.floor(raw);
                        vcEl.textContent = toMarDigitsNav(val);
                        try { localStorage.setItem('gp_last_visitor_count_v1', String(val)); } catch (e) {}
                    }
                }
            } catch (e) {}
        }
    }

    async function runPermanentNavSync() {
        let cached = null;
        try { cached = JSON.parse(localStorage.getItem('gp_portal_v6') || 'null'); } catch (e) {}
        if (cached) applySubpageNavVisibility(cached);
        ensureFooterMetaFilled();
        try {
            const res = await fetch(FB_DB_URL + '/grampanchayatPortal.json', { cache: 'no-store' });
            if (res.ok) {
                const remote = await res.json();
                if (remote && typeof remote === 'object') {
                    applySubpageNavVisibility(remote);
                    if (typeof window.applyPortalShellFooterConfig === 'function') {
                        window.applyPortalShellFooterConfig(remote);
                    }
                    try {
                        const merged = Object.assign({}, cached || {}, {
                            visibility: remote.visibility || {},
                            taxPortalHomeEnabled: remote.taxPortalHomeEnabled,
                            customSections: remote.customSections || [],
                            footerConfig: remote.footerConfig || (cached && cached.footerConfig) || {}
                        });
                        localStorage.setItem('gp_portal_v6', JSON.stringify(merged));
                    } catch (e) {}
                    return;
                }
            }
        } catch (e) {}
        if (!cached && typeof window.applyPortalShellFooterConfig === 'function') {
            window.applyPortalShellFooterConfig({ visibility: {} });
        }
    }

    window.applyPermanentSubpageNavVisibility = applySubpageNavVisibility;
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runPermanentNavSync);
    } else {
        runPermanentNavSync();
    }
})();
