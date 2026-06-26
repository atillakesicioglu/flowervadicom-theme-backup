;(function ($, w) {
    'use strict';

    if (!$ || w.fvCheckoutStep2UiBooted) {
        return;
    }

    var hiddenFieldSelectors = [
        '#phoneNumber',
        '#billingPhoneNumber',
        '#shippingIdentityRegistrationNumber',
        '#billingIdentityRegistrationNumber',
        '#shippingCountry',
        '#billingCountry'
    ];

    var recipientLabelMap = {
        '#firstname': 'Alıcı Adı',
        '#surname': 'Alıcı Soyadı',
        '#mobilePhoneNumber': 'Alıcı Telefon Numarası',
        '#address': 'Alıcı Adresi'
    };

    var billingLabelMap = {
        '#billingFirstname': 'Gönderici Adı',
        '#billingSurname': 'Gönderici Soyadı',
        '#billingLocation': 'Gönderici İl',
        '#billingSubLocation': 'Gönderici İlçe',
        '#billingMobilePhoneNumber': 'Gönderici Telefon Numarası',
        '#billingAddress': 'Gönderici Adresi'
    };

    function setPlaceholderLabel($field, text) {
        var $label = $field.closest('.custom-placeholder').find('label, span.placeholder-text').first();

        if ($label.length) {
            $label.text(text);
        }
    }

    function getFieldColumn($field) {
        var $column = $field.closest('.custom-placeholder, .select-placeholder, .textarea-placeholder').parent();

        if ($column.length) {
            return $column;
        }

        return $field.closest('.col-sm-4, .col-sm-6, .col-lg-4').first();
    }

    function hideField(selector) {
        var $field = $(selector);
        var fieldId;
        var $container;

        if (!$field.length) {
            return;
        }

        fieldId = $field.attr('id');

        if ($field.is('select')) {
            if (fieldId === 'billingCountry' || fieldId === 'shippingCountry') {
                if ($field.find('option[value="1"]').length) {
                    $field.val('1');
                }
            }
        } else {
            $field.val('');
        }

        $container = getFieldColumn($field);

        if ($container.length) {
            $container.addClass('fv-step2-field-hidden').hide();
        }
    }

    function showField(selector) {
        var $field = $(selector);
        var $container;

        if (!$field.length) {
            return;
        }

        $container = getFieldColumn($field);

        if ($container.length) {
            $container.removeClass('fv-step2-field-hidden').show();
        }
    }

    function applyLabelMap(labelMap) {
        var selector;

        for (selector in labelMap) {
            if (!Object.prototype.hasOwnProperty.call(labelMap, selector)) {
                continue;
            }

            if ($(selector).length) {
                setPlaceholderLabel($(selector), labelMap[selector]);
            }
        }
    }

    function ensureBillingCheckboxChecked() {
        var $checkbox = $('#differentBillingAddress, [name="differentBillingAddress"]');
        var $wrapper = $('#billing-address-wrapper');

        if (!$checkbox.length) {
            return;
        }

        $wrapper.show().css('display', 'block');
        $checkbox.closest('.checkbox-custom').addClass('active');

        if (!$checkbox.is(':checked') && $checkbox[0]) {
            $checkbox[0].click();
        } else if (!$checkbox.is(':checked')) {
            $checkbox.prop('checked', true).trigger('change');
        }
    }

    function customize() {
        var index;

        if (!$('#step2Form').length) {
            return;
        }

        for (index = 0; index < hiddenFieldSelectors.length; index++) {
            hideField(hiddenFieldSelectors[index]);
        }

        showField('#billingLocation');
        showField('#billingSubLocation');
        applyLabelMap(recipientLabelMap);
        applyLabelMap(billingLabelMap);
        ensureBillingCheckboxChecked();

        $('body').addClass('fv-step2-customized');
    }

    function bindEvents() {
        if (w.fvCheckoutStep2UiEventsBound) {
            return;
        }

        w.fvCheckoutStep2UiEventsBound = true;

        $(document).on('change.fvStep2Ui', '#differentBillingAddress', function () {
            if (!$(this).is(':checked')) {
                ensureBillingCheckboxChecked();
                return;
            }

            window.setTimeout(customize, 50);
            window.setTimeout(customize, 300);
        });
    }

    function boot() {
        if (!$('#step2Form').length) {
            return;
        }

        w.fvCheckoutStep2UiBooted = true;
        customize();
        bindEvents();
    }

    function start() {
        if (!$('#step2Form').length) {
            return;
        }

        boot();
        window.setTimeout(boot, 300);
        window.setTimeout(boot, 1000);
    }

    if (document.readyState === 'complete') {
        start();
    } else {
        w.addEventListener('load', start);
    }

    w.fvCheckoutStep2Customize = customize;
}(window.jQuery, window));
