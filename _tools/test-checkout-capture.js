const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const requests = [];

    page.on('request', (req) => {
        if (req.url().includes('/order/step')) {
            requests.push({ method: req.method(), url: req.url() });
        }
    });

    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle', timeout: 60000 });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'test kullanici');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'test adres 123');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**', { timeout: 30000 });
    await page.waitForTimeout(2000);

    await page.evaluate(() => {
        document.addEventListener('click', function (event) {
            var link = event.target.closest('#checkout-complete-shopping');
            if (!link) {
                return;
            }
            var data = IdeaTheme.checkoutAutoFill.getStoredData();
            if (!IdeaTheme.checkoutAutoFill.hasRequiredData(data)) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            document.getElementById('checkout-complete-shopping').setAttribute('href', 'javascript:void(0);');
            IdeaTheme.checkoutAutoFill.skipStep2FromCart(data);
        }, true);
    });

    await page.click('#checkout-complete-shopping');
    await page.waitForTimeout(12000);

    console.log('URL:', page.url());
    console.log('OVERLAY:', await page.$('.fv-checkout-autofill-overlay') !== null);
    console.log('NETWORK:', JSON.stringify(requests, null, 2));
    await browser.close();
})();
