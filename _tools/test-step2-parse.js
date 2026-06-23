const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'x');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'y');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');

    const result = await page.evaluate(async () => {
        const res = await fetch('/order/step2', { credentials: 'include' });
        const html = await res.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const form = doc.getElementById('step2Form');
        const jq = window.jQuery;
        const $doc = jq('<div>').append(jq.parseHTML(html, document, true));
        const $form = $doc.find('#step2Form');
        return {
            status: res.status,
            htmlLength: html.length,
            domParserForm: !!form,
            jqueryForm: $form.length,
            action: form ? form.getAttribute('action') : null,
            hasAnticsrf: html.includes('anticsrf')
        };
    });

    console.log(JSON.stringify(result, null, 2));
    await browser.close();
})();
