const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    const productUrl = 'https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi';

    console.log('1) Product page...');
    await page.goto(productUrl, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const regionField = page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select');
    if (await regionField.count()) {
        await regionField.selectOption({ label: 'ATAŞEHİR' }).catch(async () => {
            await regionField.selectOption('ATAŞEHİR');
        });
    }

    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'test kullanici');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'test adres 123');

    const dateField = page.locator('.product-customization-field[data-field-name="Teslimat Tarihi"] input').first();
    if (await dateField.count()) {
        await dateField.evaluate((el) => {
            el.removeAttribute('readonly');
            el.value = '23.06.2026';
            el.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }

    console.log('2) Add to cart...');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(3000);

    const cartState = await page.evaluate(() => ({
        url: location.href,
        checkoutBtn: !!document.getElementById('checkout-complete-shopping'),
        storage: sessionStorage.getItem('fvCheckoutCustomization'),
        hasRequired: window.IdeaTheme?.checkoutAutoFill?.hasRequiredData(
            JSON.parse(sessionStorage.getItem('fvCheckoutCustomization') || 'null')
        ),
        collapseItems: document.querySelectorAll('.collapse-wrapper ul li').length
    }));
    console.log('CART:', JSON.stringify(cartState, null, 2));

    if (!cartState.checkoutBtn) {
        console.log('FAIL: no checkout button');
        await browser.close();
        return;
    }

    console.log('3) Checkout click...');
    await page.click('#checkout-complete-shopping');
    await page.waitForTimeout(8000);

    const after = await page.evaluate(() => ({
        url: location.href,
        overlay: !!document.querySelector('.fv-checkout-autofill-overlay'),
        step2Form: !!document.getElementById('step2Form'),
        step3: location.pathname.includes('/order/step3'),
        email: document.getElementById('email')?.value || '',
        firstname: document.getElementById('firstname')?.value || '',
        subLocation: document.getElementById('shippingSubLocation')?.value || ''
    }));
    console.log('AFTER:', JSON.stringify(after, null, 2));

    await browser.close();
})();
