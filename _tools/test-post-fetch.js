const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'Test Kullanici');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'Test adres');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');

    const result = await page.evaluate(async () => {
        const html = await (await fetch('/order/step2', { credentials: 'include' })).text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const form = doc.getElementById('step2Form');
        const formData = new FormData(form);

        const data = IdeaTheme.checkoutAutoFill.getStoredData();
        IdeaTheme.checkoutAutoFill.applyCustomizationToFormData(formData, data);

        const postUrl = form.getAttribute('action') || '/order/step3';

        const fetchPost = await fetch(postUrl, {
            method: 'POST',
            body: formData,
            credentials: 'include',
            redirect: 'manual'
        });

        const fetchPostBody = await fetchPost.text();

        const jqueryPost = await new Promise((resolve) => {
            const fd = IdeaTheme.checkoutAutoFill.buildFormDataFromHtml($(form));
            IdeaTheme.checkoutAutoFill.applyCustomizationToFormData(fd, data);
            $.ajax({
                url: postUrl,
                type: 'POST',
                data: fd,
                processData: false,
                contentType: false,
                xhrFields: { withCredentials: true }
            })
                .done((resp, st, xhr) => resolve({
                    ok: true,
                    status: xhr.status,
                    url: xhr.responseURL,
                    hasStep2: typeof resp === 'string' && resp.includes('step2Form')
                }))
                .fail((xhr, st) => resolve({ ok: false, status: xhr.status, st }));
        });

        return {
            fetchPostStatus: fetchPost.status,
            fetchPostUrl: fetchPost.url,
            fetchHasStep2: fetchPostBody.includes('step2Form'),
            fetchHasStep3: fetchPostBody.includes('step3') || fetchPost.url.includes('step3'),
            jqueryPost
        };
    });

    console.log(JSON.stringify(result, null, 2));
    await browser.close();
})();
