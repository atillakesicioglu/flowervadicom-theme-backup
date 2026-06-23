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
    await page.waitForTimeout(1500);

    const result = await page.evaluate(() => {
        return new Promise((resolve) => {
            var data = IdeaTheme.checkoutAutoFill.getStoredData();
            var steps = [];

            $.ajax({
                url: '/order/step2',
                type: 'GET',
                dataType: 'html'
            }).done(function (html) {
                steps.push('get-done:' + (html ? html.length : 0));
                try {
                    var $doc = $('<div>').append($.parseHTML(html, document, true));
                    var $form = $doc.find('#step2Form');
                    steps.push('form-len:' + $form.length);
                    if (!$form.length) {
                        resolve({ steps: steps, fail: 'no-form' });
                        return;
                    }
                    var formData = IdeaTheme.checkoutAutoFill.buildFormDataFromHtml($form);
                    IdeaTheme.checkoutAutoFill.applyCustomizationToFormData(formData, data);
                    steps.push('post-start');
                    $.ajax({
                        url: $form.attr('action') || '/order/step3',
                        type: 'POST',
                        data: formData,
                        processData: false,
                        contentType: false,
                        xhrFields: { withCredentials: true }
                    }).done(function (resp, st, xhr) {
                        steps.push('post-done:' + xhr.status + ':' + (xhr.responseURL || ''));
                        steps.push('has-step2-form:' + (typeof resp === 'string' && /id=["']step2Form["']/.test(resp)));
                        resolve({ steps: steps });
                    }).fail(function (xhr, st, err) {
                        steps.push('post-fail:' + st + ':' + err);
                        resolve({ steps: steps });
                    });
                } catch (error) {
                    steps.push('error:' + error.message);
                    resolve({ steps: steps });
                }
            }).fail(function (xhr, st) {
                steps.push('get-fail:' + st + ':' + (xhr && xhr.status));
                resolve({ steps: steps });
            });

            setTimeout(function () {
                resolve({ steps: steps, timeout: true });
            }, 15000);
        });
    });

    console.log(JSON.stringify(result, null, 2));
    await browser.close();
})();
