const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'Ahmet Yılmaz');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'Atatürk Mah. Test Sok. No:5');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**', { timeout: 60000 }).catch(() => {});

    const result = await page.evaluate(async () => {
        const html = await (await fetch('/order/step2', { credentials: 'include' })).text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const ids = ['phoneNumber', 'mobilePhoneNumber', 'billingPhoneNumber', 'billingMobilePhoneNumber'];
        const fields = {};
        ids.forEach((id) => {
            const el = doc.getElementById(id);
            if (!el) return;
            fields[id] = {
                name: el.name,
                value: el.value,
                placeholder: el.placeholder,
                class: el.className,
                mask: el.getAttribute('data-mask') || el.getAttribute('data-inputmask'),
                pattern: el.pattern
            };
        });

        function formatPhone(phone) {
            var digits = (phone || '').replace(/\D/g, '');
            if (digits.charAt(0) === '0') digits = digits.substring(1);
            if (digits.length === 12 && digits.indexOf('90') === 0) digits = digits.substring(2);
            if (digits.length !== 10) return phone;
            return '+90 (' + digits.substring(0, 3) + ') ' + digits.substring(3, 6) + ' ' + digits.substring(6, 8) + ' ' + digits.substring(8, 10);
        }

        const form = doc.getElementById('step2Form');
        const fd = new FormData(form);
        const formatted = formatPhone('05416349294');
        ['phoneNumber', 'mobilePhoneNumber', 'billingPhoneNumber', 'billingMobilePhoneNumber'].forEach((k) => {
            fd.delete(k);
            fd.append(k, formatted);
        });
        fd.set('email', 'info@flowervadi.com');
        fd.set('country', '1');
        fd.set('location', '1');
        fd.set('subLocation', 'ATAŞEHİR');
        fd.set('firstname', 'Ahmet');
        fd.set('surname', 'Yılmaz');
        fd.set('address', 'Atatürk Mah. Test Sok. No:5');
        fd.set('invoiceType', 'individual');

        const postHtml = await (await fetch(form.action, { method: 'POST', body: fd, credentials: 'include' })).text();
        const step3 = !postHtml.includes('step2Form');
        const step3doc = step3 ? null : new DOMParser().parseFromString(postHtml, 'text/html');
        const afterMobile = step3doc ? step3doc.getElementById('mobilePhoneNumber')?.value : null;

        return { fields, formatted, step3, afterMobile, phoneErrors: postHtml.match(/telefon[^<]{0,80}/gi)?.slice(0, 5) };
    });

    console.log(JSON.stringify(result, null, 2));
    await browser.close();
})();
