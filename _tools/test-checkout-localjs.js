const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    const themeJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'javascript', 'theme.js'), 'utf8');

    const requests = [];
    page.on('request', (req) => {
        if (req.url().includes('/order/step')) {
            requests.push({ type: 'req', method: req.method(), url: req.url() });
        }
    });
    page.on('response', async (res) => {
        if (res.url().includes('/order/step')) {
            requests.push({
                type: 'res',
                status: res.status(),
                url: res.url(),
                method: res.request().method()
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

    // Replace live checkoutAutoFill with local workspace version
    await page.evaluate((localCheckoutModule) => {
        if (!window.IdeaTheme) {
            return;
        }
        var match = localCheckoutModule.match(/checkoutAutoFill:\s*\{[\s\S]*?\n        \},\n\n        addonProducts:/);
        if (!match) {
            return;
        }
        var moduleCode = match[0].replace(/\n        \},\n\n        addonProducts:/, '');
        eval('IdeaTheme.' + moduleCode);
        IdeaTheme.checkoutAutoFill.init();
    }, themeJs);

    await page.click('#checkout-complete-shopping');
    await page.waitForTimeout(12000);

    const after = await page.evaluate(() => ({
        url: location.href,
        overlay: !!document.querySelector('.fv-checkout-autofill-overlay'),
        href: document.getElementById('checkout-complete-shopping')?.getAttribute('href') || ''
    }));

    console.log('AFTER:', JSON.stringify(after, null, 2));
    console.log('NETWORK:', JSON.stringify(requests, null, 2));

    await browser.close();
})();
