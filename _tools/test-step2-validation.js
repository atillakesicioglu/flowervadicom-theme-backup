const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'Ahmet Yılmaz');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'Atatürk Mah. Test Sok. No:5 Daire:3');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');

    const result = await page.evaluate(async () => {
        const html = await (await fetch('/order/step2', { credentials: 'include' })).text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const form = doc.getElementById('step2Form');

        const fields = [];
        form.querySelectorAll('input, select, textarea').forEach((el) => {
            if (!el.name) return;
            fields.push({
                name: el.name,
                id: el.id,
                type: el.type || el.tagName,
                value: el.value,
                required: el.required,
                minlength: el.getAttribute('minlength'),
                pattern: el.getAttribute('pattern'),
                placeholder: el.placeholder
            });
        });

        const data = IdeaTheme.checkoutAutoFill.getStoredData();
        const formData = new FormData(form);
        IdeaTheme.checkoutAutoFill.applyCustomizationToFormData(formData, data);

        const posted = {};
        for (const [k, v] of formData.entries()) {
            posted[k] = v;
        }

        const postRes = await fetch(form.action || '/order/step3', {
            method: 'POST',
            body: formData,
            credentials: 'include'
        });
        const postHtml = await postRes.text();

        const errors = [];
        const alertEls = new DOMParser().parseFromString(postHtml, 'text/html').querySelectorAll('.alert-danger li, .form-error, .error-message, [class*="error"]');
        alertEls.forEach((el) => {
            const t = el.textContent.trim();
            if (t) errors.push(t);
        });

        const validationMsgs = postHtml.match(/değeri en az \d+ karakter/gi) || [];
        const quotedVals = postHtml.match(/'[^']+' değeri/g) || [];

        return {
            fieldCount: fields.length,
            fields: fields.filter((f) => ['firstname', 'surname', 'address', 'mobilePhoneNumber', 'email', 'subLocation', 'location', 'country', 'invoiceType', 'phoneNumber', 'identityRegistrationNumber'].includes(f.name) || f.name.includes('phone') || f.name.includes('Phone')),
            posted: Object.fromEntries(Object.entries(posted).filter(([k]) => !k.startsWith('_') && k !== 'anticsrf')),
            postStatus: postRes.status,
            postUrl: postRes.url,
            hasStep2: postHtml.includes('step2Form'),
            errors: errors.slice(0, 20),
            validationMsgs: validationMsgs.slice(0, 10),
            quotedVals: quotedVals.slice(0, 10),
            splitName: IdeaTheme.checkoutAutoFill.splitName(IdeaTheme.checkoutAutoFill.getFieldValue(data, 'Alıcı Adı Soyadı'))
        };
    });

    console.log(JSON.stringify(result, null, 2));
    await browser.close();
})();
