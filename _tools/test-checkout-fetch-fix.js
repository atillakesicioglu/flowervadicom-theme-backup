const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const requests = [];

    page.on('request', (req) => {
        const url = req.url();
        if (url.includes('/order/step')) {
            requests.push({ method: req.method(), url });
        }
    });

    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'Test Kullanici');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'Test adres');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');
    await page.waitForTimeout(2000);

    const themeJs = fs.readFileSync(path.join(__dirname, '..', 'assets', 'javascript', 'theme.js'), 'utf8');

    await page.addScriptTag({ content: themeJs });

    await page.evaluate(() => {
        if (window.IdeaTheme && IdeaTheme.checkoutAutoFill) {
            IdeaTheme.checkoutAutoFill.init();
        }
    });

    await page.waitForTimeout(500);

    const preClick = await page.evaluate(() => ({
        href: document.getElementById('checkout-complete-shopping')?.getAttribute('href'),
        storage: sessionStorage.getItem('fvCheckoutCustomization'),
        hasRequired: IdeaTheme.checkoutAutoFill.hasRequiredData(IdeaTheme.checkoutAutoFill.getStoredData())
    }));
    console.log('PRE:', JSON.stringify(preClick, null, 2));

    await Promise.all([
        page.waitForURL('**/order/step3**', { timeout: 20000 }).catch(() => null),
        page.click('#checkout-complete-shopping')
    ]);

    await page.waitForTimeout(3000);

    const after = await page.evaluate(() => ({
        url: location.href,
        step3: location.pathname.includes('/order/step3')
    }));

    console.log('REQUESTS:', JSON.stringify(requests, null, 2));
    console.log('AFTER:', JSON.stringify(after, null, 2));
    await browser.close();
})();
