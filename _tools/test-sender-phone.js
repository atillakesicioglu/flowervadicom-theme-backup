const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });

    const fields = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('.product-customization-field')).map((el) => el.getAttribute('data-field-name'));
    });
    console.log('FIELDS:', fields);

    const hasSender = fields.some((f) => f && f.includes('Gönderici'));
    if (!hasSender) {
        console.log('Gönderici telefon alanı henüz sayfada görünmüyor - test atlanıyor');
        await browser.close();
        return;
    }

    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'Ahmet Yılmaz');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05321234567');
    await page.fill('.product-customization-field[data-field-name="Gönderici Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'Atatürk Mah. Test Sok. No:5 Daire:3');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');

    const result = await page.evaluate(async () => {
        IdeaTheme.checkoutAutoFill.normalizePhoneNumber = function (phone) {
            var digits = $.trim(phone || '').replace(/\D/g, '');
            if (digits.charAt(0) === '0') digits = digits.substring(1);
            return digits;
        };
        IdeaTheme.checkoutAutoFill.getCheckoutPhone = function (data) {
            var phone = this.getFieldValue(data, 'Gönderici Telefon Numarası') ||
                this.getFieldValue(data, 'Alıcı Telefon Numarası');
            return this.normalizePhoneNumber(phone);
        };

        const data = IdeaTheme.checkoutAutoFill.getStoredData();
        const html = await (await fetch('/order/step2', { credentials: 'include' })).text();
        const form = new DOMParser().parseFromString(html, 'text/html').getElementById('step2Form');
        const formData = new FormData(form);
        IdeaTheme.checkoutAutoFill.applyCustomizationToFormData = function (formData, data) {
            var name = this.splitName(this.getFieldValue(data, 'Alıcı Adı Soyadı'));
            var district = this.parseDistrict(this.getFieldValue(data, 'Gönderim Bölgesi'));
            var phone = this.getCheckoutPhone(data);
            var values = {
                email: this.fixedEmail,
                country: this.countryId,
                location: this.cityId,
                subLocation: district,
                phoneNumber: phone,
                mobilePhoneNumber: phone,
                billingPhoneNumber: phone,
                billingMobilePhoneNumber: phone,
                address: this.getFieldValue(data, 'Alıcı Adresi'),
                firstname: name.firstname,
                surname: name.surname,
                invoiceType: 'individual'
            };
            var key;
            for (key in values) {
                if (Object.prototype.hasOwnProperty.call(values, key)) {
                    formData.delete(key);
                    formData.append(key, values[key]);
                }
            }
        };
        IdeaTheme.checkoutAutoFill.applyCustomizationToFormData(formData, data);
        const posted = {};
        for (const [k, v] of formData.entries()) {
            if (k.includes('hone') || k.includes('Phone')) posted[k] = v;
        }
        const postHtml = await (await fetch(form.action, { method: 'POST', body: formData, credentials: 'include' })).text();
        return {
            storage: data,
            checkoutPhone: IdeaTheme.checkoutAutoFill.getCheckoutPhone(data),
            posted,
            ok: !postHtml.includes('step2Form')
        };
    });

    console.log(JSON.stringify(result, null, 2));
    await browser.close();
})();
