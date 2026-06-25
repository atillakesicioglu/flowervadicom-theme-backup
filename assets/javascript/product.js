;(function ($, w) {
	'use strict';
	if (!w.jQuery) {
		throw 'IdeaApp: jQuery not found';
	}
	w.IdeaTheme.product = {

		init: function () {
			this.eventListener();
			this.thumbImagesCarousel();
			this.zoom.init();
			this.afterInit();
		},

        afterInit: function () {
			IdeaTheme.initSlider('.similar-products .products-content');
			IdeaTheme.offeredinitSlider('.offered-products .products-content');
			IdeaTheme.initSlider('.combined-products .products-content');
			IdeaTheme.initLazyLoad();
            this.responsiveTabs();
            this.allButtonAddSpan();
            this.initCustomizationFields();
        },

        initCustomizationFields: function () {
            if (!$('.product-customization').length) {
                return;
            }
            this.setupDeliveryDateField();
            this.setupDeliveryTimeField();
            this.setupShippingRegionField();
        },

        getShippingNeighborhoods: function () {
            if (window.fvShippingNeighborhoodsList) {
                return window.fvShippingNeighborhoodsList;
            }
            return this.mergeShippingNeighborhoodLists([], []);
        },

        mergeShippingNeighborhoodLists: function (baseItems, customItems) {
            var map = {};
            var items = [];
            var index;
            var item;
            var key;
            var self = this;

            for (index = 0; index < baseItems.length; index++) {
                item = baseItems[index];
                if (item && item.label) {
                    map[self.normalizeShippingSearch(item.label)] = item;
                }
            }
            for (index = 0; index < customItems.length; index++) {
                item = customItems[index];
                if (item && item.label) {
                    map[self.normalizeShippingSearch(item.label)] = item;
                }
            }
            for (key in map) {
                if (Object.prototype.hasOwnProperty.call(map, key)) {
                    items.push(map[key]);
                }
            }
            return items;
        },

        normalizeShippingSearch: function (value) {
            return $.trim(value || '').toLocaleLowerCase('tr');
        },

        matchesShippingSearch: function (label, query) {
            if (!query) {
                return true;
            }
            return this.normalizeShippingSearch(label).indexOf(this.normalizeShippingSearch(query)) !== -1;
        },

        loadShippingNeighborhoods: function (callback) {
            var self = this;
            var config = window.fvShippingRegions;
            var baseItems;
            var customItems;

            if (!config || !config.active) {
                callback([]);
                return;
            }

            if (window.fvShippingNeighborhoodsList) {
                callback(window.fvShippingNeighborhoodsList);
                return;
            }

            baseItems = window.FV_SHIPPING_NEIGHBORHOODS || [];
            window.fvShippingNeighborhoodsList = self.mergeShippingNeighborhoodLists(baseItems, []);
            callback(window.fvShippingNeighborhoodsList);
        },

        setupShippingRegionField: function () {
            var self = this;
            var config = window.fvShippingRegions;
            var $field = $('.product-customization-field[data-field-name="Gönderim Bölgesi"] [data-selector="customization-form-field"]');

            if (!config || !config.active || !$field.length || $field.data('fv-shipping-init')) {
                return;
            }
            $field.data('fv-shipping-init', true);

            var $control = $field.parent();
            $control.addClass('fv-shipping-region-control fv-shipping-region-loading');
            $control.append('<div class="fv-shipping-region-status">Mahalle listesi yükleniyor...</div>');

            self.loadShippingNeighborhoods(function (neighborhoods) {
                $control.find('.fv-shipping-region-status').remove();
                $control.removeClass('fv-shipping-region-loading');

                if (!neighborhoods.length && (!window.FV_SHIPPING_NEIGHBORHOODS || !window.FV_SHIPPING_NEIGHBORHOODS.length)) {
                    $control.append('<div class="fv-shipping-region-status fv-shipping-region-error">Mahalle verisi bulunamadi. Temaya shipping-neighborhoods-data.js dosyasini yukleyin.</div>');
                    return;
                }

                self.initShippingRegionPicker($field, neighborhoods);
            });
        },

        initShippingRegionPicker: function ($field, neighborhoods) {
            var self = this;
            neighborhoods = (neighborhoods || []).filter(function (item) {
                return item && item.active !== false;
            });
            var $fieldWrap = $field.closest('.product-customization-field');
            var $control = $field.parent();
            var state = {
                open: false,
                view: 'districts',
                district: '',
                query: '',
                page: 0,
                pageSize: 80
            };

            $fieldWrap.find('.select2-container').remove();
            $field
                .addClass('fv-shipping-region-native')
                .attr({
                    tabindex: '-1',
                    'aria-hidden': 'true'
                })
                .hide();

            $control.addClass('fv-shipping-region-control');
            $control.find('.fv-shipping-region-picker').remove();

            var $picker = $('<div class="fv-shipping-region-picker"></div>');
            var $searchWrap = $('<div class="fv-shipping-region-search-wrap"></div>');
            var $valueDisplay = $('<div class="fv-shipping-region-value" tabindex="0" role="button" aria-label="Gönderim bölgesi seç"></div>');
            var $search = $('<input type="text" class="form-control fv-shipping-region-search" placeholder="Mahalle veya semt ara..." autocomplete="off">');
            var $toggle = $('<button type="button" class="fv-shipping-region-toggle" aria-label="Gönderim bölgesi listesi"></button>');
            var $panel = $('<div class="fv-shipping-region-panel"></div>');

            $searchWrap.append($valueDisplay, $search, $toggle);
            $picker.append($searchWrap, $panel);
            $control.append($picker);

            var getActiveByDistrict = function (district) {
                var normalized = self.normalizeShippingSearch(district);
                return neighborhoods.filter(function (item) {
                    return self.normalizeShippingSearch(item.district) === normalized;
                }).sort(function (a, b) {
                    return a.label.localeCompare(b.label, 'tr');
                });
            };

            var getAvailableDistricts = function () {
                var map = {};
                neighborhoods.forEach(function (item) {
                    if (item && item.district) {
                        map[item.district] = true;
                    }
                });
                return Object.keys(map).sort(function (a, b) {
                    return a.localeCompare(b, 'tr');
                });
            };

            var renderPagedList = function (items, title) {
                var totalPages = Math.max(1, Math.ceil(items.length / state.pageSize));
                var safePage = Math.min(state.page, totalPages - 1);
                var start = safePage * state.pageSize;
                var pageItems = items.slice(start, start + state.pageSize);
                var $list = $('<div class="fv-shipping-region-list"></div>');
                var $wrap = $('<div></div>');

                if (title) {
                    $wrap.append('<div class="fv-shipping-region-section-title">' + title + '</div>');
                }

                if (!pageItems.length) {
                    $list.append('<div class="fv-shipping-region-empty">Sonuç bulunamadı</div>');
                } else {
                    pageItems.forEach(function (item) {
                        $list.append(
                            $('<button type="button" class="fv-shipping-region-item"></button>')
                                .attr('data-label', item.label)
                                .text(item.label)
                        );
                    });
                }

                $wrap.append($list);

                if (items.length > state.pageSize) {
                    var $pager = $('<div class="fv-shipping-region-pager"></div>');
                    $pager.append(
                        $('<button type="button" class="fv-shipping-region-page-btn" data-action="prev"></button>')
                            .prop('disabled', safePage === 0)
                            .text('Önceki')
                    );
                    $pager.append(
                        $('<span class="fv-shipping-region-page-info"></span>')
                            .text((safePage + 1) + ' / ' + totalPages + ' (' + items.length + ' mahalle)')
                    );
                    $pager.append(
                        $('<button type="button" class="fv-shipping-region-page-btn" data-action="next"></button>')
                            .prop('disabled', safePage >= totalPages - 1)
                            .text('Sonraki')
                    );
                    $wrap.append($pager);
                }

                return $wrap;
            };

            var renderSearchResults = function (query) {
                var results = neighborhoods.filter(function (item) {
                    return self.matchesShippingSearch(item.label, query);
                });

                return renderPagedList(results, 'Arama Sonuçları');
            };

            var renderDistricts = function () {
                var districts = getAvailableDistricts();
                var $list = $('<div class="fv-shipping-region-list"></div>');

                if (!neighborhoods.length) {
                    return $('<div></div>')
                        .append('<div class="fv-shipping-region-section-title"><span class="fv-shipping-region-pin"></span>Gönderim Bölgeleri</div>')
                        .append('<div class="fv-shipping-region-empty">Mahalle listesi yüklenemedi. Sayfayı yenileyin veya daha sonra tekrar deneyin.</div>');
                }

                if (!districts.length) {
                    return $('<div></div>')
                        .append('<div class="fv-shipping-region-section-title"><span class="fv-shipping-region-pin"></span>Gönderim Bölgeleri</div>')
                        .append('<div class="fv-shipping-region-empty">Aktif mahalle bulunamadı.</div>');
                }

                districts.forEach(function (district) {
                    var count = getActiveByDistrict(district).length;
                    $list.append(
                        $('<button type="button" class="fv-shipping-region-side"></button>')
                            .attr('data-district', district)
                            .append($('<span class="fv-shipping-region-side-label"></span>').text(district))
                            .append($('<span class="fv-shipping-region-side-count"></span>').text(count + ' mahalle'))
                            .append('<span class="fv-shipping-region-chevron">›</span>')
                    );
                });

                return $('<div></div>')
                    .append('<div class="fv-shipping-region-section-title"><span class="fv-shipping-region-pin"></span>İlçe Seçin</div>')
                    .append('<div class="fv-shipping-region-hint">Arama kutusuna yazabilir veya ilçe seçerek mahalle listesine gidebilirsiniz.</div>')
                    .append($list);
            };

            var renderDistrictList = function (district) {
                var items = getActiveByDistrict(district);
                var $content = renderPagedList(items, district);

                $content.prepend('<button type="button" class="fv-shipping-region-back" data-action="back">‹ TÜM İLÇELER</button>');
                return $content;
            };

            var renderPanel = function () {
                var $content;

                if ($.trim(state.query)) {
                    $content = renderSearchResults(state.query);
                } else if (state.view === 'list' && state.district) {
                    $content = renderDistrictList(state.district);
                } else {
                    $content = renderDistricts();
                }

                $panel.empty().append($content.children());
            };

            var updateSelectedDisplay = function (label) {
                var value = $.trim(label || '');

                if (value) {
                    $valueDisplay.text(value).attr('title', value);
                    $picker.addClass('has-value');
                } else {
                    $valueDisplay.text('').removeAttr('title');
                    $picker.removeClass('has-value');
                }
            };

            var focusSearchInput = function () {
                window.setTimeout(function () {
                    var input = $search.get(0);
                    if (!input) {
                        return;
                    }
                    input.focus();
                    var length = input.value.length;
                    if (input.setSelectionRange) {
                        input.setSelectionRange(length, length);
                    }
                }, 0);
            };

            var openPicker = function (query) {
                if (typeof query === 'string') {
                    state.query = query;
                }
                state.open = true;
                $picker.addClass('is-open');
                $search.val(state.query || '');
                focusSearchInput();
                renderPanel();
            };

            var setOpen = function (open) {
                state.open = open;
                $picker.toggleClass('is-open', open);

                if (open) {
                    $search.val(state.query || '');
                    focusSearchInput();
                } else {
                    state.query = '';
                    $search.val('');
                }

                renderPanel();
            };

            var selectLabel = function (label) {
                if ($field.is('select')) {
                    if (!$field.find('option').filter(function () {
                        return $(this).val() === label;
                    }).length) {
                        $field.append($('<option></option>').val(label).text(label));
                    }
                }
                $field.val(label).trigger('change');
                updateSelectedDisplay(label);
                if (window.IdeaTheme && IdeaTheme.checkoutAutoFill && typeof IdeaTheme.checkoutAutoFill.saveFromProductPage === 'function') {
                    IdeaTheme.checkoutAutoFill.saveFromProductPage();
                }
                state.query = '';
                state.view = 'districts';
                state.district = '';
                state.page = 0;
                $search.val('');
                setOpen(false);
            };

            $searchWrap.on('click', function (event) {
                event.stopPropagation();
            });

            $search.on('mousedown', function (event) {
                event.stopPropagation();
            });

            $search.on('focus', function (event) {
                event.stopPropagation();
                if (!state.open) {
                    openPicker($search.val() || '');
                }
            });

            $search.on('click', function (event) {
                event.stopPropagation();
            });

            $valueDisplay.on('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                openPicker('');
            });

            $valueDisplay.on('keydown', function (event) {
                var key = event.key || '';

                if (event.which === 13 || event.which === 32 || event.which === 40) {
                    event.preventDefault();
                    openPicker('');
                    return;
                }

                if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                    event.preventDefault();
                    openPicker(key);
                }
            });

            $search.on('input', function () {
                state.query = $(this).val();
                state.view = 'districts';
                state.district = '';
                state.page = 0;

                if (!state.open) {
                    state.open = true;
                    $picker.addClass('is-open');
                }

                renderPanel();
            });

            $toggle.on('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                setOpen(!state.open);
            });

            $panel.on('mousedown click', function (event) {
                event.stopPropagation();
            });

            $panel.on('click', '.fv-shipping-region-side', function (event) {
                event.preventDefault();
                state.view = 'list';
                state.district = $(this).attr('data-district');
                state.query = '';
                state.page = 0;
                $search.val('');
                renderPanel();
            });

            $panel.on('click', '.fv-shipping-region-page-btn', function (event) {
                event.preventDefault();
                var action = $(this).attr('data-action');
                if (action === 'prev') {
                    state.page = Math.max(0, state.page - 1);
                } else if (action === 'next') {
                    state.page += 1;
                }
                renderPanel();
            });

            $panel.on('click', '.fv-shipping-region-item', function (event) {
                event.preventDefault();
                selectLabel($(this).attr('data-label'));
            });

            $panel.on('click', '.fv-shipping-region-back', function (event) {
                event.preventDefault();
                state.view = 'districts';
                state.district = '';
                renderPanel();
            });

            $(document).on('click.fvShippingRegion', function (event) {
                if (!$(event.target).closest('.fv-shipping-region-picker').length) {
                    setOpen(false);
                }
            });

            if ($field.val()) {
                updateSelectedDisplay($field.val());
            }
        },

        pad2: function (value) {
            value = parseInt(value, 10);
            return value < 10 ? '0' + value : String(value);
        },

        getDeliveryMonthsTr: function () {
            return ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
        },

        getDeliveryDaysTr: function () {
            return ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
        },

        formatDeliveryDateLabel: function (date) {
            var months = this.getDeliveryMonthsTr();
            return date.getDate() + ' ' + months[date.getMonth()];
        },

        formatDeliveryDateValue: function (date) {
            return this.pad2(date.getDate()) + '.' + this.pad2(date.getMonth() + 1) + '.' + date.getFullYear();
        },

        formatDeliveryIsoDate: function (date) {
            return date.getFullYear() + '-' + this.pad2(date.getMonth() + 1) + '-' + this.pad2(date.getDate());
        },

        addDeliveryDays: function (date, days) {
            var result = new Date(date.getTime());
            result.setDate(result.getDate() + days);
            return result;
        },

        startOfDeliveryDay: function (date) {
            return new Date(date.getFullYear(), date.getMonth(), date.getDate());
        },

        parseDeliveryDateValue: function (value) {
            var parts = $.trim(value || '').split('.');
            if (parts.length !== 3) {
                return null;
            }
            var day = parseInt(parts[0], 10);
            var month = parseInt(parts[1], 10) - 1;
            var year = parseInt(parts[2], 10);
            if (!day || month < 0 || !year) {
                return null;
            }
            return new Date(year, month, day);
        },

        notifyCustomizationChange: function () {
            if (window.IdeaTheme && IdeaTheme.checkoutAutoFill && typeof IdeaTheme.checkoutAutoFill.saveFromProductPage === 'function') {
                IdeaTheme.checkoutAutoFill.saveFromProductPage();
            }
        },

        getDeliveryTimeSlots: function () {
            return [
                { id: 'morning', label: '10.00 - 14.00', value: '10:00 - 14:00' },
                { id: 'afternoon', label: '14.00 - 20.00', value: '14:00 - 20:00' }
            ];
        },

        isDeliveryMinuteBeforeCutoff: function (cutoffHour, cutoffMinute) {
            var now = new Date();
            var hour = now.getHours();
            var minute = now.getMinutes();

            if (hour < cutoffHour) {
                return true;
            }
            if (hour > cutoffHour) {
                return false;
            }
            return minute < cutoffMinute;
        },

        isTodayDeliveryDateAllowed: function () {
            return this.isDeliveryMinuteBeforeCutoff(19, 1);
        },

        isDeliverySlotAvailableToday: function (slotId) {
            if (slotId === 'morning') {
                return this.isDeliveryMinuteBeforeCutoff(13, 1);
            }
            if (slotId === 'afternoon') {
                return this.isDeliveryMinuteBeforeCutoff(19, 1);
            }
            return true;
        },

        isDeliveryDateToday: function (date) {
            if (!date) {
                return false;
            }
            return date.getTime() === this.startOfDeliveryDay(new Date()).getTime();
        },

        initDeliveryScheduleState: function () {
            if (!this.deliveryScheduleState) {
                this.deliveryScheduleState = {
                    dateUi: null,
                    timeUi: null,
                    refreshTimer: null
                };
            }
            return this.deliveryScheduleState;
        },

        registerDeliveryDateUi: function (dateUi) {
            this.initDeliveryScheduleState().dateUi = dateUi;
        },

        registerDeliveryTimeUi: function (timeUi) {
            this.initDeliveryScheduleState().timeUi = timeUi;
            this.applyDeliveryScheduleRules();
            this.startDeliveryScheduleRefresh();
        },

        startDeliveryScheduleRefresh: function () {
            var self = this;
            var state = this.deliveryScheduleState;

            if (!state || state.refreshTimer) {
                return;
            }

            state.refreshTimer = window.setInterval(function () {
                self.applyDeliveryScheduleRules();
            }, 60000);
        },

        setDeliveryOptionDisabled: function ($option, disabled) {
            if (!$option || !$option.length) {
                return;
            }

            $option.toggleClass('is-disabled', disabled).attr('aria-disabled', disabled ? 'true' : 'false');
        },

        setDeliverySlotDisabled: function ($slot, disabled) {
            if (!$slot || !$slot.length) {
                return;
            }

            $slot.prop('disabled', disabled).toggleClass('is-disabled', disabled).attr('aria-disabled', disabled ? 'true' : 'false');
        },

        applyDeliveryScheduleRules: function () {
            var self = this;
            var state = this.deliveryScheduleState;

            if (!state || !state.dateUi || !state.timeUi) {
                return;
            }

            var dateUi = state.dateUi;
            var timeUi = state.timeUi;
            var todayAllowed = self.isTodayDeliveryDateAllowed();
            var selectedDate = self.parseDeliveryDateValue(dateUi.$field.val());
            var isTodaySelected = self.isDeliveryDateToday(selectedDate);
            var $todayOption = dateUi.$options.find('[data-offset="0"]');

            self.setDeliveryOptionDisabled($todayOption, !todayAllowed);
            dateUi.$calendarPicker.attr('min', self.formatDeliveryIsoDate(todayAllowed ? dateUi.today : self.addDeliveryDays(dateUi.today, 1)));

            if (!todayAllowed && isTodaySelected) {
                dateUi.applyDate(dateUi.getPresetDate(1), dateUi.$options.find('[data-offset="1"]'), true);
                isTodaySelected = false;
            }

            timeUi.slots.forEach(function (slot) {
                var $btn = timeUi.$slotButtons[slot.id];
                var disabled = isTodaySelected && !self.isDeliverySlotAvailableToday(slot.id);
                self.setDeliverySlotDisabled($btn, disabled);
            });

            var currentValue = $.trim(timeUi.$field.val() || '');
            if (currentValue === '10:00 - 16:00') {
                currentValue = '10:00 - 14:00';
            }

            var activeSlot = null;
            timeUi.slots.forEach(function (slot) {
                if (slot.value === currentValue) {
                    activeSlot = slot;
                }
            });

            if (activeSlot && isTodaySelected && !self.isDeliverySlotAvailableToday(activeSlot.id)) {
                timeUi.clearSelection();
            }
        },

        setupDeliveryDateField: function () {
            var self = this;
            var $field = $('.product-customization-field[data-field-name="Teslimat Tarihi"] [data-selector="customization-form-field"]');
            if (!$field.length || $field.data('fv-date-init')) {
                return;
            }
            $field.data('fv-date-init', true);

            var $fieldWrap = $field.closest('.product-customization-field');
            var $wrap = $field.parent();
            var today = self.startOfDeliveryDay(new Date());
            var presets = [
                { offset: 0, subLabel: 'Bugün' },
                { offset: 1, subLabel: 'Yarın' },
                { offset: 2, subLabel: '' }
            ];

            $fieldWrap.addClass('fv-delivery-date-field');
            $wrap.addClass('fv-delivery-date-wrap');
            $wrap.find('.fv-delivery-date-ui').remove();

            $field
                .addClass('fv-delivery-native-field')
                .attr({
                    readonly: true,
                    autocomplete: 'off',
                    tabindex: '-1',
                    'aria-hidden': 'true'
                });

            var $ui = $('<div class="fv-delivery-date-ui" role="group" aria-label="Teslimat tarihi seçimi"></div>');
            var $options = $('<div class="fv-delivery-date-options"></div>');
            var calendarInputId = 'fv-delivery-calendar-' + String(Date.now()) + String(Math.floor(Math.random() * 1000));
            var $calendarPicker = $('<input type="date" class="fv-delivery-date-calendar-input">')
                .attr({
                    id: calendarInputId,
                    min: self.formatDeliveryIsoDate(today),
                    'aria-label': 'Takvimden teslimat tarihi seçin'
                });

            $wrap.append($ui);
            $ui.append($options);

            var openCalendarPicker = function () {
                var input = $calendarPicker[0];
                if (!input) {
                    return;
                }
                input.focus();
                if (typeof input.showPicker === 'function') {
                    try {
                        input.showPicker();
                        return;
                    } catch (error) {
                        // iOS / bazı tarayıcılarda showPicker kullanıcı jesti olmadan patlayabiliyor.
                    }
                }
                input.click();
            };

            var getPresetDate = function (offset) {
                return self.startOfDeliveryDay(self.addDeliveryDays(today, offset));
            };

            var getPresetLabel = function (preset) {
                if (preset.subLabel) {
                    return preset.subLabel;
                }
                return self.getDeliveryDaysTr()[getPresetDate(preset.offset).getDay()];
            };

            var setActiveOption = function ($option) {
                $options.find('.fv-delivery-date-option').removeClass('is-selected').attr('aria-pressed', 'false');
                $option.addClass('is-selected').attr('aria-pressed', 'true');
            };

            var applyDate = function (date, $activeOption, skipRules) {
                $field.val(self.formatDeliveryDateValue(date)).trigger('change');
                $calendarPicker.val(self.formatDeliveryIsoDate(date));
                if ($activeOption && $activeOption.length) {
                    setActiveOption($activeOption);
                }
                self.notifyCustomizationChange();
                if (!skipRules) {
                    self.applyDeliveryScheduleRules();
                }
            };

            presets.forEach(function (preset) {
                var date = getPresetDate(preset.offset);
                var $option = $('<button type="button" class="fv-delivery-date-option"></button>')
                    .attr({
                        'data-offset': preset.offset,
                        'aria-pressed': 'false'
                    })
                    .append($('<span class="fv-delivery-date-option-date"></span>').text(self.formatDeliveryDateLabel(date)))
                    .append($('<span class="fv-delivery-date-option-label"></span>').text(getPresetLabel(preset)));

                $option.on('click', function (event) {
                    event.preventDefault();
                    if ($option.hasClass('is-disabled')) {
                        return;
                    }
                    applyDate(getPresetDate(preset.offset), $option);
                });

                $options.append($option);
            });

            var $calendarOption = $('<label class="fv-delivery-date-option fv-delivery-date-option--calendar"></label>')
                .attr({
                    'data-action': 'calendar',
                    'aria-pressed': 'false',
                    'aria-label': 'Takvimden tarih seç'
                })
                .append($calendarPicker)
                .append(
                    '<span class="fv-delivery-date-option-icon" aria-hidden="true">' +
                    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
                    '<rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/>' +
                    '<path d="M8 3V7M16 3V7M3 10H21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
                    '</svg></span>'
                )
                .append($('<span class="fv-delivery-date-option-label"></span>').text('Takvim'));

            $calendarOption.on('click', function () {
                openCalendarPicker();
            });

            $options.append($calendarOption);

            $calendarPicker.on('change', function () {
                var value = this.value;
                if (!value) {
                    return;
                }
                var parts = value.split('-');
                if (parts.length !== 3) {
                    return;
                }
                var selectedDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));

                if (!self.isTodayDeliveryDateAllowed() && self.isDeliveryDateToday(selectedDate)) {
                    $calendarPicker.val(self.formatDeliveryIsoDate(self.addDeliveryDays(today, 1)));
                    applyDate(self.addDeliveryDays(today, 1), $options.find('[data-offset="1"]'));
                    return;
                }

                var matchedPreset = null;

                presets.forEach(function (preset) {
                    var presetDate = getPresetDate(preset.offset);
                    if (presetDate.getTime() === selectedDate.getTime()) {
                        matchedPreset = $options.find('.fv-delivery-date-option[data-offset="' + preset.offset + '"]');
                    }
                });

                if (matchedPreset && matchedPreset.length) {
                    applyDate(selectedDate, matchedPreset);
                    return;
                }

                applyDate(selectedDate, $calendarOption);
            });

            var existingDate = self.parseDeliveryDateValue($field.val());
            if (existingDate) {
                var existingIso = self.formatDeliveryIsoDate(existingDate);
                $calendarPicker.val(existingIso);
                var matched = null;
                presets.forEach(function (preset) {
                    if (getPresetDate(preset.offset).getTime() === existingDate.getTime()) {
                        matched = $options.find('.fv-delivery-date-option[data-offset="' + preset.offset + '"]');
                    }
                });
                if (matched && matched.length) {
                    setActiveOption(matched);
                } else {
                    setActiveOption($calendarOption);
                }
            } else if (self.isTodayDeliveryDateAllowed()) {
                applyDate(today, $options.find('.fv-delivery-date-option[data-offset="0"]'));
            } else {
                applyDate(self.addDeliveryDays(today, 1), $options.find('.fv-delivery-date-option[data-offset="1"]'));
            }

            self.registerDeliveryDateUi({
                $field: $field,
                $options: $options,
                $calendarPicker: $calendarPicker,
                today: today,
                getPresetDate: getPresetDate,
                applyDate: applyDate
            });
        },

        setupDeliveryTimeField: function () {
            var self = this;
            var $field = $('.product-customization-field[data-field-name="Teslimat Saati"] [data-selector="customization-form-field"]');
            if (!$field.length || $field.data('fv-time-init')) {
                return;
            }
            $field.data('fv-time-init', true);

            var $fieldWrap = $field.closest('.product-customization-field');
            var $wrap = $field.parent();
            var slots = self.getDeliveryTimeSlots();
            var $slotButtons = {};

            $fieldWrap.addClass('fv-delivery-time-field');
            $wrap.addClass('fv-delivery-time-wrap');
            $wrap.find('.fv-delivery-time-ui').remove();

            $field
                .addClass('fv-delivery-native-field')
                .attr({
                    type: 'text',
                    readonly: true,
                    autocomplete: 'off',
                    tabindex: '-1',
                    'aria-hidden': 'true'
                });

            var $ui = $('<div class="fv-delivery-time-ui" role="group" aria-label="Teslimat saati seçimi"></div>');
            var $slotsWrap = $('<div class="fv-delivery-time-slots"></div>');
            $ui.append($slotsWrap);
            $wrap.append($ui);

            var setActiveSlot = function ($slot) {
                $slotsWrap.find('.fv-delivery-time-slot').removeClass('is-selected').attr('aria-pressed', 'false');
                $slot.addClass('is-selected').attr('aria-pressed', 'true');
            };

            var clearSelection = function () {
                $field.val('').trigger('change');
                $slotsWrap.find('.fv-delivery-time-slot').removeClass('is-selected').attr('aria-pressed', 'false');
                self.notifyCustomizationChange();
            };

            var applySlot = function (slot, $slotButton) {
                $field.val(slot.value).trigger('change');
                setActiveSlot($slotButton);
                self.notifyCustomizationChange();
            };

            slots.forEach(function (slot) {
                var $slot = $('<button type="button" class="fv-delivery-time-slot"></button>')
                    .attr({
                        'data-slot-id': slot.id,
                        'data-value': slot.value,
                        'aria-pressed': 'false'
                    })
                    .text(slot.label);

                $slotButtons[slot.id] = $slot;

                $slot.on('click', function (event) {
                    event.preventDefault();
                    if ($slot.hasClass('is-disabled') || $slot.prop('disabled')) {
                        return;
                    }
                    applySlot(slot, $slot);
                });

                $slotsWrap.append($slot);
            });

            var currentValue = $.trim($field.val() || '');
            if (currentValue === '10:00 - 16:00') {
                currentValue = '10:00 - 14:00';
            }
            if (currentValue) {
                var $matched = $slotsWrap.find('.fv-delivery-time-slot').filter(function () {
                    return $.trim($(this).attr('data-value')) === currentValue || $.trim($(this).text()) === currentValue;
                }).first();
                if ($matched.length) {
                    setActiveSlot($matched);
                }
            }

            self.registerDeliveryTimeUi({
                $field: $field,
                $slots: $slotsWrap,
                $slotButtons: $slotButtons,
                slots: slots,
                clearSelection: clearSelection
            });
        },

        allButtonAddSpan: function() {
            const btnElements = document.querySelectorAll('.btn');
            btnElements.forEach(function(element) {
                const meaningfulNodes = Array.from(element.childNodes).filter(node => {
                    if (node.nodeType === 1) {
                        return true;
                    }
                    if (node.nodeType === 3 && node.textContent.trim() !== '') {
                        return true;
                    }
                    return false;
                });
                const isAlreadyCorrect =
                    meaningfulNodes.length === 1 &&
                    meaningfulNodes[0].nodeName === 'SPAN';
                if (isAlreadyCorrect) {
                    return;
                }
                const wrapperSpan = document.createElement('span');
                while (element.firstChild) {
                    wrapperSpan.appendChild(element.firstChild);
                }
                element.appendChild(wrapperSpan);
            });
        },

        responsiveTabs: function(){
            IdeaApp.product.productTab('.product-detail-tab', function () {}, function () {});
            $('.product-detail-tab-row [data-tab-index]').on('click', function(event) {
                if($(this).parent().attr('class').indexOf('active') > -1) {
                    $(this).next().slideUp();
                    $(this).parent().removeClass('active');
                } else {
                    $(this).next().slideDown().parent().siblings().find('[data-tab-content]').slideUp();
                    $('.product-detail-tab-row').removeClass('active');
                    $(this).parent().addClass('active');
                }
                $('html, body').animate({
                    scrollTop: $(this).parent().parent().offset().top - 15
                }, 500);
            });
            {% if theme.settings.product_detail_mobile_first_tab %}
                $('.product-detail-tab-content .product-detail-tab-row.active .active[data-tab-content]').show();
            {% endif %}
            var productId = $('.product-detail-tab').attr('data-product-id');
            $.ajax({
                url: '/taksit-secenekleri',
                data: "productId=" + productId,
                success: function (response) {
                    $('[data-selector="product-payment-options"]').html(response);
                }
            });
        },

		thumbImagesCarousel: function () {
			$('#product-thumb-image').slick({
				vertical: true,
				verticalSwiping: true,
				autoplay: false,
				arrows: false,
				infinite: false,
				speed: 300,
				slidesToShow: 4,
				slidesToScroll: 4,
				prevArrow: `
                    <button type="button" class="slick-prev" aria-label="Previous">
                        <svg width="6.333" height="11.503" viewBox="0 0 6.333 11.503">
                            <path id="icon-arrow-left" d="M60.278,5.341,55.105.17a.581.581,0,0,0-.822.821l4.762,4.761-4.762,4.761a.581.581,0,0,0,.822.821l5.173-5.171A.586.586,0,0,0,60.278,5.341Z" transform="translate(60.446 11.503) rotate(180)" fill="#323232"/>
                        </svg>
                    </button>
                `,
                nextArrow: `
                    <button type="button" class="slick-next" aria-label="Next">
                        <svg width="6.333" height="11.503" viewBox="0 0 6.333 11.503">
                            <path id="icon-arrow-right" d="M60.278,5.341,55.105.17a.581.581,0,0,0-.822.821l4.762,4.761-4.762,4.761a.581.581,0,0,0,.822.821l5.173-5.171A.586.586,0,0,0,60.278,5.341Z" transform="translate(-54.113 0)" fill="#323232"/>
                        </svg>
                    </button>
                `,
				responsive: [
                    {
                        breakpoint: 992,
                        settings: {
                            vertical: false,
                            verticalSwiping: false,
                            slidesToShow: 4,
                            slidesToScroll: 4
                        }
                    }
                ]
			});
		},

		zoom: {
			config: {
				gallery: 'product-thumb-image',
				responsive: true,
				zoomType: "inner",
				borderSize: 0,
				cursor: 'crosshair',
				onZoomedImageLoaded: function () {
					$('#primary-image').unbind('touchmove mousewheel');
					if($('#product-thumb-image .thumb-item a.zoomGalleryActive').length < 1) {
						$('#product-thumb-image .thumb-item:first-child a').addClass('zoomGalleryActive');
					}
				}
			},
			init: function() {
				$('.zoomContainer').remove();
				$('#primary-image').elevateZoom(this.config);
				this.eventListener();
			},
			eventListener: function() {
				var self = this;
				$('#primary-image, .product-image-item a').on('click', function (e) {
                    e.preventDefault();
                    var ez = $(this).data('elevateZoom');
                    if (ez) {
                        $.fancybox.open(ez.getGalleryList(), {
                            i18n: {
                                en: {
                                    SHARE: "{{ theme.settings.fancybox_share }}"
                                }
                            }
                        });
                    } else {
                        $.fancybox.open(
                            $('[data-fancybox="gallery"]').map(function () {
                                return {
                                    src: $(this).attr('href'),
                                    type: 'image'
                                };
                            }).get(),
                            {
                                i18n: {
                                    en: {
                                        SHARE: "{{ theme.settings.fancybox_share }}"
                                    }
                                }
                            },
                            $('[data-fancybox="gallery"]').index(this)
                        );
                    }
                });
				$('#product-thumb-image .thumb-item a').on('click tap', function() {
					var image = $('#primary-image');
					$('.zoomContainer').remove();
					image.removeData('elevateZoom').attr('src', $(this).data('image')).data('zoom-image', $(this).data('zoom-image')).elevateZoom(IdeaTheme.product.zoom.config);
				});
			}
		},

        {% if theme.settings.mobile_product_sticky_status %}
            addtocartScroll: function() {
                var cartButtonHeights = $('.product-cart-buttons').offset().top + 60;
                if($(window).scrollTop() > cartButtonHeights) {
                    $('body').addClass('product-sticked');
                } else {
                    $('body').removeClass('product-sticked');
                }
            },
        {% endif %}

		eventListener: function () {
			var self = this;
            {% if theme.settings.mobile_product_sticky_status %}
                $(window).scroll(function () {
                    self.addtocartScroll();
                });
            {% endif %}
		}
	}
})(jQuery, window);