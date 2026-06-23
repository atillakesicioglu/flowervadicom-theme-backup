const { chromium } = require('playwright');

function splitName(fullName) {
    const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
    const fallback = 'Musteri';
    if (!parts.length) return { firstname: fallback, surname: fallback };
    if (parts.length === 1) {
        let firstname = parts[0];
        if (firstname.length < 2) firstname = fallback;
        const surname = parts[0].length >= 2 ? parts[0] : fallback;
        return { firstname, surname };
    }
    let firstname = parts[0];
    let surname = parts.slice(1).join(' ');
    if (firstname.length < 2) firstname = fallback;
    if (surname.length < 2) surname = firstname.length >= 2 ? firstname : fallback;
    return { firstname, surname };
}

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

    const result = await page.evaluate(async ({ name, address }) => {
        IdeaTheme.checkoutAutoFill.splitName = function (fullName) {
            var parts = $.trim(fullName || '').split(/\s+/).filter(Boolean);
            var fallback = 'Musteri';
            var firstname;
            var surname;
            if (!parts.length) return { firstname: fallback, surname: fallback };
            if (parts.length === 1) {
                firstname = parts[0];
                if (firstname.length < 2) firstname = fallback;
                surname = parts[0].length >= 2 ? parts[0] : fallback;
                return { firstname: firstname, surname: surname };
            }
            firstname = parts[0];
            surname = parts.slice(1).join(' ');
            if (firstname.length < 2) firstname = fallback;
            if (surname.length < 2) surname = firstname.length >= 2 ? firstname : fallback;
            return { firstname: firstname, surname: surname };
        };
        IdeaTheme.checkoutAutoFill.hasRequiredData = function (data) {
            var fullName = this.getFieldValue(data, 'Alıcı Adı Soyadı');
            var addr = this.getFieldValue(data, 'Alıcı Adresi');
            var n = this.splitName(fullName);
            return !!(
                this.getFieldValue(data, 'Gönderim Bölgesi') &&
                fullName &&
                this.getFieldValue(data, 'Alıcı Telefon Numarası') &&
                addr &&
                addr.length >= 5 &&
                n.firstname.length >= 2 &&
                n.surname.length >= 2
            );
        };

        const html = await (await fetch('/order/step2', { credentials: 'include' })).text();
        const form = new DOMParser().parseFromString(html, 'text/html').getElementById('step2Form');
        const data = IdeaTheme.checkoutAutoFill.getStoredData();
        const formData = new FormData(form);
        IdeaTheme.checkoutAutoFill.applyCustomizationToFormData(formData, data);
        const posted = {};
        for (const [k, v] of formData.entries()) {
            if (['firstname', 'surname', 'address'].includes(k)) posted[k] = v;
        }
        const postHtml = await (await fetch(form.action, { method: 'POST', body: formData, credentials: 'include' })).text();
        const msgs = postHtml.match(/'[^']+' değeri en az \d+ karakter olmalıdır\./g) || [];
        return {
            posted,
            hasRequired: IdeaTheme.checkoutAutoFill.hasRequiredData(data),
            msgs,
            ok: !postHtml.includes('step2Form')
        };
    }, { name, address });

    console.log('\n===', label, '===');
    console.log(JSON.stringify(result, null, 2));
    await browser.close();
}

(async () => {
    await testCase('tek kelime ev + uzun adres', 'ev', 'Atatürk Mah. Test Sok. No:5');
    await testCase('kisa adres ev', 'Ahmet Yılmaz', 'ev');
    await testCase('tam isim + uzun adres', 'Ahmet Yılmaz', 'Atatürk Mah. Test Sok. No:5 Daire:3');
})();
