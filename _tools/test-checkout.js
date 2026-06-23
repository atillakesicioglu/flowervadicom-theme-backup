const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    page.on('console', (msg) => console.log('BROWSER:', msg.text()));
    page.on('pageerror', (err) => console.log('PAGEERROR:', err.message));

    await page.goto('https://www.flowervadi.com/sepet', { waitUntil: 'networkidle', timeout: 60000 });

    const before = await page.evaluate(() => ({
        url: location.href,
        hasSkip: !!window.IdeaTheme?.checkoutAutoFill?.skipStep2FromCart,
        checkoutBtn: !!document.getElementById('checkout-complete-shopping'),
        itemCount: document.querySelectorAll('.collapse-wrapper').length,
        storage: sessionStorage.getItem('fvCheckoutCustomization')
    }));
    console.log('BEFORE:', JSON.stringify(before, null, 2));

    if (!before.checkoutBtn) {
        console.log('No checkout button - cart may be empty');
        await browser.close();
        return;
    }

    await page.evaluate(() => {
        if (window.IdeaTheme?.checkoutAutoFill?.saveFromCart) {
            IdeaTheme.checkoutAutoFill.saveFromCart();
        }
    });

    const dataCheck = await page.evaluate(() => {
        const raw = sessionStorage.getItem('fvCheckoutCustomization');
        const data = raw ? JSON.parse(raw) : null;
        return {
            raw,
            hasRequired: window.IdeaTheme?.checkoutAutoFill?.hasRequiredData(data),
            normalized: data
        };
    });
    console.log('DATA:', JSON.stringify(dataCheck, null, 2));

    const [response] = await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch((e) => ({ error: e.message })),
        page.click('#checkout-complete-shopping', { timeout: 10000 }).catch((e) => ({ clickError: e.message }))
    ]);

    await page.waitForTimeout(3000);

    const after = await page.evaluate(() => ({
        url: location.href,
        overlay: !!document.querySelector('.fv-checkout-autofill-overlay'),
        step2Form: !!document.getElementById('step2Form'),
        email: document.getElementById('email')?.value || '',
        firstname: document.getElementById('firstname')?.value || ''
    }));
    console.log('AFTER:', JSON.stringify(after, null, 2));

    await browser.close();
})();
