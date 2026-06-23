const { chromium } = require('playwright');

async function testCase(label, name, address) {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', name);
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', address);
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');

    const result = await page.evaluate(async () => {
        const html = await (await fetch('/order/step2', { credentials: 'include' })).text();
        const form = new DOMParser().parseFromString(html, 'text/html').getElementById('step2Form');
        const data = IdeaTheme.checkoutAutoFill.getStoredData();
        const formData = new FormData(form);
        IdeaTheme.checkoutAutoFill.applyCustomizationToFormData(formData, data);
        const posted = {};
        for (const [k, v] of formData.entries()) {
            if (['firstname', 'surname', 'address', 'mobilePhoneNumber', 'subLocation'].includes(k)) posted[k] = v;
        }
        const postHtml = await (await fetch(form.action, { method: 'POST', body: formData, credentials: 'include' })).text();
        const msgs = postHtml.match(/'[^']+' değeri en az \d+ karakter olmalıdır\./g) || [];
        return { posted, split: IdeaTheme.checkoutAutoFill.splitName(IdeaTheme.checkoutAutoFill.getFieldValue(data, 'Alıcı Adı Soyadı')), msgs, ok: !postHtml.includes('step2Form') };
    });

    console.log('\n===', label, '===');
    console.log(JSON.stringify(result, null, 2));
    await browser.close();
}

(async () => {
    await testCase('tek kelime ev', 'ev', 'Atatürk Mah. Test Sok. No:5');
    await testCase('kisa adres ev', 'Ahmet Yılmaz', 'ev');
    await testCase('ikisi kisa', 'ev', 'ev');
})();
