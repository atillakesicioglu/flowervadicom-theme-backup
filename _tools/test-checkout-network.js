const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    const requests = [];
    page.on('request', (req) => {
        if (req.url().includes('/order/step')) {
            requests.push({ type: 'req', method: req.method(), url: req.url() });
        }
    });
    page.on('response', async (res) => {
        if (res.url().includes('/order/step')) {
            const text = await res.text().catch(() => '');
            requests.push({
                type: 'res',
                status: res.status(),
                url: res.url(),
                hasStep2Form: text.includes('step2Form'),
                hasStep3: text.includes('step3') || res.url().includes('step3'),
                snippet: text.slice(0, 200)
            });
        }
    });

    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(1500);

    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'test kullanici');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'test adres 123');

    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**', { timeout: 30000 });
    await page.waitForTimeout(2000);

    const preClick = await page.evaluate(() => ({
        hasHandler: !!window.IdeaTheme?.checkoutAutoFill?.skipStep2FromCart,
        hasRequired: IdeaTheme.checkoutAutoFill.hasRequiredData(IdeaTheme.checkoutAutoFill.getStoredData())
    }));
    console.log('PRE_CLICK:', preClick);

    await page.click('#checkout-complete-shopping');
    await page.waitForTimeout(10000);

    const after = await page.evaluate(() => ({
        url: location.href,
        overlayOnCart: !!document.querySelector('.fv-checkout-autofill-overlay')
    }));
    console.log('AFTER:', after);
    console.log('NETWORK:', JSON.stringify(requests, null, 2));

    await browser.close();
})();
