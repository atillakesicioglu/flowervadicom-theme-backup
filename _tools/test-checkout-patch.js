const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const requests = [];

    page.on('request', (req) => {
        const url = req.url();
        if (url.includes('/order/step')) {
            requests.push({ method: req.method(), url });
        }
    });

    await page.goto('https://www.flowervadi.com/urun/pembe-karisik-gul-ortanca-anastasya-buketi', { waitUntil: 'networkidle' });
    await page.locator('.product-customization-field[data-field-name="Gönderim Bölgesi"] select').selectOption('ATAŞEHİR').catch(() => {});
    await page.fill('.product-customization-field[data-field-name="Alıcı Adı Soyadı"] input', 'Test Kullanici');
    await page.fill('.product-customization-field[data-field-name="Alıcı Telefon Numarası"] input', '05416349294');
    await page.fill('.product-customization-field[data-field-name="Alıcı Adresi"] textarea', 'Test adres');
    await page.click('[data-selector="add-to-cart"][data-context="detail"]');
    await page.waitForURL('**/sepet**');
    await page.waitForTimeout(2000);

    await page.evaluate(() => {
        var self = IdeaTheme.checkoutAutoFill;

        self.submitStep2WithFetch = function (postUrl, formData) {
            return window.fetch(postUrl, {
                method: 'POST',
                body: formData,
                credentials: 'include',
                redirect: 'manual'
            }).then(function (response) {
                return response.text().then(function (body) {
                    return { response: response, body: body };
                });
            });
        };

        self.completeStep2FetchResponse = function (result) {
            var response = result.response;
            var body = result.body;
            var redirectUrl = response.headers.get('Location');

            if (/id=["']step2Form["']/.test(body)) {
                this.fallbackToStep2();
                return;
            }

            if (redirectUrl) {
                this.isProcessing = false;
                this.hideOverlay();
                window.location.href = redirectUrl;
                return;
            }

            if (response.url && response.url.indexOf('/order/step3') !== -1) {
                this.isProcessing = false;
                this.hideOverlay();
                window.location.href = response.url;
                return;
            }

            this.isProcessing = false;
            this.hideOverlay();
            window.location.href = this.getStep3Url();
        };

        self.skipStep2FromCart = function (data) {
            var step2Url = this.getStep2Url();

            if (this.isProcessing) {
                return;
            }
            this.isProcessing = true;
            this.showOverlay();

            window.fetch(step2Url, {
                method: 'GET',
                credentials: 'include'
            }).then(function (response) {
                if (!response.ok) {
                    throw new Error('step2-get-failed');
                }
                return response.text();
            }).then(function (html) {
                var $doc = $('<div>').append($.parseHTML(html, document, true));
                var $form = $doc.find('#step2Form');

                if (!$form.length) {
                    self.fallbackToStep2();
                    return null;
                }

                var formData = self.buildFormDataFromHtml($form);
                self.applyCustomizationToFormData(formData, data);

                var postUrl = $form.attr('action') || self.getStep3Url();
                if (postUrl.indexOf('http') !== 0) {
                    postUrl = window.location.origin + postUrl;
                }

                return self.submitStep2WithFetch(postUrl, formData);
            }).then(function (result) {
                if (!result) {
                    return;
                }
                self.completeStep2FetchResponse(result);
            }).catch(function () {
                self.fallbackToStep2();
            });
        };

        self.checkoutClickBound = false;
        self.isProcessing = false;
        self.init();
    });

    await page.waitForTimeout(500);

    const preClick = await page.evaluate(() => ({
        href: document.getElementById('checkout-complete-shopping')?.getAttribute('href'),
        hasRequired: IdeaTheme.checkoutAutoFill.hasRequiredData(IdeaTheme.checkoutAutoFill.getStoredData())
    }));
    console.log('PRE:', JSON.stringify(preClick, null, 2));

    await Promise.all([
        page.waitForURL('**/order/step3**', { timeout: 25000 }).catch(() => null),
        page.click('#checkout-complete-shopping')
    ]);

    await page.waitForTimeout(2000);

    console.log('REQUESTS:', JSON.stringify(requests, null, 2));
    console.log('URL:', page.url());
    await browser.close();
})();
