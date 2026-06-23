const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'Test Kullanici');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'Test adres');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');

    const result = await page.evaluate(async () => {
        const out = {};

        // fetch
        const fetchRes = await fetch('/order/step2', { credentials: 'include' });
        out.fetchStatus = fetchRes.status;

        // jQuery default
        out.jqueryDefault = await new Promise((resolve) => {
            $.ajax({ url: '/order/step2', type: 'GET', dataType: 'html' })
                .done((html, st, xhr) => resolve({ ok: true, status: xhr.status, len: html.length }))
                .fail((xhr, st) => resolve({ ok: false, status: xhr.status, st }));
        });

        // jQuery with xhrFields credentials
        out.jqueryCredentials = await new Promise((resolve) => {
            $.ajax({
                url: '/order/step2',
                type: 'GET',
                dataType: 'html',
                xhrFields: { withCredentials: true }
            })
                .done((html, st, xhr) => resolve({ ok: true, status: xhr.status, len: html.length }))
                .fail((xhr, st) => resolve({ ok: false, status: xhr.status, st }));
        });

        // IdeaApp routing URL if exists
        out.routingUrl = (typeof IdeaApp !== 'undefined' && IdeaApp.routing)
            ? IdeaApp.routing.generate('/order/step2')
            : null;

        if (out.routingUrl && out.routingUrl !== '/order/step2') {
            out.routingFetch = (await fetch(out.routingUrl, { credentials: 'include' })).status;
        }

        // checkout button state
        const btn = document.getElementById('checkout-complete-shopping');
        out.checkoutHref = btn ? btn.getAttribute('href') : null;
        out.hasCheckoutAutoFill = !!(window.IdeaTheme && IdeaTheme.checkoutAutoFill);
        out.hasSkip = !!(IdeaTheme && IdeaTheme.checkoutAutoFill && IdeaTheme.checkoutAutoFill.skipStep2FromCart);

        return out;
    });

    console.log(JSON.stringify(result, null, 2));
    await browser.close();
})();
