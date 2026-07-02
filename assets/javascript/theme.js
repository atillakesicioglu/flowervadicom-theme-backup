;(function ($, w) {
	'use strict';
	if (!w.jQuery) {
		throw 'IdeaApp: jQuery not found';
	}
	w.IdeaTheme = {

		init: function () {
			IdeaTheme.navigationMenu.init();
			IdeaTheme.cart.init();
            IdeaTheme.shippingRegionFees.init();
            IdeaTheme.cartLinkedItems.init();
            IdeaTheme.addonProducts.init();
            IdeaTheme.checkoutAutoFill.init();
			this.eventListener();
			this.afterInit();
		},

		afterInit: function () {
			this.cart.updateCartContainer();
			this.initLazyLoad();
			if (this[IdeaApp.helpers.getRouteGroup()] !== undefined) {
				this[IdeaApp.helpers.getRouteGroup()].init();
			}
			this.login.init();
            this.dropBox.init();
            this.bannerTitle();
            if (IdeaApp.helpers.getRouteGroup() == 'product-list' || IdeaApp.helpers.getRouteGroup() == 'combine-list') {
                this.hasFilterOption();
            }
            if (IdeaApp.helpers.getRouteName() == 'filter') {
                {% if theme.settings.display_showcase_sorting_options %}
                    this.showcaseSorting.init();
                {% endif %}
            }
            this.headerTextSlider('.header-top-bar');
            this.entrySlider('#entry-slider > div');
            this.categoryBannerSlider('.category-banner-wrapper .category-banner-content');
            this.shippingpurposeBannerSlider('.shipping-purpose-banner-wrapper .shipping-purpose-banner-content');
            this.entryBannerSlider('.entry-banner-wrapper .entry-banner-content');
            this.initSlider('.home-products .products-content');
            this.initSlider('.featured-products .products-content');
            if (IdeaApp.helpers.matchMedia('(min-width: 992px)')) {
                this.showcaseImageSlider('.showcase');
            }
            if (IdeaTheme.checkoutAutoFill && typeof IdeaTheme.checkoutAutoFill.bootstrapStep2Fill === 'function') {
                IdeaTheme.checkoutAutoFill.bootstrapStep2Fill();
            }
		},

        hasFilterOption: function(){
            IdeaApp[IdeaApp.helpers.getRouteGroup()].filter.checkFilterMenu = function(){
                if (!IdeaApp.helpers.matchMedia('(max-width: 991px)')) {
                    $('.filter-options-title').parents('#filter-wrapper').removeClass('has-filter-option');
                    return;
                }
                if ($('.filter-menu .filter-menu-groups').length > 0 || $('.horizontal-filter-menu .filter-menu-groups').length > 0) {
                    $('.filter-options-title').parents('#filter-wrapper').addClass('has-filter-option');
                    var selectedItemCount = $('.filter-menu-selected-item').length;
                    if (selectedItemCount > 0) {
                        $('.filter-options-title span').text('(' + selectedItemCount + ')');
                    }
                }
            }
        },

        dropBox: {
            selector: '.dropbox',
            speed: 200,
            activeClass: 'active',
            targetClass: 'dropbox-content',
            closeClass: 'dropbox-close',
            activeBox: null,

            init: function () {
                this.mouseup();
                this.eventListener();
            },

            click: function (element) {
                let self = this,
                target = $('.' + element.data('target'));
                $('body').find('.dropbox-overlay').remove();
                if (element.hasClass(this.activeClass)) {
                    this.reset();
                } else {
                    switch (element.attr('data-mode')) {
                        case 'fade':
                            this.show(target);
                            break;
                        default:
                            this.slideDown(target);
                            break;
                    }
                    this.reset();
                    this.mouseup();
                    this.addClasses(element);
                    this.activeBox = element;
                    if (element.data('close')) {
                        target.append('<div class="' + self.closeClass + '" />');
                    }
                    if (element.data('overlay')) {
                        $('body').append('<div class="dropbox-overlay" />');
                        $('.dropbox-overlay').show();
                    }
                }
            },

            mouseup: function () {
                var self = this;
                $(document).bind('mouseup tap', function (e) {
                    if (!$('.' + self.targetClass).is(e.target) && $('.' + self.targetClass).has(e.target).length == 0 && !$(self.selector).is(e.target) && !$(self.selector).find('*').is(e.target)) {
                        self.reset();
                    }
                });
            },

            addClasses: function (element) {
                $(this.selector).removeClass(this.activeClass);
                $('body').addClass(element.data('target') + '-active');
                element.addClass(this.activeClass);
            },

            show: function (element) {
                element.stop(true, true).fadeIn(100);
            },

            hide: function (element) {
                element.stop(true).fadeOut(100);
            },

            slideDown: function (element) {
                element.stop(true, true).slideDown(100);
            },

            slideUp: function (element) {
                element.stop(true).slideUp(100);
            },

            reset: function () {
                if (this.activeBox) {
                    var target = this.activeBox.data('target');
                    switch (this.activeBox.data('mode')) {
                        case 'fade':
                            this.hide($('.' + target));
                            break;
                        default:
                            this.slideUp($('.' + target));
                            break;
                    }
                    $('body').removeClass(target + '-active');
                    this.activeBox = null;
                }
                $(this.selector).removeClass(this.activeClass);
                $('.dropbox-overlay').hide();
                $(document).unbind('mouseup');
            },

            eventListener: function () {
                var self = this;
                $(document).on('click tap', self.selector, function () {
                    self.click($(this));
                    if ($(this).parents('.showcase').length > 0) {
                        $(this).parents('.showcase').find('.showcase-variant-single-group-parent').parents('.showcase-variant-content').addClass('variant-loading');
                        IdeaTheme.variant.firstVariantClickControl($(this));
                    }
                });
                $(document).on('click tap', '.' + self.closeClass, function () {
                    self.reset();
                });
            }
        },

        showcaseImageSlider: function(element) {
            $(element).each(function(){
                if ($(this).hasClass('slide-active')) {
                    return;
                }
                var thumbs = $(this).find('.showcase-thumbs-image a'),
                    thumbsLength = thumbs.length,
                    thumbsWidth = 100 / thumbsLength;
                $(this).find('.showcase-thumbs-image a').css('width',''+thumbsWidth+'%');
                $('.showcase-image-dots button:first-child').addClass('active');
                thumbs.on('mouseenter',function() {
                    var imageData = $(this).data('thumb'),
                        thumbsIndex = $(this).index();
                    $(this).parents('.showcase-image').find('.showcase-image-dots button').eq(thumbsIndex).addClass('active').siblings().removeClass('active');
                    $(this).parents('.showcase-image').find('.showcase-image-item img').attr('src',imageData);
                    $(this).parents('.showcase-image').find('.showcase-image-item img').attr('data-src',imageData);
                });
                $(this).on('mouseleave', function(){
                    var showcaseImageFirst = thumbs.eq(0).attr('data-thumb');
                    $(this).find('.showcase-image-item a img').attr('src', showcaseImageFirst);
                });
                $(this).addClass('slide-active');
            });
        },

        entryBannerSlider: function (element) {
            if ($(element).length == 0) {
                return;
            }
            $(element).slick({
                autoplay: true,
                autoplaySpeed: 6000,
                arrows: false,
                dots: false,
                infinite: false,
                speed: 300,
                slidesToShow: 4,
                slidesToScroll: 4,
                prevArrow: `
                    <button type="button" class="slick-prev" aria-label="Previous">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.4955 14.9946L7.49731 9.9964L12.4955 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                nextArrow: `
                    <button type="button" class="slick-next" aria-label="Next">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M7.49731 14.9946L12.4955 9.9964L7.49731 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                responsive: [
                    {
                        breakpoint: 575,
                        settings: {
                            slidesToShow: 2,
                            slidesToScroll: 2,
                            dots: true
                        }
                    }
                ]
            });
            var dots = $(element).find('.slick-dots');
            if (dots.find('li').length <= 1) {
                dots.hide();
            }
            $(element).on('afterChange', function(event, slick, currentSlide){
                if((slick.$slides.length - slick.options.slidesToShow) <= currentSlide){
                    $(element).slick('slickPause');
                    setTimeout(function(){
                        $(element).slick('slickGoTo',0);
                        $(element).slick('slickPlay');
                    }, $(element).slick('slickGetOption', 'autoplaySpeed'));
                }
            });
        },

        shippingpurposeBannerSlider: function (element) {
            if ($(element).length == 0) {
                return;
            }
            $(element).slick({
                autoplay: true,
                autoplaySpeed: 6000,
                arrows: false,
                dots: false,
                infinite: false,
                speed: 300,
                slidesToShow: 5,
                slidesToScroll: 5,
                prevArrow: `
                    <button type="button" class="slick-prev" aria-label="Previous">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.4955 14.9946L7.49731 9.9964L12.4955 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                nextArrow: `
                    <button type="button" class="slick-next" aria-label="Next">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M7.49731 14.9946L12.4955 9.9964L7.49731 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                responsive: [
                    {
                        breakpoint: 1199,
                        settings: {
                            slidesToShow: 3,
                            slidesToScroll: 3,
                            dots: true
                        }
                    },
                    {
                        breakpoint: 575,
                        settings: {
                            slidesToShow: 2,
                            slidesToScroll: 2,
                            dots: true
                        }
                    }
                ]
            });
            var dots = $(element).find('.slick-dots');
            if (dots.find('li').length <= 1) {
                dots.hide();
            }
            $(element).on('afterChange', function(event, slick, currentSlide){
                if((slick.$slides.length - slick.options.slidesToShow) <= currentSlide){
                    $(element).slick('slickPause');
                    setTimeout(function(){
                        $(element).slick('slickGoTo',0);
                        $(element).slick('slickPlay');
                    }, $(element).slick('slickGetOption', 'autoplaySpeed'));
                }
            });
        },

        categoryBannerSlider: function (element) {
            if ($(element).length == 0) {
                return;
            }
            $(element).slick({
                autoplay: true,
                autoplaySpeed: 6000,
                arrows: false,
                dots: false,
                infinite: false,
                speed: 300,
                slidesToShow: 6,
                slidesToScroll: 6,
                prevArrow: `
                    <button type="button" class="slick-prev" aria-label="Previous">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.4955 14.9946L7.49731 9.9964L12.4955 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                nextArrow: `
                    <button type="button" class="slick-next" aria-label="Next">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M7.49731 14.9946L12.4955 9.9964L7.49731 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                responsive: [
                    {
                        breakpoint: 575,
                        settings: {
                            slidesToShow: 3.5,
                            slidesToScroll: 4
                        }
                    }
                ]
            });
            var dots = $(element).find('.slick-dots');
            if (dots.find('li').length <= 1) {
                dots.hide();
            }
            $(element).on('afterChange', function(event, slick, currentSlide){
                if((slick.$slides.length - slick.options.slidesToShow) <= currentSlide){
                    $(element).slick('slickPause');
                    setTimeout(function(){
                        $(element).slick('slickGoTo',0);
                        $(element).slick('slickPlay');
                    }, $(element).slick('slickGetOption', 'autoplaySpeed'));
                }
            });
        },

        entrySlider: function (element) {
            if ($(element).length == 0) {
                return;
            }
            $(element).not('.slick-initialized').slick({
                slidesToShow: 1,
                slidesToScroll: 1,
                infinite: false,
                autoplay : false,
                autoplaySpeed : 6000,
                arrows : false,
                dots: true,
                swipe: true,
                speed : 300,
                fade : true,
                prevArrow: `
                    <button type="button" class="slick-prev" aria-label="Previous">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.4955 14.9946L7.49731 9.9964L12.4955 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                nextArrow: `
                    <button type="button" class="slick-next" aria-label="Next">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M7.49731 14.9946L12.4955 9.9964L7.49731 4.9982" stroke="#0A0A0A" stroke-width="1.24955" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                responsive: [
                    {
                        breakpoint: 1099,
                        settings: {
                            arrows: true
                        }
                    }
                ]
            });
            var dots = $(element).find('.slick-dots');
            if (dots.find('li').length <= 1) {
                dots.hide();
            }
            $(element).on('afterChange', function(event, slick, currentSlide){
                if((slick.$slides.length - slick.options.slidesToShow) <= currentSlide){
                    $(element).slick('slickPause');
                    setTimeout(function(){
                        $(element).slick('slickGoTo',0);
                        $(element).slick('slickPlay');
                    }, $(element).slick('slickGetOption', 'autoplaySpeed'));
                }
            });
        },
        
        headerTextSlider: function (element) {
            if ($(element).length == 0) {
                return;
            }
            $(element).slick({
                vertical: true,
				verticalSwiping: true,
                autoplay: true,
                autoplaySpeed: 4000,
                arrows: false,
                dots: false,
                infinite: true,
                speed: 300,
                slidesToShow: 1,
                slidesToScroll: 1,
                prevArrow: `
                    <button type="button" class="slick-prev" aria-label="Previous">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M15.0001 19.92L8.48009 13.4C7.71009 12.63 7.71009 11.37 8.48009 10.6L15.0001 4.07996" stroke="#4D4D4D" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                nextArrow: `
                    <button type="button" class="slick-next" aria-label="Next">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M8.90991 19.92L15.4299 13.4C16.1999 12.63 16.1999 11.37 15.4299 10.6L8.90991 4.07996" stroke="white" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `,
                responsive: [
                    {
                        breakpoint: 768,
                        settings: {
                            vertical: false,
                            verticalSwiping: false,
                            fade: true
                        }
                    }
                ]
            });
            $(element).on('afterChange', function(event, slick, currentSlide){
                if((slick.$slides.length - slick.options.slidesToShow) <= currentSlide){
                    $(element).slick('slickPause');
                    setTimeout(function(){
                        $(element).slick('slickGoTo',0);
                        $(element).slick('slickPlay');
                    }, $(element).slick('slickGetOption', 'autoplaySpeed'));
                }
            });
        },
        
        initSlider: function (element) {
            if ($(element).length == 0) {
                return;
            }
            $(element).slick({
                autoplay: true,
                autoplaySpeed: 6000,
                arrows: false,
                dots: false,
                infinite: false,
                speed: 300,
                slidesToShow: 5,
                slidesToScroll: 5,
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
                        breakpoint: 1681,
                        settings: {
                            slidesToShow: 4,
                            slidesToScroll: 4
                        }
                    },
                    {
                        breakpoint: 1199,
                        settings: {
                            slidesToShow: 3,
                            slidesToScroll: 3,
                            arrows: false,
                            dots: true
                        }
                    },
                    {
                        breakpoint: 767,
                        settings: {
                            slidesToShow: 2,
                            slidesToScroll: 2,
                            arrows: false,
                            dots: true
                        }
                    },
                    {
                        breakpoint: 575,
                        settings: {
                            slidesToShow: 2,
                            slidesToScroll: 2,
                            arrows: false,
                            dots: true
                        }
                    }
                ]
            });
            var dots = $(element).find('.slick-dots');
            if (dots.find('li').length <= 1) {
                dots.hide();
            }
            $(element).on('afterChange', function(event, slick, currentSlide){
                if((slick.$slides.length - slick.options.slidesToShow) <= currentSlide){
                    $(element).slick('slickPause');
                    setTimeout(function(){
                        $(element).slick('slickGoTo',0);
                        $(element).slick('slickPlay');
                    }, $(element).slick('slickGetOption', 'autoplaySpeed'));
                }
            });
        },

        offeredinitSlider: function (element) {
            if ($(element).length == 0) {
                return;
            }
            $(element).slick({
				vertical: true,
				verticalSwiping: true,
                autoplay: true,
                autoplaySpeed: 6000,
                arrows: false,
                dots: false,
                infinite: false,
                speed: 300,
                slidesToShow: 4,
                slidesToScroll: 1,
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
            });
            var dots = $(element).find('.slick-dots');
            if (dots.find('li').length <= 1) {
                dots.hide();
            }
            $(element).on('afterChange', function(event, slick, currentSlide){
                if((slick.$slides.length - slick.options.slidesToShow) <= currentSlide){
                    $(element).slick('slickPause');
                    setTimeout(function(){
                        $(element).slick('slickGoTo',0);
                        $(element).slick('slickPlay');
                    }, $(element).slick('slickGetOption', 'autoplaySpeed'));
                }
            });
        },
		
		bannerTitle: function() {
			$('[data-selector="banner-title"] .banner').each(function() {
				if($(this).find('.banner-title-img').length > 0) {
					return;
				}
				var elementImg = $(this).find('img');
				elementImg.wrap('<div class="banner-title-img"></div>');
				elementImg.parent().after('<div class="banner-title-text">'+ elementImg.attr('alt') +'</div>');
			});
		},

		scrollTop: function () {
			$("html, body").animate({scrollTop: 0}, 400);
		},

		scrollToggle: function (element) {
			if (element.scrollTop() > 200) {
				$("#scroll-top").stop().fadeIn();
			} else {
				$("#scroll-top").stop().fadeOut();
			}
        },

        showcaseSorting: {
            init: function() {
                if (!document.querySelector('.showcase-container')) {
                    return;
                }
                this.mediaQueryList = window.matchMedia('(max-width: 991px)');
                this.handleMediaChange(this.mediaQueryList);
                this.mediaQueryList.addListener(this.handleMediaChange.bind(this));
                window.addEventListener('resize', this.handleResize.bind(this));
            },
        
            handleMediaChange: function(event) {
                if (event.matches) {
                    this.mobileShowcaseSorting.init();
                } else {
                    this.applyShowcaseSorting();
                }
            },
        
            handleResize: function() {
                const isMobile = this.mediaQueryList.matches;
                if (isMobile) {
                    this.mobileShowcaseSorting.init();
                } else {
                    this.applyShowcaseSorting();
                }
            },

            applyShowcaseSorting: function(){
                const self = this;
                const showcaseContainer = document.querySelector('.showcase-container');
                const sortingButtons = document.querySelectorAll('.filter-order-button span');
                self.applyLocalStorage(showcaseContainer, sortingButtons);
                sortingButtons.forEach(button => {
                    button.addEventListener("click", function() {
                        self.setActiveClass(button, sortingButtons);
                        const sortingType = button.getAttribute('data-selector');
                        showcaseContainer.className = 'showcase-container';
                        showcaseContainer.classList.add(`${sortingType}`);
                        self.setLocalStorage(sortingType);
                    });
                });
            },

            setActiveClass: function(clickedButton, sortingButtons){
                sortingButtons.forEach(button => {
                    button.classList.remove('active');
                });
                clickedButton.classList.add('active');
            },

            setLocalStorage: function(sortingType){
                localStorage.setItem('showcaseSortingType', sortingType);
            },

            applyLocalStorage: function(showcaseContainer, sortingButtons){
                const savedSortingType = localStorage.getItem('showcaseSortingType');
                if (savedSortingType) {
                    showcaseContainer.className = 'showcase-container';
                    showcaseContainer.classList.add(savedSortingType);
                    sortingButtons.forEach(button => {
                        if (button.getAttribute('data-selector') === savedSortingType) {
                            button.classList.add('active');
                        } else {
                            button.classList.remove('active');
                        }
                    });
                }
            },

            mobileShowcaseSorting: {
                init: function(){
                    this.applyShowcaseSortingOnMobile();
                },

                applyShowcaseSortingOnMobile: function(){
                    const self = this;
                    const showcaseContainer = document.querySelector('.showcase-container');
                    const sortingButtons = document.querySelectorAll('.mobile-filter-order-button span');
                    self.applyLocalStorageOnMobile(showcaseContainer, sortingButtons);
                    sortingButtons.forEach(button => {
                        button.addEventListener("click", function() {
                            self.setActiveClassOnMobile(button, sortingButtons);
                            const sortingType = button.getAttribute('data-selector');
                            showcaseContainer.className = 'showcase-container';
                            showcaseContainer.classList.add(`${sortingType}`);
                            self.setLocalStorageOnMobile(sortingType);
                        });
                    });
                },
    
                setActiveClassOnMobile: function(clickedButton, sortingButtons){
                    sortingButtons.forEach(button => {
                        button.classList.remove('active');
                    });
                    clickedButton.classList.add('active');
                },
    
                setLocalStorageOnMobile: function(sortingType){
                    localStorage.setItem('mobileShowcaseSortingType', sortingType);
                },
    
                applyLocalStorageOnMobile: function(showcaseContainer, sortingButtons){
                    const savedSortingType = localStorage.getItem('mobileShowcaseSortingType');
                    if (savedSortingType) {
                        showcaseContainer.className = 'showcase-container';
                        showcaseContainer.classList.add(savedSortingType);
                        sortingButtons.forEach(button => {
                            if (button.getAttribute('data-selector') === savedSortingType) {
                                button.classList.add('active');
                            } else {
                                button.classList.remove('active');
                            }
                        });
                    }
                }
            }
        },
		
		login: {
			init: function () {
				this.eventListener();
				this.validateLoginForm();
			},

			validateLoginForm: function () {
				var form = '[data-selector="login-panel"]';
				$(form).validate({
					errorElement: "div",
					validClass: 'validate',
					errorClass: 'validate-error',
					rules: {
						email: {
							required: true,
							email: true,
							maxlength: 255
						},
						pass: {
							required: true,
							minlength: 2,
							maxlength: 255
						},
					},
					messages: {
						email: {
							required: "{{ theme.settings.login_form_please }} " + IdeaApp.helpers.getFormValidateMessage(form + ' input[name="email"]', 'placeholder') + " {{ theme.settings.login_form_enter }}.",
							email: "" + IdeaApp.helpers.getFormValidateMessage(form + ' input[name="email"]', 'placeholder') + " {{ theme.settings.login_form_format }}.",
							maxlength: "" + IdeaApp.helpers.getFormValidateMessage(form + ' input[name="email"]', 'placeholder') + " {{ theme.settings.login_form_maxlenght_255 }}."
						},
						pass: {
							required: "{{ theme.settings.login_form_please }} " + IdeaApp.helpers.getFormValidateMessage(form + ' input[name="pass"]', 'placeholder') + " {{ theme.settings.login_form_enter }}.",
							minlength: "" + IdeaApp.helpers.getFormValidateMessage(form + ' input[name="pass"]', 'placeholder') + " {{ theme.settings.login_form_minlenght_2 }}.",
							maxlength: "" + IdeaApp.helpers.getFormValidateMessage(form + ' input[name="pass"]', 'placeholder') + " {{ theme.settings.login_form_maxlenght_255 }}."
						}
					},
					errorPlacement: function (error, element) {
						element.parents('.user-menu-input').append(error);
					}
				});

				$.validator.addMethod('email', function (email) {
					return IdeaApp.helpers.checkEmail(email);
				});
			},

			eventListener: function () {
				$(document).on('click', '[data-selector="login-panel-button"]', function () {
					var memberLoginForm = $('[data-selector="login-panel"]');
					if (memberLoginForm.valid()) {
						$(this).addClass('btn-loading');
					}
				});
			}
		},

        shippingRegionFees: {
            fieldName: 'Gönderim Bölgesi',
            sideLabels: {
                avrupa: 'İstanbul Avrupa',
                anadolu: 'İstanbul Anadolu',
                kocaeli: 'Kocaeli'
            },

            init: function () {
                if (IdeaApp.helpers.getRouteGroup() !== 'product') {
                    return;
                }
            },

            getConfig: function () {
                return window.fvShippingRegions || {
                    active: false,
                    tiers: {}
                };
            },

            parseNeighborhoodsJson: function () {
                if (window.fvShippingNeighborhoodsList) {
                    return window.fvShippingNeighborhoodsList;
                }
                return window.FV_SHIPPING_NEIGHBORHOODS || [];
            },

            mergeNeighborhoods: function () {
                var items = this.parseNeighborhoodsJson();
                var map = {};
                var index;
                var item;
                var key;

                for (index = 0; index < items.length; index++) {
                    item = items[index];
                    if (!item || !item.label) {
                        continue;
                    }
                    key = this.normalizeLabel(item.label);
                    map[key] = item;
                }

                return map;
            },

            normalizeLabel: function (label) {
                return $.trim(label || '').toLocaleLowerCase('tr');
            },

            getSelectedRegion: function () {
                var $field = $('.product-customization-field[data-field-name="' + this.fieldName + '"] [data-selector="customization-form-field"]');
                var value = '';

                if ($field.length) {
                    value = $.trim($field.val() || '');
                }

                if (!value) {
                    value = $.trim($('.fv-shipping-region-value').attr('title') || $('.fv-shipping-region-value').text() || '');
                }

                return value;
            },

            findNeighborhood: function (label) {
                var map = this.mergeNeighborhoods();
                return map[this.normalizeLabel(label)] || null;
            },

            normalizeDistrict: function (district) {
                return $.trim(district || '').toLocaleLowerCase('tr');
            },

            getSelectedDeliveryTimeSlot: function () {
                var $field = $('.product-customization-field[data-field-name="Teslimat Saati"] [data-selector="customization-form-field"]');
                var value = $.trim($field.val() || '');

                if (value === '10:00 - 16:00') {
                    return '10:00 - 14:00';
                }

                return value;
            },

            isMorningDeliverySlot: function (timeValue) {
                timeValue = $.trim(timeValue || '');
                return timeValue === '10:00 - 14:00' || timeValue === '10.00 - 14.00';
            },

            shouldWaiveShippingFee: function (item) {
                var district;

                if (!item || !item.district) {
                    return false;
                }

                district = this.normalizeDistrict(item.district);

                if (district === 'kağıthane') {
                    return true;
                }

                if (district === 'şişli' || district === 'sarıyer' || district === 'beşiktaş') {
                    return this.isMorningDeliverySlot(this.getSelectedDeliveryTimeSlot());
                }

                return false;
            },

            getShippingProductId: function () {
                var config = this.getConfig();
                var item = this.findNeighborhood(this.getSelectedRegion());
                var tiers = config.tiers || {};
                var distance;
                var productId;

                if (!config.active || !item || item.active === false) {
                    return null;
                }

                if (this.shouldWaiveShippingFee(item)) {
                    return null;
                }

                if (item.productId) {
                    productId = parseInt(item.productId, 10);
                    if (productId) {
                        return productId;
                    }
                }

                distance = $.trim(item.distance || 'orta').toLowerCase();
                productId = parseInt(tiers[distance], 10);
                return productId || null;
            },

            getShippingVariantValue: function (productId) {
                var config = this.getConfig();
                var tiers = config.tiers || {};
                var item = this.findNeighborhood(this.getSelectedRegion());
                var distance;
                var variantByDistance = {
                    yakin: '15',
                    orta: '16',
                    uzak: '17'
                };
                var variantByProductId = {};

                variantByProductId[String(tiers.yakin || '803')] = '15';
                variantByProductId[String(tiers.orta || '804')] = '16';
                variantByProductId[String(tiers.uzak || '805')] = '17';

                if (item && item.distance) {
                    distance = $.trim(item.distance).toLowerCase();
                    if (variantByDistance[distance]) {
                        return variantByDistance[distance];
                    }
                }

                return variantByProductId[String(productId)] || null;
            }
        },

        cartLinkedItems: {
            storageKey: 'fvCartItemLinks',
            pendingMainCartItemId: '',
            isCascadeDeleting: false,
            cartObserver: null,

            init: function () {
                var self = this;

                this.cleanupLinks();
                this.syncLinksFromCart();
                this.applyCartPageUI();
                this.observeCartDom();
                this.bindGuards();
                this.bindAjaxRefresh();

                window.setTimeout(function () {
                    self.syncLinksFromCart();
                    self.applyCartPageUI();
                }, 300);
            },

            bindGuards: function () {
                var self = this;

                $(document).on('click.fvCartShipping', '[data-selector="increase-qty"], [data-selector="decrease-qty"], [data-selector="cart-increase-qty"], [data-selector="cart-decrease-qty"]', function (event) {
                    var $qty = $(this).closest('[data-selector="qty-wrapper"], [data-selector="cart-qty-wrapper"]').find('[data-selector="qty"], [data-selector="cart-qty"]');

                    if ($qty.length && self.isShippingProduct($qty.attr('data-product-id'))) {
                        event.preventDefault();
                        event.stopImmediatePropagation();
                        return false;
                    }
                });

                $(document).on('click.fvCartShipping', '[data-selector="delete-cart-item"], [data-selector="cart-item-delete"]', function (event) {
                    if (self.blockShippingDelete($(this), event)) {
                        return false;
                    }

                    if (self.handleMainDelete($(this), event)) {
                        return false;
                    }
                });
            },

            bindAjaxRefresh: function () {
                var self = this;

                $(document).ajaxComplete(function (event, xhr, settings) {
                    var url = (settings && settings.url) ? String(settings.url) : '';

                    if (url.indexOf('sepet') === -1 && url.indexOf('cart') === -1) {
                        return;
                    }

                    window.setTimeout(function () {
                        self.syncLinksFromCart();
                        self.applyCartPageUI();
                    }, 100);
                });
            },

            blockShippingDelete: function ($button, event) {
                var productId = $button.attr('data-product-id');
                var cartItemId = $button.attr('data-id');
                var item;

                if (productId && this.isShippingProduct(productId)) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    return true;
                }

                if (!productId && cartItemId && IdeaCart && IdeaCart.items) {
                    item = this.getCartItemById(cartItemId);
                    if (item && this.isShippingProduct(item.product.id)) {
                        event.preventDefault();
                        event.stopImmediatePropagation();
                        return true;
                    }
                }

                return false;
            },

            handleMainDelete: function ($button, event) {
                var self = this;
                var cartItemId = String($button.attr('data-id') || '');
                var children;

                if (!cartItemId || this.isCascadeDeleting) {
                    return false;
                }

                this.syncLinksFromCart();
                children = this.getChildren(cartItemId);

                if (!children.length) {
                    return false;
                }

                event.preventDefault();
                event.stopImmediatePropagation();

                this.deleteLinkedChildren(cartItemId, function () {
                    IdeaCart.deleteItem($button, cartItemId);
                });

                return true;
            },

            getCartItemById: function (cartItemId) {
                if (!IdeaCart || !IdeaCart.items) {
                    return null;
                }

                return IdeaCart.items.filter(function (item) {
                    return String(item.id) === String(cartItemId);
                })[0] || null;
            },

            getShippingProductIds: function () {
                var config = window.fvCartShippingConfig || {};
                var tiers = (window.fvShippingRegions || {}).tiers || {};
                var ids = config.tierIds || [tiers.yakin, tiers.orta, tiers.uzak, '803', '804', '805'];
                var map = {};
                var index;

                for (index = 0; index < ids.length; index++) {
                    ids[index] = String(ids[index] || '').trim();
                    if (ids[index]) {
                        map[ids[index]] = true;
                    }
                }

                return map;
            },

            isShippingProduct: function (productId) {
                return !!this.getShippingProductIds()[String(productId)];
            },

            normalizeShippingProductTitle: function (text) {
                return $.trim(String(text || '').replace(/\s+(Yakın|Orta|Uzak)\s*$/i, ''));
            },

            getLinks: function () {
                try {
                    return JSON.parse(sessionStorage.getItem(this.storageKey) || '{}') || {};
                } catch (error) {
                    return {};
                }
            },

            saveLinks: function (links) {
                sessionStorage.setItem(this.storageKey, JSON.stringify(links || {}));
            },

            setPendingMainCartItemId: function (cartItemId) {
                this.pendingMainCartItemId = String(cartItemId || '');
            },

            clearPendingMainCartItemId: function () {
                this.pendingMainCartItemId = '';
            },

            linkChainedItem: function (item) {
                var links;
                var parentId = this.pendingMainCartItemId;
                var childId;
                var productId;

                if (!parentId || !item) {
                    return;
                }

                childId = String(item.id || (item.cartItem && item.cartItem.id) || '');
                productId = String(item.product && item.product.id ? item.product.id : '');

                if (!childId || !this.isShippingProduct(productId)) {
                    return;
                }

                links = this.getLinks();
                if (!links[parentId]) {
                    links[parentId] = [];
                }
                if (links[parentId].indexOf(childId) === -1) {
                    links[parentId].push(childId);
                }
                this.saveLinks(links);
            },

            syncLinksFromCart: function (preferredMainCartItemId) {
                var self = this;
                var links = this.getLinks();
                var linkedChildIds = {};
                var parentId;
                var mains = [];
                var shippings = [];
                var shippingIndex;
                var unlinkedShippingId;

                if (!IdeaCart || !IdeaCart.items) {
                    return;
                }

                for (parentId in links) {
                    if (!Object.prototype.hasOwnProperty.call(links, parentId)) {
                        continue;
                    }
                    (links[parentId] || []).forEach(function (childId) {
                        linkedChildIds[childId] = true;
                    });
                }

                IdeaCart.items.forEach(function (item) {
                    if (self.isShippingProduct(item.product.id)) {
                        shippings.push(String(item.id));
                        return;
                    }
                    mains.push(String(item.id));
                });

                if (preferredMainCartItemId && !links[String(preferredMainCartItemId)]) {
                    unlinkedShippingId = shippings.filter(function (shippingId) {
                        return !linkedChildIds[shippingId];
                    })[0];
                    if (unlinkedShippingId) {
                        links[String(preferredMainCartItemId)] = [unlinkedShippingId];
                        linkedChildIds[unlinkedShippingId] = true;
                    }
                }

                shippingIndex = 0;
                mains.forEach(function (mainId) {
                    if (links[mainId] && links[mainId].length) {
                        return;
                    }
                    while (shippingIndex < shippings.length && linkedChildIds[shippings[shippingIndex]]) {
                        shippingIndex += 1;
                    }
                    if (shippingIndex < shippings.length) {
                        links[mainId] = [shippings[shippingIndex]];
                        linkedChildIds[shippings[shippingIndex]] = true;
                        shippingIndex += 1;
                    }
                });

                this.saveLinks(links);
            },

            getChildren: function (parentCartItemId) {
                var links = this.getLinks();
                return (links[String(parentCartItemId)] || []).slice();
            },

            removeParent: function (parentCartItemId) {
                var links = this.getLinks();
                delete links[String(parentCartItemId)];
                this.saveLinks(links);
            },

            cleanupLinks: function () {
                var self = this;
                var links = this.getLinks();
                var parentId;
                var children;
                var validChildren;
                var changed = false;

                if (!IdeaCart || !IdeaCart.items) {
                    return;
                }

                for (parentId in links) {
                    if (!Object.prototype.hasOwnProperty.call(links, parentId)) {
                        continue;
                    }
                    children = links[parentId] || [];
                    validChildren = children.filter(function (childId) {
                        return IdeaCart.items.some(function (item) {
                            return String(item.id) === String(childId);
                        });
                    });
                    if (!IdeaCart.items.some(function (item) {
                        return String(item.id) === String(parentId);
                    })) {
                        delete links[parentId];
                        changed = true;
                    } else if (validChildren.length !== children.length) {
                        if (validChildren.length) {
                            links[parentId] = validChildren;
                        } else {
                            delete links[parentId];
                        }
                        changed = true;
                    }
                }

                if (changed) {
                    this.saveLinks(links);
                }
            },

            isCartPage: function () {
                return $('body').hasClass('current-page-cart') ||
                    window.location.pathname.indexOf('/sepet') !== -1;
            },

            removeCartRowFromDom: function (cartItemId) {
                var $row = this.findCartRowByItemId(cartItemId);

                if ($row.length) {
                    $row.remove();
                }
            },

            refreshCartPageAfterDelete: function () {
                if (!IdeaCart) {
                    return;
                }

                $('[data-selector="cart-item-count"]').html(IdeaCart.itemCount);
                $('[data-selector="cart-total-price"]').html(IdeaApp.helpers.formatMoney(IdeaCart.totalPrice) + ' ' + mainCurrency);

                if (this.isCartPage() && $('#cart-items').length && (!IdeaCart.items || !IdeaCart.items.length)) {
                    window.location.reload();
                }
            },

            findCartRowByItemId: function (cartItemId, productId) {
                var $row;
                var selectors = [
                    '#cart-items [data-selector="qty"][data-id="' + cartItemId + '"]',
                    '#cart-items [data-selector="cart-qty"][data-id="' + cartItemId + '"]',
                    '#cart-items [data-selector="delete-cart-item"][data-id="' + cartItemId + '"]',
                    '#cart-items [data-selector="cart-item-delete"][data-id="' + cartItemId + '"]'
                ];
                var index;

                for (index = 0; index < selectors.length; index++) {
                    $row = $(selectors[index]).closest('.cart-item');
                    if ($row.length) {
                        return $row;
                    }
                }

                if (productId) {
                    return $('#cart-items .cart-item').filter(function () {
                        var $item = $(this);
                        return $item.find('[data-product-id="' + productId + '"]').length ||
                            $item.find('[data-selector="qty"][data-product-id="' + productId + '"]').length ||
                            $item.find('[data-selector="cart-qty"][data-product-id="' + productId + '"]').length;
                    }).first();
                }

                return $();
            },

            observeCartDom: function () {
                var self = this;
                var target = document.getElementById('cart-items');
                var timer;

                if (!target || this.cartObserver) {
                    return;
                }

                this.cartObserver = new MutationObserver(function () {
                    clearTimeout(timer);
                    timer = window.setTimeout(function () {
                        self.applyCartPageUI();
                    }, 50);
                });

                this.cartObserver.observe(target, {
                    childList: true,
                    subtree: true
                });
            },

            applyCartPageUI: function () {
                var self = this;

                if (!$('#cart-items').length || !IdeaCart || !IdeaCart.items) {
                    return;
                }

                $('#cart-items .cart-item')
                    .removeClass('fv-cart-shipping-item')
                    .removeAttr('data-fv-shipping-item');

                IdeaCart.items.forEach(function (item) {
                    var $row;
                    var $titleLink;
                    var cleanedTitle;

                    if (!self.isShippingProduct(item.product.id)) {
                        return;
                    }

                    $row = self.findCartRowByItemId(item.id, item.product.id);
                    if ($row.length) {
                        $row
                            .addClass('fv-cart-shipping-item')
                            .attr('data-fv-shipping-item', '1')
                            .attr('data-fv-product-id', item.product.id);

                        $titleLink = $row.find('.cart-item-name a:not(.collapse-title)').first();
                        if ($titleLink.length) {
                            cleanedTitle = self.normalizeShippingProductTitle($titleLink.text());
                            if (cleanedTitle && cleanedTitle !== $.trim($titleLink.text())) {
                                $titleLink.text(cleanedTitle);
                            }
                        }

                        $row.find('.cart-item-image img').each(function () {
                            var $image = $(this);
                            var cleanedAlt = self.normalizeShippingProductTitle($image.attr('alt'));

                            if (cleanedAlt && cleanedAlt !== $.trim($image.attr('alt') || '')) {
                                $image.attr('alt', cleanedAlt);
                            }
                        });
                    }
                });

                if (self.isCartPage()) {
                    $('.cart-buttons .btn-secondary').hide();
                }
            },

            deleteCartItemsById: function (cartItemIds, callback) {
                var ids = (cartItemIds || []).slice();
                var self = this;
                var savedPreRemove = IdeaCart.listeners.preRemove;
                var savedPostRemove = IdeaCart.listeners.postRemove;

                if (!ids.length) {
                    if (callback) {
                        callback();
                    }
                    return;
                }

                self.isCascadeDeleting = true;

                var restoreListeners = function () {
                    IdeaCart.listeners.preRemove = savedPreRemove;
                    IdeaCart.listeners.postRemove = savedPostRemove;
                };

                var removeNext = function () {
                    var cartItemId;
                    var $button;

                    if (!ids.length) {
                        restoreListeners();
                        self.isCascadeDeleting = false;
                        self.refreshCartPageAfterDelete();
                        if (callback) {
                            callback();
                        }
                        return;
                    }

                    cartItemId = ids.shift();
                    $button = $('[data-selector="delete-cart-item"][data-id="' + cartItemId + '"], [data-selector="cart-item-delete"][data-id="' + cartItemId + '"]').first();

                    if (!$button.length) {
                        self.removeCartRowFromDom(cartItemId);
                        removeNext();
                        return;
                    }

                    IdeaCart.listeners.preRemove = function (element) {
                        element.removeClass('btn-loading');
                    };

                    IdeaCart.listeners.postRemove = function (element, response) {
                        element.removeClass('btn-loading');

                        if (response && response.success) {
                            self.removeCartRowFromDom(cartItemId);
                        }

                        removeNext();
                    };

                    IdeaCart.deleteItem($button, cartItemId);
                };

                removeNext();
            },

            deleteLinkedChildren: function (parentCartItemId, callback) {
                var children = this.getChildren(parentCartItemId);
                var self = this;

                if (!children.length) {
                    this.removeParent(parentCartItemId);
                    if (callback) {
                        callback();
                    }
                    return;
                }

                this.deleteCartItemsById(children, function () {
                    self.removeParent(parentCartItemId);
                    if (callback) {
                        callback();
                    }
                });
            }
        },

        checkoutAutoFill: {
            storageKey: 'fvCheckoutCustomization',
            pendingStep2FillKey: 'fvCheckoutPendingStep2Fill',
            fixedEmail: 'info@flowervadi.com',
            countryId: '1',
            cityId: '1',
            checkoutClickBound: false,
            isProcessing: false,
            step2BaseFieldsFilled: false,
            step2FillTimer: null,
            step2ShippingSelectsApplied: false,
            step2BillingApplied: false,

            init: function () {
                var self = this;

                this.isProcessing = false;
                this.step2BaseFieldsFilled = false;

                if (this.isCartPage()) {
                    this.bindCartCheckout();
                    window.setTimeout(function () {
                        self.collectCustomizationData(true);
                    }, 300);
                }
            },

            isStep2Page: function () {
                if (window.location.pathname.indexOf('/order/step2') !== -1) {
                    return true;
                }

                if (typeof route !== 'undefined' && route.group === 'order' && route.name === 'step2') {
                    return true;
                }

                return $('#step2Form').length > 0;
            },

            bootstrapStep2Fill: function () {
                if (!this.isStep2Page()) {
                    return;
                }

                if (IdeaTheme.checkoutStep2Ui && typeof IdeaTheme.checkoutStep2Ui.init === 'function') {
                    IdeaTheme.checkoutStep2Ui.init();
                }

                this.hideOverlay();
                this.isProcessing = false;
                this.step2BaseFieldsFilled = false;
                this.step2ShippingSelectsApplied = false;
                this.step2BillingApplied = false;
                this.scheduleStep2FillAttempts();
            },

            isCartPage: function () {
                return $('body').hasClass('current-page-cart') ||
                    window.location.pathname.indexOf('/sepet') !== -1;
            },

            bindCartCheckout: function () {
                var self = this;

                if (this.checkoutClickBound) {
                    return;
                }
                this.checkoutClickBound = true;

                var handleCheckout = function (event) {
                    var link = event.target && event.target.closest
                        ? event.target.closest('#checkout-complete-shopping')
                        : null;

                    if (!link || !self.isCartPage()) {
                        return;
                    }

                    self.saveFromCart();
                    var data = self.collectCustomizationData(true);

                    if (!self.hasRequiredData(data)) {
                        var fallbackHref = $(link).attr('data-fv-checkout-href') || self.getStep2Url();
                        if (fallbackHref && fallbackHref.indexOf('javascript:') !== 0) {
                            window.location.href = fallbackHref;
                        }
                        return;
                    }

                    event.preventDefault();
                    event.stopPropagation();
                    event.stopImmediatePropagation();
                    self.goToStep2FromCart(data);
                };

                document.addEventListener('click', handleCheckout, true);

                var prepareCheckoutLink = function () {
                    $('#checkout-complete-shopping').each(function () {
                        var $link = $(this);
                        if (!$link.attr('data-fv-checkout-href')) {
                            $link.attr('data-fv-checkout-href', $link.attr('href') || '');
                        }
                        $link.attr('href', 'javascript:void(0);');
                    });
                };

                prepareCheckoutLink();
                window.setTimeout(prepareCheckoutLink, 500);
            },

            getStep2Url: function () {
                if (typeof IdeaApp !== 'undefined' && IdeaApp.routing) {
                    return IdeaApp.routing.generate('/order/step2');
                }
                return '/order/step2';
            },

            getStep3Url: function () {
                if (typeof IdeaApp !== 'undefined' && IdeaApp.routing) {
                    return IdeaApp.routing.generate('/order/step3');
                }
                return '/order/step3';
            },

            buildFormDataFromHtml: function ($form) {
                var formData = new FormData();

                $form.find('input, select, textarea').each(function () {
                    var $field = $(this);
                    var name = $field.attr('name');
                    var type;

                    if (!name) {
                        return;
                    }

                    type = ($field.attr('type') || '').toLowerCase();

                    if (type === 'checkbox' || type === 'radio') {
                        if ($field.is(':checked') || $field.prop('checked')) {
                            formData.append(name, $field.val() || 'on');
                        }
                        return;
                    }

                    formData.append(name, $field.val() || '');
                });

                return formData;
            },

            getStep2FieldValues: function (data) {
                var recipientName = this.splitName(this.getFieldValue(data, 'Alıcı Adı Soyadı'));
                var senderName = this.splitName(this.getFieldValue(data, 'Gönderici Adı Soyadı'));

                return {
                    firstname: recipientName.firstname,
                    surname: recipientName.surname,
                    country: this.countryId,
                    location: this.cityId,
                    subLocation: this.parseDistrict(this.getFieldValue(data, 'Gönderim Bölgesi')),
                    address: this.getFieldValue(data, 'Alıcı Adresi'),
                    phoneNumber: '',
                    mobilePhoneNumber: this.formatPhoneForCheckout(
                        this.getFieldValue(data, 'Alıcı Telefon Numarası')
                    ),
                    invoiceType: 'individual',
                    differentBillingAddress: true,
                    billingFirstname: senderName.firstname,
                    billingSurname: senderName.surname,
                    billingCountry: this.countryId,
                    billingLocation: '',
                    billingSubLocation: '',
                    billingPhoneNumber: '',
                    billingMobilePhoneNumber: this.formatPhoneForCheckout(
                        this.getFieldValue(data, 'Gönderici Telefon Numarası')
                    ),
                    billingAddress: ''
                };
            },

            applyCustomizationToFormData: function (formData, data) {
                var values = this.getStep2FieldValues(data);
                var key;

                for (key in values) {
                    if (!Object.prototype.hasOwnProperty.call(values, key)) {
                        continue;
                    }

                    if (key === 'differentBillingAddress') {
                        if (values[key]) {
                            formData.delete(key);
                            formData.append(key, 'on');
                        }
                        continue;
                    }

                    formData.delete(key);
                    formData.append(key, values[key]);
                }
            },

            step2ValuesStorageKey: 'fvCheckoutStep2Values',

            buildStep2InlineScript: function () {
                var uiScript = IdeaTheme.checkoutStep2Ui && typeof IdeaTheme.checkoutStep2Ui.buildInlineScript === 'function'
                    ? IdeaTheme.checkoutStep2Ui.buildInlineScript()
                    : '';

                return '(function($,w){' +
                    'if(!$)return;' +
                    uiScript +
                    'var S={countryDone:0,locChangeFired:0,billing:0};' +
                    'function fp($f){if($f&&$f.length&&$.trim($f.val()||"")){$f.closest(".custom-placeholder,.selectbox,.select-placeholder").addClass("focused");}}' +
                    'function ni($f,v){if(!$f||!$f.length)return;var next=$.trim(v==null?"":v),e=$f[0],d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");if($f.is("textarea")){$f.val(next).trigger("input");fp($f);return;}if(d&&d.set)d.set.call(e,next);else $f.val(next);e.dispatchEvent(new Event("input",{bubbles:true}));$f.trigger("input");fp($f);}' +
                    'function sv($f,v,fire){if(!$f||!$f.length)return;var next=String(v==null?"":v),e=$f[0],d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value");if(d&&d.set)d.set.call(e,next);else $f.val(next);fp($f);if(fire&&e)e.dispatchEvent(new Event("change",{bubbles:true}));}' +
                    'function fillSub(v){var $sub=$("#shippingSubLocation,[name=subLocation],#subLocation").first(),next=$.trim(v.subLocation||"");if(!next||!$sub.length)return;var e=$sub[0],d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");if(d&&d.set)d.set.call(e,next);else $sub.val(next);e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));$sub.trigger("input");fp($sub);}' +
                    'function bill(v){if(S.billing)return;S.billing=1;var $c=$("#differentBillingAddress,[name=differentBillingAddress]"),$w=$("#billing-address-wrapper");$w.show().css("display","block");$c.closest(".checkbox-custom").addClass("active");if(!$c.is(":checked")&&$c[0])$c[0].click();ni($("#billingFirstname,[name=billingFirstname]").first(),v.billingFirstname);ni($("#billingSurname,[name=billingSurname]").first(),v.billingSurname);sv($("#billingCountry,[name=billingCountry]").first(),v.billingCountry,false);sv($("#billingLocation,[name=billingLocation]").first(),"",false);ni($("#billingSubLocation,[name=billingSubLocation]").first(),"");ni($("#billingPhoneNumber,[name=billingPhoneNumber]").first(),"");ni($("#billingMobilePhoneNumber,[name=billingMobilePhoneNumber]").first(),v.billingMobilePhoneNumber);ni($("#billingAddress,[name=billingAddress]").first(),"");if(typeof fvStep2Ui==="function")fvStep2Ui();}' +
                    'function complete(v){var $loc=$("#shippingLocation,[name=location]").first(),$sub=$("#shippingSubLocation,[name=subLocation]").first();return !!($.trim($("#firstname").val())&&$.trim($("#surname").val())&&$.trim($("#address").val())&&$.trim($("#mobilePhoneNumber").val())&&String($loc.val()||"")===String(v.location)&&$.trim($sub.val()));}' +
                    'function fill(){if(typeof fvStep2Ui==="function")fvStep2Ui();var raw=sessionStorage.getItem("fvCheckoutStep2Values");if(!raw||!$("#step2Form").length)return;var v=JSON.parse(raw),$c=$("#shippingCountry,[name=country]").first(),$loc=$("#shippingLocation,[name=location]").first();ni($("#firstname,[name=firstname]").first(),v.firstname);ni($("#surname,[name=surname]").first(),v.surname);ni($("#address,[name=address]").first(),v.address);ni($("#phoneNumber,[name=phoneNumber]").first(),"");ni($("#mobilePhoneNumber,[name=mobilePhoneNumber]").first(),v.mobilePhoneNumber);if(!S.countryDone){if(String($c.val())===String(v.country)){S.countryDone=1;fp($c);}else{sv($c,v.country,true);if(String($c.val())===String(v.country))S.countryDone=1;}}if(String($loc.val())!==String(v.location)&&$loc.find("option[value=\'"+v.location+"\']").length){if(!S.locChangeFired){S.locChangeFired=1;sv($loc,v.location,true);}else{sv($loc,v.location,false);}}else if(String($loc.val())===String(v.location)){fp($loc);}if(String($loc.val())===String(v.location)){fillSub(v);}if($("input[name=invoiceType][value=individual]").length&&!$("input[name=invoiceType][value=individual]").is(":checked")){$("input[name=invoiceType][value=individual]").prop("checked",true).trigger("change");}bill(v);if(typeof fvStep2Ui==="function")fvStep2Ui();}' +
                    'function boot(){var n=0,t=setInterval(function(){var v=JSON.parse(sessionStorage.getItem("fvCheckoutStep2Values")||"{}");fill();if(complete(v)||++n>30){clearInterval(t);if(complete(v))sessionStorage.removeItem("fvCheckoutPendingStep2Fill");}},400);setTimeout(fill,500);setTimeout(fill,1500);setTimeout(fill,2500);}' +
                    'function start(){if(!$("#step2Form").length||!$("#shippingLocation option").length){setTimeout(start,200);return;}boot();}' +
                    'if(document.readyState==="complete"){start();}else{w.addEventListener("load",start);}' +
                    '})(window.jQuery,window);';
            },

            renderStep2Page: function (html, step2Url) {
                var scriptTag = '<script type="text/javascript">' + this.buildStep2InlineScript() + '<\/script>';
                var injected = html;

                if (injected.indexOf('</body>') !== -1) {
                    injected = injected.replace('</body>', scriptTag + '</body>');
                } else {
                    injected += scriptTag;
                }

                document.open();
                document.write(injected);
                document.close();

                if (window.history && window.history.replaceState) {
                    window.history.replaceState(null, document.title, step2Url);
                }
            },

            goToStep2FromCart: function (data) {
                var self = this;
                var step2Url = this.getStep2Url();

                data = data || this.collectCustomizationData(true);

                if (!this.hasRequiredData(data)) {
                    window.location.href = step2Url;
                    return;
                }

                sessionStorage.setItem(this.storageKey, JSON.stringify(this.normalizeData(data)));
                sessionStorage.setItem(this.step2ValuesStorageKey, JSON.stringify(this.getStep2FieldValues(data)));
                sessionStorage.setItem(this.pendingStep2FillKey, '1');
                this.step2ShippingSelectsApplied = false;
                this.step2BillingApplied = false;

                this.showOverlay('Adres bilgileri hazırlanıyor...', false);

                window.fetch(step2Url, {
                    method: 'GET',
                    credentials: 'include'
                }).then(function (response) {
                    if (!response.ok) {
                        throw new Error('step2-fetch-failed');
                    }
                    return response.text();
                }).then(function (html) {
                    if (!/#step2Form|id=["']step2Form["']/.test(html)) {
                        throw new Error('step2-form-missing');
                    }

                    self.hideOverlay();
                    self.renderStep2Page(html, step2Url);
                }).catch(function () {
                    self.hideOverlay();
                    window.location.href = step2Url;
                });
            },

            setInputValue: function ($field, value) {
                var element;
                var nativeSetter;

                if (!$field || !$field.length) {
                    return;
                }

                if ($field.is('textarea')) {
                    $field.val(value || '').trigger('input').trigger('keyup').trigger('change');
                    this.focusFieldWrapper($field);
                    return;
                }

                element = $field[0];
                value = value || '';

                nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');

                if (nativeSetter && nativeSetter.set) {
                    nativeSetter.set.call(element, value);
                } else {
                    $field.val(value);
                }

                $field.trigger('input').trigger('keyup');
                this.focusFieldWrapper($field);
            },

            setInputValueIfChanged: function ($field, value) {
                if (!$field || !$field.length) {
                    return;
                }

                if ($.trim($field.val() || '') === $.trim(value || '')) {
                    this.focusFieldWrapper($field);
                    return;
                }

                this.setInputValue($field, value);
            },

            focusFieldWrapper: function ($field) {
                if (!$field || !$field.length) {
                    return;
                }

                if ($.trim($field.val() || '')) {
                    $field.closest('.custom-placeholder, .selectbox, .select-placeholder').addClass('focused');
                }
            },

            openDifferentBillingAddress: function ($form) {
                var $checkbox = $form.find('#differentBillingAddress, [name="differentBillingAddress"]');
                var $wrapper = $form.find('#billing-address-wrapper');

                if (!$checkbox.length) {
                    return;
                }

                $wrapper.show().css('display', 'block');
                $checkbox.closest('.checkbox-custom').addClass('active');

                if (!$checkbox.is(':checked') && $checkbox[0]) {
                    $checkbox[0].click();
                } else if (!$checkbox.is(':checked')) {
                    $checkbox.prop('checked', true).trigger('click').trigger('change');
                }
            },

            setSelectValueSilent: function ($field, value) {
                var element;
                var nativeSetter;

                if (!$field || !$field.length) {
                    return false;
                }

                element = $field[0];
                value = String(value || '');

                nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value');

                if (nativeSetter && nativeSetter.set) {
                    nativeSetter.set.call(element, value);
                } else {
                    $field.val(value);
                }

                this.focusFieldWrapper($field);

                return String($field.val() || '') === value;
            },

            setSelectValueIfNeeded: function ($field, value, triggerChange) {
                if (!$field || !$field.length) {
                    return false;
                }

                value = String(value || '');

                if (String($field.val() || '') === value) {
                    this.focusFieldWrapper($field);
                    return true;
                }

                return this.setSelectValue($field, value, triggerChange);
            },

            applyStep2ShippingSelects: function ($form, values) {
                var $country;
                var $location;
                var locationReady;

                if (this.step2ShippingSelectsApplied) {
                    return;
                }

                $country = $form.find('#shippingCountry, [name="country"]').first();
                $location = $form.find('#shippingLocation, [name="location"]').first();

                if (String($country.val() || '') !== String(values.country)) {
                    this.setSelectValueIfNeeded($country, values.country, true);
                } else {
                    this.focusFieldWrapper($country);
                }

                if (!$location.length || !$location.find('option[value="' + values.location + '"]').length) {
                    return;
                }

                locationReady = String($location.val() || '') === String(values.location);

                if (!locationReady) {
                    this.setSelectValueIfNeeded($location, values.location, true);
                    locationReady = String($location.val() || '') === String(values.location);
                } else {
                    this.focusFieldWrapper($location);
                }

                if (locationReady) {
                    this.step2ShippingSelectsApplied = true;
                }
            },

            applyStep2SubLocation: function ($form, values) {
                var $location = $form.find('#shippingLocation, [name="location"]').first();
                var $subLocation = $form.find('#shippingSubLocation, [name="subLocation"]').first();

                if (!$subLocation.length || !values.subLocation) {
                    return;
                }

                if (String($location.val() || '') !== String(values.location)) {
                    return;
                }

                if ($subLocation.is('select')) {
                    this.setSelectValueByText($subLocation, values.subLocation);
                    return;
                }

                if ($.trim($subLocation.val() || '') !== $.trim(values.subLocation)) {
                    this.setInputValue($subLocation, values.subLocation);
                } else {
                    this.focusFieldWrapper($subLocation);
                }
            },

            applyStep2BillingFields: function ($form, values) {
                var $billingCountry;
                var $billingLocation;

                if (this.step2BillingApplied || !values.differentBillingAddress) {
                    return;
                }

                this.openDifferentBillingAddress($form);
                this.setInputValueIfChanged($form.find('#billingFirstname, [name="billingFirstname"]').first(), values.billingFirstname);
                this.setInputValueIfChanged($form.find('#billingSurname, [name="billingSurname"]').first(), values.billingSurname);
                $billingCountry = $form.find('#billingCountry, [name="billingCountry"]').first();
                $billingLocation = $form.find('#billingLocation, [name="billingLocation"]').first();
                this.setSelectValueSilent($billingCountry, values.billingCountry);
                this.setSelectValueSilent($billingLocation, values.billingLocation || '');
                this.setInputValueIfChanged($form.find('#billingSubLocation, [name="billingSubLocation"]').first(), values.billingSubLocation || '');
                this.setInputValueIfChanged($form.find('#billingPhoneNumber, [name="billingPhoneNumber"]').first(), '');
                this.setInputValueIfChanged($form.find('#billingMobilePhoneNumber, [name="billingMobilePhoneNumber"]').first(), values.billingMobilePhoneNumber);
                this.setInputValueIfChanged($form.find('#billingAddress, [name="billingAddress"]').first(), values.billingAddress || '');
                this.step2BillingApplied = true;
            },

            applyStep2FieldValues: function ($form, values) {
                this.setInputValueIfChanged($form.find('#firstname, [name="firstname"]').first(), values.firstname);
                this.setInputValueIfChanged($form.find('#surname, [name="surname"]').first(), values.surname);
                this.setInputValueIfChanged($form.find('#address, [name="address"]').first(), values.address);
                this.setInputValueIfChanged($form.find('#phoneNumber, [name="phoneNumber"]').first(), '');
                this.setInputValueIfChanged($form.find('#mobilePhoneNumber, [name="mobilePhoneNumber"]').first(), values.mobilePhoneNumber);
                this.applyStep2ShippingSelects($form, values);
                this.applyStep2SubLocation($form, values);

                if ($form.find('input[name="invoiceType"][value="individual"]').length &&
                    !$form.find('input[name="invoiceType"][value="individual"]').is(':checked')) {
                    $form.find('input[name="invoiceType"][value="individual"]')
                        .prop('checked', true)
                        .trigger('change');
                }

                this.applyStep2BillingFields($form, values);
            },

            isStep2FormFilled: function ($form) {
                var $location = $form.find('#shippingLocation, [name="location"]').first();
                var $subLocation = $form.find('#shippingSubLocation, [name="subLocation"]').first();

                return !!(
                    $.trim($form.find('#firstname, [name="firstname"]').first().val() || '') &&
                    $.trim($form.find('#surname, [name="surname"]').first().val() || '') &&
                    $.trim($form.find('#address, [name="address"]').first().val() || '') &&
                    $.trim($form.find('#mobilePhoneNumber, [name="mobilePhoneNumber"]').first().val() || '') &&
                    $.trim($location.val() || '') &&
                    $.trim($subLocation.val() || '')
                );
            },

            triggerSelectChange: function ($field) {
                if (!$field || !$field.length) {
                    return;
                }

                $field.trigger('change');

                if ($field[0]) {
                    $field[0].dispatchEvent(new Event('change', { bubbles: true }));
                }

                if ($field.hasClass('select2-hidden-accessible')) {
                    $field.trigger('change.select2');
                }
            },

            setSelectValue: function ($field, value, triggerChange) {
                var element;
                var nativeSetter;

                if (!$field || !$field.length) {
                    return false;
                }

                element = $field[0];
                value = String(value || '');

                nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value');

                if (nativeSetter && nativeSetter.set) {
                    nativeSetter.set.call(element, value);
                } else {
                    $field.val(value);
                }

                if (triggerChange) {
                    this.triggerSelectChange($field);
                }

                this.focusFieldWrapper($field);

                return String($field.val() || '') === value;
            },

            setSelectValueByText: function ($field, text) {
                var normalizedText;
                var matched = false;

                if (!$field || !$field.length || !text) {
                    return false;
                }

                normalizedText = $.trim(text).toLocaleLowerCase('tr');

                $field.find('option').each(function () {
                    var $option = $(this);
                    var optionText = $.trim($option.text()).toLocaleLowerCase('tr');
                    var optionValue = $.trim(String($option.val() || '')).toLocaleLowerCase('tr');

                    if (
                        optionText === normalizedText ||
                        optionValue === normalizedText ||
                        (normalizedText.length >= 3 && (
                            optionText.indexOf(normalizedText) !== -1 ||
                            normalizedText.indexOf(optionText) !== -1
                        ))
                    ) {
                        $field.val($option.val());
                        matched = true;
                        return false;
                    }
                });

                if (matched) {
                    this.triggerSelectChange($field);
                }

                return matched;
            },

            fillStep2Form: function () {
                var data = this.collectCustomizationData(true);
                var $form = $('#step2Form');
                var values;
                var filled = false;

                if (!$form.length || !this.hasRequiredData(data)) {
                    return false;
                }

                values = this.getStep2FieldValues(data);
                this.applyStep2FieldValues($form, values);
                this.step2BaseFieldsFilled = true;
                filled = this.isStep2FormFilled($form);

                if (filled) {
                    sessionStorage.removeItem(this.pendingStep2FillKey);
                }

                return filled;
            },

            scheduleStep2FillAttempts: function () {
                var self = this;
                var attempts = 0;
                var maxAttempts = 40;

                if (this.step2FillTimer) {
                    window.clearInterval(this.step2FillTimer);
                }

                this.hideOverlay();

                this.step2FillTimer = window.setInterval(function () {
                    attempts += 1;

                    if ($('#step2Form').length && self.fillStep2Form()) {
                        window.clearInterval(self.step2FillTimer);
                        self.step2FillTimer = null;
                        return;
                    }

                    if (attempts >= maxAttempts) {
                        window.clearInterval(self.step2FillTimer);
                        self.step2FillTimer = null;
                    }
                }, 500);
            },

            fallbackToStep2: function () {
                this.isProcessing = false;
                this.hideOverlay();
                window.location.href = this.getStep2Url();
            },

            redirectAfterStep2Post: function (xhr) {
                this.isProcessing = false;
                var redirectUrl = xhr.getResponseHeader('Location');
                var responseUrl = xhr.responseURL || '';

                if (redirectUrl) {
                    window.location.href = redirectUrl;
                    return;
                }

                if (responseUrl.indexOf('/order/step3') !== -1) {
                    window.location.href = responseUrl;
                    return;
                }

                window.location.href = this.getStep3Url();
            },

            submitStep2WithFetch: function (postUrl, formData) {
                return window.fetch(postUrl, {
                    method: 'POST',
                    body: formData,
                    credentials: 'include',
                    redirect: 'manual'
                }).then(function (response) {
                    return response.text().then(function (body) {
                        return {
                            response: response,
                            body: body
                        };
                    });
                });
            },

            completeStep2FetchResponse: function (result) {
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
            },

            skipStep2FromCart: function (data) {
                var self = this;
                var step2Url = this.getStep2Url();

                if (this.isProcessing) {
                    return;
                }
                this.isProcessing = true;

                this.showOverlay(null, true);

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
            },

            normalizeKey: function (key) {
                return $.trim(key || '').replace(/^-\s*/, '').replace(/\s*:\s*$/, '');
            },

            normalizeData: function (data) {
                var normalized = {};
                var currentKey;

                if (!data) {
                    return normalized;
                }

                for (currentKey in data) {
                    if (!Object.prototype.hasOwnProperty.call(data, currentKey)) {
                        continue;
                    }
                    normalized[this.normalizeKey(currentKey)] = data[currentKey];
                }

                return normalized;
            },

            readStorage: function () {
                try {
                    var raw = sessionStorage.getItem(this.storageKey);
                    return raw ? this.normalizeData(JSON.parse(raw)) : null;
                } catch (error) {
                    return null;
                }
            },

            mergeData: function (baseData, incomingData) {
                var merged = {};
                var key;

                baseData = this.normalizeData(baseData || {});
                incomingData = this.normalizeData(incomingData || {});

                for (key in baseData) {
                    if (Object.prototype.hasOwnProperty.call(baseData, key)) {
                        merged[key] = baseData[key];
                    }
                }

                for (key in incomingData) {
                    if (!Object.prototype.hasOwnProperty.call(incomingData, key)) {
                        continue;
                    }
                    if (incomingData[key]) {
                        merged[key] = incomingData[key];
                    }
                }

                return merged;
            },

            persistData: function (data) {
                data = this.normalizeData(data);
                if (!data || $.isEmptyObject(data)) {
                    return false;
                }
                data = this.mergeData(this.readStorage(), data);
                sessionStorage.setItem(this.storageKey, JSON.stringify(data));
                return true;
            },

            pushCustomizationField: function (data, name, value) {
                var normalizedName = this.normalizeKey(name);
                var normalizedValue = $.trim(value || '');

                if (normalizedName && normalizedValue) {
                    data[normalizedName] = normalizedValue;
                }
            },

            extractFieldFromObject: function (field) {
                if (!field || typeof field !== 'object') {
                    return null;
                }

                var name = field.name || field.fieldName || field.label || field.title || field.key || '';
                var value = field.value || field.fieldValue || field.text || field.val || field.content || '';

                if (!name || value === undefined || value === null || value === '') {
                    return null;
                }

                return {
                    name: name,
                    value: value
                };
            },

            isShippingCartItem: function (item) {
                if (!item || !item.product || !item.product.id) {
                    return false;
                }

                return IdeaTheme.cartLinkedItems.isShippingProduct(item.product.id);
            },

            extractFromIdeaCart: function () {
                if (typeof IdeaCart === 'undefined' || !IdeaCart.items || !IdeaCart.items.length) {
                    return null;
                }

                var self = this;
                var data = {};
                var item;
                var fields;
                var i;
                var j;
                var field;
                var extracted;
                var key;

                for (i = 0; i < IdeaCart.items.length; i++) {
                    item = IdeaCart.items[i];

                    if (self.isShippingCartItem(item)) {
                        continue;
                    }

                    fields = item.customizations ||
                        item.customization ||
                        item.productCustomizations ||
                        item.customizationFields ||
                        (item.product && item.product.customizations) ||
                        [];

                    if (fields && !$.isArray(fields) && typeof fields === 'object') {
                        for (key in fields) {
                            if (Object.prototype.hasOwnProperty.call(fields, key)) {
                                self.pushCustomizationField(data, key, fields[key]);
                            }
                        }
                    } else if ($.isArray(fields)) {
                        for (j = 0; j < fields.length; j++) {
                            field = fields[j];
                            extracted = self.extractFieldFromObject(field);
                            if (extracted) {
                                self.pushCustomizationField(data, extracted.name, extracted.value);
                            }
                        }
                    }

                    if (item.attributes) {
                        if ($.isArray(item.attributes)) {
                            for (j = 0; j < item.attributes.length; j++) {
                                extracted = self.extractFieldFromObject(item.attributes[j]);
                                if (extracted) {
                                    self.pushCustomizationField(data, extracted.name, extracted.value);
                                }
                            }
                        } else if (typeof item.attributes === 'object') {
                            for (key in item.attributes) {
                                if (Object.prototype.hasOwnProperty.call(item.attributes, key)) {
                                    self.pushCustomizationField(data, key, item.attributes[key]);
                                }
                            }
                        }
                    }

                    if (!$.isEmptyObject(data)) {
                        break;
                    }
                }

                return $.isEmptyObject(data) ? null : data;
            },

            parseCustomizationListItem: function ($item, data) {
                var $span = $item.find('span').first();
                var text;
                var parts;

                if ($span.length) {
                    this.pushCustomizationField(
                        data,
                        $item.clone().children('span').remove().end().text(),
                        $span.text()
                    );
                    return;
                }

                text = $.trim($item.text());
                parts = text.split(':');

                if (parts.length >= 2) {
                    this.pushCustomizationField(data, parts[0], parts.slice(1).join(':'));
                }
            },

            extractFromCartDom: function () {
                var self = this;
                var data = {};
                var selectors = [
                    '.collapse-wrapper ul li',
                    '#cart-items .cart-item:not(.fv-cart-shipping-item):not([data-fv-shipping-item="1"]) .collapse-wrapper li',
                    '#cart-items .cart-item:not(.fv-cart-shipping-item):not([data-fv-shipping-item="1"]) ul li',
                    '.cart-item-customization li',
                    '.product-customization-list li'
                ];
                var index;

                for (index = 0; index < selectors.length; index++) {
                    $(selectors[index]).each(function () {
                        self.parseCustomizationListItem($(this), data);
                    });
                }

                $('.collapse-wrapper dl').each(function () {
                    $(this).find('dt').each(function () {
                        var $dt = $(this);
                        var $dd = $dt.next('dd');
                        if ($dd.length) {
                            self.pushCustomizationField(data, $dt.text(), $dd.text());
                        }
                    });
                });

                return $.isEmptyObject(data) ? null : data;
            },

            collectCustomizationData: function (persist) {
                var data = this.mergeData(
                    this.readStorage(),
                    this.mergeData(
                        this.extractFromIdeaCart() || {},
                        this.mergeData(
                            this.extractFromCartDom() || {},
                            this.isCartPage() ? {} : (this.readProductPageData() || {})
                        )
                    )
                );

                if (persist && !$.isEmptyObject(data)) {
                    sessionStorage.setItem(this.storageKey, JSON.stringify(this.normalizeData(data)));
                }

                return data;
            },

            readProductPageData: function () {
                if (!$('.product-customization').length) {
                    return null;
                }

                var data = {};
                var self = this;

                $('.product-customization-field').each(function () {
                    var $fieldWrap = $(this);
                    var name = $.trim($fieldWrap.attr('data-field-name') || '');
                    var $inputs = $fieldWrap.find('[data-selector="customization-form-field"]');
                    var value = '';

                    if (!name || !$inputs.length) {
                        return;
                    }

                    if ($inputs.first().is(':checkbox')) {
                        value = $inputs.filter(':checked').map(function () {
                            return $.trim($(this).val() || '');
                        }).get().join(', ');
                    } else {
                        value = $.trim($inputs.first().val() || '');
                    }

                    self.pushCustomizationField(data, name, value);
                });

                return $.isEmptyObject(data) ? null : data;
            },

            saveFromProductPage: function () {
                var data = this.readProductPageData();
                return data ? this.persistData(data) : false;
            },

            saveFromCart: function () {
                var data = this.extractFromCartDom();
                return data ? this.persistData(data) : false;
            },

            getStoredData: function () {
                return this.collectCustomizationData(true);
            },

            getFieldValue: function (data, key) {
                if (!data) {
                    return '';
                }

                data = this.normalizeData(data);
                key = this.normalizeKey(key);

                if (data[key]) {
                    return data[key];
                }

                var normalizedKey = key.toLowerCase();
                var currentKey;
                for (currentKey in data) {
                    if (this.normalizeKey(currentKey).toLowerCase() === normalizedKey) {
                        return data[currentKey];
                    }
                }
                return '';
            },

            parseDistrict: function (region) {
                var value = $.trim(region || '').replace(/\s*\(\+[^)]*\)\s*$/i, '');
                var commaIndex = value.indexOf(',');

                if (commaIndex !== -1) {
                    return $.trim(value.substring(0, commaIndex));
                }

                return value;
            },

            normalizePhoneNumber: function (phone) {
                var digits = $.trim(phone || '').replace(/\D/g, '');

                if (digits.charAt(0) === '0') {
                    digits = digits.substring(1);
                }

                if (digits.length === 12 && digits.indexOf('90') === 0) {
                    digits = digits.substring(2);
                }

                return digits;
            },

            formatPhoneForCheckout: function (phone) {
                var digits = this.normalizePhoneNumber(phone);

                if (digits.length !== 10) {
                    return $.trim(phone || '');
                }

                return '+90 (' +
                    digits.substring(0, 3) + ') ' +
                    digits.substring(3, 6) + ' ' +
                    digits.substring(6, 8) + ' ' +
                    digits.substring(8, 10);
            },

            getCheckoutPhone: function (data) {
                return this.formatPhoneForCheckout(
                    this.getFieldValue(data, 'Alıcı Telefon Numarası')
                );
            },

            splitName: function (fullName) {
                var parts = $.trim(fullName || '').split(/\s+/).filter(Boolean);
                var fallback = 'Musteri';
                var firstname;
                var surname;

                if (!parts.length) {
                    return { firstname: fallback, surname: fallback };
                }

                if (parts.length === 1) {
                    firstname = parts[0];
                    if (firstname.length < 2) {
                        firstname = fallback;
                    }
                    surname = parts[0].length >= 2 ? parts[0] : fallback;
                    return { firstname: firstname, surname: surname };
                }

                firstname = parts[0];
                surname = parts.slice(1).join(' ');

                if (firstname.length < 2) {
                    firstname = fallback;
                }
                if (surname.length < 2) {
                    surname = firstname.length >= 2 ? firstname : fallback;
                }

                return { firstname: firstname, surname: surname };
            },

            showOverlay: function (message, hideForm) {
                var text = message || 'Ödeme sayfasına yönlendiriliyorsunuz...';

                if ($('.fv-checkout-autofill-overlay').length) {
                    $('.fv-checkout-autofill-overlay p').text(text);
                    if (hideForm) {
                        $('body').addClass('fv-checkout-autofill-submitting');
                    }
                    return;
                }
                $('body').addClass('fv-checkout-autofill-active');
                if (hideForm) {
                    $('body').addClass('fv-checkout-autofill-submitting');
                }
                $('body').append(
                    '<div class="fv-checkout-autofill-overlay">' +
                        '<div class="fv-checkout-autofill-overlay-inner">' +
                            '<div class="fv-checkout-autofill-spinner"></div>' +
                            '<p>' + text + '</p>' +
                        '</div>' +
                    '</div>'
                );
            },

            hideOverlay: function () {
                $('body').removeClass('fv-checkout-autofill-active fv-checkout-autofill-submitting');
                $('.fv-checkout-autofill-overlay').remove();
            },

            hasRequiredData: function (data) {
                var fullName;
                var address;
                var name;
                var phone;

                if (!data) {
                    return false;
                }

                fullName = this.getFieldValue(data, 'Alıcı Adı Soyadı');
                address = this.getFieldValue(data, 'Alıcı Adresi');
                name = this.splitName(fullName);
                phone = this.normalizePhoneNumber(this.getFieldValue(data, 'Alıcı Telefon Numarası'));

                return !!(
                    this.getFieldValue(data, 'Gönderim Bölgesi') &&
                    fullName &&
                    phone &&
                    phone.length >= 10 &&
                    address &&
                    address.length >= 5 &&
                    name.firstname.length >= 2 &&
                    name.surname.length >= 2
                );
            }
        },

        checkoutStep2Ui: {
            eventsBound: false,

            hiddenFieldSelectors: [
                '#phoneNumber',
                '#billingPhoneNumber',
                '#shippingIdentityRegistrationNumber',
                '#billingIdentityRegistrationNumber',
                '#shippingCountry',
                '#billingCountry'
            ],

            recipientLabelMap: {
                '#firstname': 'Alıcı Adı',
                '#surname': 'Alıcı Soyadı',
                '#mobilePhoneNumber': 'Alıcı Telefon Numarası',
                '#address': 'Alıcı Adresi'
            },

            billingLabelMap: {
                '#billingFirstname': 'Gönderici Adı',
                '#billingSurname': 'Gönderici Soyadı',
                '#billingLocation': 'Gönderici İl',
                '#billingSubLocation': 'Gönderici İlçe',
                '#billingMobilePhoneNumber': 'Gönderici Telefon Numarası',
                '#billingAddress': 'Gönderici Adresi'
            },

            buildInlineScript: function () {
                return 'function fvStep2Ui(){var H=["#phoneNumber","#billingPhoneNumber","#shippingIdentityRegistrationNumber","#billingIdentityRegistrationNumber","#shippingCountry","#billingCountry"],V=["#billingLocation","#billingSubLocation"],i,$f,$c,id,$cb;function col($f){$c=$f.closest(".custom-placeholder,.select-placeholder,.textarea-placeholder").parent();return $c.length?$c:$f.closest(".col-sm-4,.col-sm-6,.col-lg-4").first();}for(i=0;i<H.length;i++){$f=$(H[i]);if($f.length){id=$f.attr("id");if($f.is("select")&&(id==="billingCountry"||id==="shippingCountry")){$f.val("1");}else if(!$f.is("select")){$f.val("");}$c=col($f);if($c.length)$c.hide().addClass("fv-step2-field-hidden");}}for(i=0;i<V.length;i++){$f=$(V[i]);if($f.length){$c=col($f);if($c.length)$c.removeClass("fv-step2-field-hidden").show();}}$cb=$("#differentBillingAddress,[name=differentBillingAddress]");if($cb.length){$cb.closest(".checkbox-custom").addClass("active");if(!$cb.is(":checked")&&$cb[0])$cb[0].click();else if(!$cb.is(":checked"))$cb.prop("checked",true).trigger("change");}$("#billing-address-wrapper").show().css("display","block");function sl(s,t){$f=$(s);if(!$f.length)return;var $l=$f.closest(".custom-placeholder").find("label,span.placeholder-text").first();if($l.length)$l.text(t);}sl("#firstname","Alıcı Adı");sl("#surname","Alıcı Soyadı");sl("#mobilePhoneNumber","Alıcı Telefon Numarası");sl("#address","Alıcı Adresi");sl("#billingFirstname","Gönderici Adı");sl("#billingSurname","Gönderici Soyadı");sl("#billingLocation","Gönderici İl");sl("#billingSubLocation","Gönderici İlçe");sl("#billingMobilePhoneNumber","Gönderici Telefon Numarası");sl("#billingAddress","Gönderici Adresi");$("body").addClass("fv-step2-customized");}';
            },

            setPlaceholderLabel: function ($field, text) {
                var $label = $field.closest('.custom-placeholder').find('label, span.placeholder-text').first();

                if ($label.length) {
                    $label.text(text);
                }
            },

            getFieldColumn: function ($field) {
                var $column = $field.closest('.custom-placeholder, .select-placeholder, .textarea-placeholder').parent();

                if ($column.length) {
                    return $column;
                }

                return $field.closest('.col-sm-4, .col-sm-6, .col-lg-4').first();
            },

            hideField: function (selector) {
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

                $container = this.getFieldColumn($field);

                if ($container.length) {
                    $container.addClass('fv-step2-field-hidden').hide();
                }
            },

            showField: function (selector) {
                var $field = $(selector);
                var $container;

                if (!$field.length) {
                    return;
                }

                $container = this.getFieldColumn($field);

                if ($container.length) {
                    $container.removeClass('fv-step2-field-hidden').show();
                }
            },

            applyLabelMap: function (labelMap) {
                var self = this;
                var selector;

                for (selector in labelMap) {
                    if (!Object.prototype.hasOwnProperty.call(labelMap, selector)) {
                        continue;
                    }

                    if ($(selector).length) {
                        self.setPlaceholderLabel($(selector), labelMap[selector]);
                    }
                }
            },

            ensureBillingCheckboxChecked: function () {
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
            },

            customize: function () {
                var index;

                if (!$('#step2Form').length) {
                    return;
                }

                for (index = 0; index < this.hiddenFieldSelectors.length; index++) {
                    this.hideField(this.hiddenFieldSelectors[index]);
                }

                this.showField('#billingLocation');
                this.showField('#billingSubLocation');

                this.applyLabelMap(this.recipientLabelMap);
                this.applyLabelMap(this.billingLabelMap);
                this.ensureBillingCheckboxChecked();

                $('body').addClass('fv-step2-customized');
            },

            bindEvents: function () {
                var self = this;

                if (this.eventsBound) {
                    return;
                }

                this.eventsBound = true;

                $(document).on('change.fvStep2Ui', '#differentBillingAddress', function () {
                    if (!$(this).is(':checked')) {
                        self.ensureBillingCheckboxChecked();
                        return;
                    }

                    window.setTimeout(function () {
                        self.customize();
                    }, 50);
                    window.setTimeout(function () {
                        self.customize();
                    }, 300);
                });
            },

            init: function () {
                if (!$('#step2Form').length) {
                    return;
                }

                this.customize();
                this.bindEvents();
            }
        },

        addonProducts: {
            pendingProductIds: [],
            pendingCustomizations: [],
            isChaining: false,
            isAddingChained: false,
            isProcessing: false,

            init: function () {
                if (IdeaApp.helpers.getRouteGroup() !== 'product') {
                    return;
                }
                if (!window.fvAddonProducts || !window.fvAddonProducts.active) {
                    return;
                }
                if (!$('[data-selector="product-addon-card"]').length) {
                    $('[data-selector="product-addon-products"]').remove();
                    return;
                }
                this.bindEvents();
            },

            getConfig: function () {
                return window.fvAddonProducts || { active: false, basePrice: 0, currency: mainCurrency };
            },

            getSelectedAddon: function () {
                var $selected = $('[data-selector="product-addon-card"].is-selected').first();
                if (!$selected.length) {
                    return null;
                }
                return {
                    id: $selected.attr('data-product-id'),
                    price: parseFloat($selected.attr('data-price')) || 0,
                    title: $.trim($selected.find('[data-selector="product-addon-card-title"]').text())
                };
            },

            updateDisplayedPrice: function () {
                var config = this.getConfig();
                var basePrice = parseFloat($('[data-selector="product-price"]').attr('data-base-price')) || parseFloat(config.basePrice) || 0;
                var currency = $('[data-selector="product-price"]').attr('data-currency') || config.currency || mainCurrency;
                var addon = this.getSelectedAddon();
                var total = basePrice + (addon ? addon.price : 0);
                var formatted = IdeaApp.helpers.formatMoney(total) + ' ' + currency;
                $('[data-selector="product-price-new"], [data-selector="product-mobile-price-new"]').text(formatted);
            },

            bindEvents: function () {
                var self = this;
                $(document).on('click', '[data-selector="product-addon-card"]', function (event) {
                    event.preventDefault();
                    var $card = $(this);
                    var $group = $card.closest('[data-selector="product-addon-group"]');
                    if ($card.hasClass('is-selected')) {
                        $group.find('[data-selector="product-addon-card"]').removeClass('is-selected').attr('aria-pressed', 'false');
                        $group.find('[data-selector="product-addon-group-selected"]').text('');
                    } else {
                        $group.find('[data-selector="product-addon-card"]').removeClass('is-selected').attr('aria-pressed', 'false');
                        $card.addClass('is-selected').attr('aria-pressed', 'true');
                        $group.find('[data-selector="product-addon-group-selected"]').text($card.find('[data-selector="product-addon-card-title"]').text());
                    }
                    self.updateDisplayedPrice();
                });
                $(document).on('click', '[data-selector="product-addon-group-toggle"]', function () {
                    $(this).closest('[data-selector="product-addon-group"]').toggleClass('is-open');
                });
            },

            buildCheckoutQueue: function () {
                var queue = [];
                var shippingProductId = IdeaTheme.shippingRegionFees.getShippingProductId();
                if (shippingProductId) {
                    queue.push(String(shippingProductId));
                }
                var addon = this.getSelectedAddon();
                if (addon && addon.id) {
                    queue.push(String(addon.id));
                }
                return queue;
            },

            shouldChainProducts: function () {
                if (this.isAddingChained || this.isProcessing) {
                    return false;
                }
                return this.buildCheckoutQueue().length > 0;
            },

            lockDetailAddToCart: function (lock) {
                var $buttons = $('[data-selector="add-to-cart"][data-context="detail"]');
                if (lock) {
                    $buttons.attr('data-disabled', 'true');
                } else {
                    $buttons.removeAttr('data-disabled');
                }
            },

            captureChainedCustomizations: function () {
                var customizations = [];

                try {
                    customizations = IdeaCart.helpers.loadCustomizations(false) || [];
                } catch (error) {
                    customizations = this.readCustomizationsFromForm();
                }

                return customizations;
            },

            readCustomizationsFromForm: function () {
                var customizations = [];
                var customizationFieldIds = [];

                $('.product-customization-field').each(function () {
                    var fieldId = $(this).attr('data-field-id');
                    var fieldName = $.trim($(this).attr('data-field-name') || '');
                    var $fieldElement = $(this).find('[data-selector="customization-form-field"]');
                    var fieldValue = '';
                    var fieldType = $fieldElement.length ? $fieldElement[0].type : '';

                    if (!fieldId || customizationFieldIds.indexOf(fieldId) >= 0 || !$fieldElement.length) {
                        return;
                    }

                    customizationFieldIds.push(fieldId);

                    if (fieldType === 'checkbox' || fieldType === 'radio') {
                        $fieldElement.filter(':checked').each(function () {
                            fieldValue = $.trim($(this).val() || '');
                            if (fieldValue) {
                                customizations.push({
                                    id: fieldId,
                                    value: fieldValue
                                });
                            }
                        });
                        return;
                    }

                    fieldValue = $.trim($fieldElement.val() || '');
                    if (fieldValue) {
                        customizations.push({
                            id: fieldId,
                            value: fieldValue
                        });
                    } else if (fieldName === IdeaTheme.shippingRegionFees.fieldName) {
                        fieldValue = IdeaTheme.shippingRegionFees.getSelectedRegion();
                        if (fieldValue) {
                            customizations.push({
                                id: fieldId,
                                value: fieldValue
                            });
                        }
                    }
                });

                return customizations;
            },

            buildChainedPostParams: function (productId) {
                var postParams = {
                    anticsrf: typeof anticsrf !== 'undefined' ? anticsrf : '',
                    productId: productId,
                    quantity: 1
                };
                var variantValue;

                if (IdeaTheme.cartLinkedItems.isShippingProduct(productId)) {
                    // Gönderim ürünleri (803/804/805) varyant bazlı; çiçek özelleştirme ID'leri geçersiz.
                    variantValue = IdeaTheme.shippingRegionFees.getShippingVariantValue(productId);
                    if (variantValue) {
                        postParams.variants = { 0: String(variantValue) };
                    }
                }

                return postParams;
            },

            beginCheckout: function (productIds) {
                this.pendingProductIds = (productIds || []).slice();
                this.pendingCustomizations = this.captureChainedCustomizations();
                this.isChaining = this.pendingProductIds.length > 0;
                this.isProcessing = this.isChaining;
                if (this.isChaining) {
                    this.lockDetailAddToCart(true);
                }
            },

            clearCheckout: function () {
                this.pendingProductIds = [];
                this.pendingCustomizations = [];
                this.isChaining = false;
                this.isAddingChained = false;
                this.isProcessing = false;
                this.lockDetailAddToCart(false);
                IdeaTheme.cartLinkedItems.clearPendingMainCartItemId();
            },

            redirectToCart: function () {
                window.location.href = IdeaApp.routing.generate('/sepet');
            },

            addPendingChainedProducts: function ($mainElement, mainResponse) {
                var self = this;
                var productId = self.pendingProductIds.shift();
                if (!productId) {
                    self.clearCheckout();
                    $mainElement.removeClass('btn-loading');

                    if (mainResponse && mainResponse.success && mainResponse.item) {
                        IdeaTheme.cartLinkedItems.syncLinksFromCart(mainResponse.item.id);
                    }

                    if (mainResponse && mainResponse.success && IdeaTheme.cart && typeof IdeaTheme.cart.showYourCartLabel === 'function') {
                        IdeaTheme.cart.showYourCartLabel($mainElement, mainResponse);
                    }

                    self.updateCartContainerSafe();
                    self.redirectToCart();
                    return;
                }

                self.isAddingChained = true;
                var $chainButton = $('<a href="javascript:void(0);"></a>')
                    .attr('data-selector', 'add-to-cart')
                    .attr('data-context', 'showcase')
                    .attr('data-product-id', productId)
                    .attr('data-quantity', '1');

                var savedPrePersist = IdeaCart.listeners.prePersist;
                var savedPostPersist = IdeaCart.listeners.postPersist;

                IdeaCart.listeners.prePersist = function (chainElement) {
                    chainElement.addClass('btn-loading');
                };

                IdeaCart.listeners.postPersist = function (chainElement, chainResponse) {
                    IdeaCart.listeners.prePersist = savedPrePersist;
                    IdeaCart.listeners.postPersist = savedPostPersist;
                    self.isAddingChained = false;
                    chainElement.removeClass('btn-loading');

                    if (!chainResponse.success) {
                        if (typeof IdeaApp.plugins !== 'undefined' && IdeaApp.plugins.notification) {
                            IdeaApp.plugins.notification('Sepete eklenirken bir sorun oluştu.', 'warning');
                        }
                        self.clearCheckout();
                        $mainElement.removeClass('btn-loading');
                        self.updateCartContainerSafe();
                        return;
                    }

                    if (chainResponse.item) {
                        IdeaTheme.cartLinkedItems.linkChainedItem(chainResponse.item);
                    }

                    self.addPendingChainedProducts($mainElement, mainResponse);
                };

                IdeaCart.addItem($chainButton, self.buildChainedPostParams(productId));
            },

            updateCartContainerSafe: function () {
                if (IdeaTheme.cart && typeof IdeaTheme.cart.updateCartContainer === 'function') {
                    IdeaTheme.cart.updateCartContainer();
                }
            }
        },

		cart: {
            errorLimitMessage: '{{ theme.settings.cart_limit_error_message }}',
        
            init: function () {
                this.updateCartContainer();
                this.overrideListeners();
                this.eventListener();
            },
        
            updateCartContainer: function () {
                this.cartContent();
                $('[data-selector="cart-item-count"]').html(IdeaCart.itemCount);
                $('[data-selector="cart-total-price"]').html(IdeaApp.helpers.formatMoney(IdeaCart.totalPrice) + ' ' + mainCurrency);
                IdeaTheme.cartLinkedItems.cleanupLinks();
                IdeaTheme.cartLinkedItems.applyCartPageUI();
            },
            
            cartItemDelete: function(element) {
                var cartItemId = String(element.attr('data-id') || '');

                IdeaTheme.cartLinkedItems.syncLinksFromCart();

                if (IdeaTheme.cartLinkedItems.getChildren(cartItemId).length) {
                    IdeaTheme.cartLinkedItems.deleteLinkedChildren(cartItemId, function () {
                        IdeaCart.deleteItem(element, cartItemId);
                    });
                    return;
                }

                IdeaCart.deleteItem(element, cartItemId);
            },
        
            cartContent: function () {
                const items = IdeaCart.items;
                const output = items.length > 0
                ? `
                    <div class="cart-content-inside">
                        <div class="cart-content-top">
                            <div class="cart-content-title">
                                <span>{{ theme.settings.cart_popup_title }}</span>
                                <div class="cart-all-delete" data-selector="cart-all-delete">{{ theme.settings.cart_popup_all_delete }}</div>
                            </div>
                            <div class="cart-content-sub-title">
                                {{ theme.settings.cart_popup_subtitle_1 }} <span>${IdeaCart.itemCount} {{ theme.settings.cart_popup_subtitle_2 }}</span> {{ theme.settings.cart_popup_subtitle_3 }}.
                            </div>
                        </div>
                        <div class="cart-content-middle">
                            <div class="cart-list">
                                ${items.map(item => {
                                    const imageUrl = item.product.imageUrl;
                                    const imageDivClass = imageUrl ? "cart-list-item-image" : "cart-list-item-image no-picture";
                                    const imageSrc = imageUrl ? imageUrl : "{{ themeAsset(theme.settings.nopic_image) }}";
                                    const isShippingFee = IdeaTheme.cartLinkedItems.isShippingProduct(item.product.id);
                                    return `
                                        <div class="cart-list-item${isShippingFee ? ' fv-cart-shipping-item' : ''}" data-cart-item-id="${item.id}">
                                            <div class="${imageDivClass}">
                                                <a href="${item.product.url}">
                                                    <img src="${imageSrc}" />
                                                </a>
                                            </div>
                                            <div class="cart-list-item-content">
                                                ${item.product.brandName ? `
                                                    <div class="cart-list-item-brand">
                                                        <a href="${item.product.brandUrl}">${item.product.brandName}</a>
                                                    </div>
                                                ` : ''}
                                                <div class="cart-list-item-title">
                                                    <a href="${item.product.url}">${isShippingFee ? IdeaTheme.cartLinkedItems.normalizeShippingProductTitle(item.product.fullName) : item.product.fullName}</a>
                                                </div>
                                                <div class="cart-list-item-price">
                                                    <span>${item.quantity}</span>
                                                    <span>${item.product.stockType}</span>
                                                    <span>-</span>
                                                    <strong>${IdeaApp.helpers.formatMoney(item.price)}</strong>
                                                    <strong>${mainCurrency}</strong>
                                                </div>
                                                ${isShippingFee ? '' : `
                                                <div class="cart-qty-and-delete">
                                                    <div class="cart-qty${item.product.stockAmount == 1 ? ' cart-qty-disabled' : ''}" data-selector="cart-qty-wrapper">
                                                        <a href="javascript:void(0)" class="cart-qty-minus" data-selector="cart-decrease-qty" aria-label="Decrease Quantity">
                                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <rect x="4.5" y="9.25" width="11" height="1.5" rx="0.75" fill="#470F00"/>
                                                            </svg>  
                                                        </a>
                                                        <input type="text" data-selector="cart-qty" data-product-id="${item.product.id}" data-id="${item.id}" data-quantity="${item.quantity}" data-stocktype="${item.product.stockType}" data-stockamount="${item.product.stockAmount}" value="${item.quantity}" aria-label="Quantity" autocomplete="off" disabled>
                                                        <a href="javascript:void(0)" class="cart-qty-plus" data-selector="cart-increase-qty" aria-label="Increase Quantity">
                                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path fill-rule="evenodd" clip-rule="evenodd" d="M9.25 14.75C9.25 15.1642 9.58579 15.5 10 15.5C10.4142 15.5 10.75 15.1642 10.75 14.75V11H14.75C15.1642 11 15.5 10.6642 15.5 10.25C15.5 9.83579 15.1642 9.5 14.75 9.5H10.75V5.25C10.75 4.83579 10.4142 4.5 10 4.5C9.58579 4.5 9.25 4.83579 9.25 5.25V9.5H5.25C4.83579 9.5 4.5 9.83579 4.5 10.25C4.5 10.6642 4.83579 11 5.25 11H9.25V14.75Z" fill="#470F00"/>
                                                            </svg>
                                                        </a>
                                                    </div>
                                                    {% if theme.settings.cart_delete_check %}
                                                        <a href="javascript:void(0);" class="cart-list-item-delete" data-product-id="${item.product.id}" data-id="${item.id}" data-toggle="modal" data-target="#modal-cart-delete-${item.product.id}" data-backdrop="false">
                                                            <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.3931 8.37755C12.5068 8.26387 12.6609 8.2 12.8217 8.2H15.2341C15.3949 8.2 15.5491 8.26387 15.6628 8.37755C15.7765 8.49124 15.8403 8.64543 15.8403 8.80621V9.41241H12.2155V8.80621C12.2155 8.64543 12.2794 8.49124 12.3931 8.37755ZM11.0155 9.41241V8.80621C11.0155 8.32717 11.2058 7.86775 11.5445 7.52903C11.8833 7.1903 12.3427 7 12.8217 7H15.2341C15.7132 7 16.1726 7.1903 16.5113 7.52903C16.85 7.86775 17.0403 8.32717 17.0403 8.80621V9.41241H18.2496H19.4559C19.7872 9.41241 20.0559 9.68104 20.0559 10.0124C20.0559 10.3438 19.7872 10.6124 19.4559 10.6124H18.8496V18.4559C18.8496 18.9349 18.6594 19.3943 18.3206 19.733C17.9819 20.0718 17.5225 20.2621 17.0434 20.2621H11.0124C10.5334 20.2621 10.074 20.0718 9.73523 19.733C9.3965 19.3943 9.20621 18.9349 9.20621 18.4559V10.6124H8.6C8.26863 10.6124 8 10.3438 8 10.0124C8 9.68104 8.26863 9.41241 8.6 9.41241H9.80621H11.0155ZM10.4062 10.6124V18.4559C10.4062 18.6166 10.4701 18.7708 10.5838 18.8845C10.6974 18.9982 10.8516 19.0621 11.0124 19.0621H17.0434C17.2042 19.0621 17.3584 18.9982 17.4721 18.8845C17.5858 18.7708 17.6496 18.6166 17.6496 18.4559V10.6124H10.4062ZM12.8217 12.4279C13.1531 12.4279 13.4217 12.6966 13.4217 13.0279V16.6465C13.4217 16.9779 13.1531 17.2465 12.8217 17.2465C12.4904 17.2465 12.2217 16.9779 12.2217 16.6465V13.0279C12.2217 12.6966 12.4904 12.4279 12.8217 12.4279ZM15.8341 13.0279C15.8341 12.6966 15.5655 12.4279 15.2341 12.4279C14.9028 12.4279 14.6341 12.6966 14.6341 13.0279V16.6465C14.6341 16.9779 14.9028 17.2465 15.2341 17.2465C15.5655 17.2465 15.8341 16.9779 15.8341 16.6465V13.0279Z" fill="#110F21"/></svg>
                                                        </a>
                                                        <div class="modal-cart-delete modal fade" id="modal-cart-delete-${item.product.id}" tabindex="-1" role="dialog" aria-labelledby="modal-cart-delete-label" aria-hidden="true">
                                                            <div class="modal-dialog" role="document">
                                                                <div class="modal-content">
                                                                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
                                                                    <div class="modal-body">
                                                                        <svg width="52" height="52" viewBox="0 0 52 52" fill="none"><path d="M4.36232 41.1576C4.36394 40.578 4.51664 40.0089 4.80529 39.5065L23.1497 8.88192C23.1502 8.88113 23.1506 8.88034 23.1511 8.87956C23.4481 8.39079 23.8659 7.98666 24.3644 7.70606C24.8636 7.425 25.4268 7.27734 25.9997 7.27734C26.5726 7.27734 27.1358 7.425 27.635 7.70606C28.1334 7.98666 28.5512 8.39079 28.8483 8.87956C28.8487 8.88034 28.8492 8.88113 28.8497 8.88192L47.194 39.5064C47.4827 40.0089 47.6354 40.578 47.637 41.1576C47.6387 41.7396 47.4879 42.3119 47.1996 42.8176C46.9114 43.3232 46.4958 43.7446 45.9942 44.0398C45.494 44.3341 44.9257 44.4927 44.3455 44.5H7.65382C7.07362 44.4927 6.50533 44.3341 6.00518 44.0398C5.50355 43.7446 5.08794 43.3232 4.79971 42.8176C4.51149 42.3119 4.36069 41.7396 4.36232 41.1576Z" stroke="#F15E5E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /><path d="M26 19.5V28.1667" stroke="#F15E5E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /><path d="M26 36.8334H26.0217" stroke="#F15E5E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                                                                        <span>{{ theme.settings.cart_delete_title }}</span>
                                                                    </div>
                                                                    <div class="modal-footer"><button type="button" class="btn btn-secondary btn-block" data-dismiss="modal"><span>{{ theme.settings.cart_delete_negative }}</span></button><button type="button" class="btn btn-primary" data-dismiss="modal" data-product-id="${item.product.id}" data-id="${item.id}" data-selector="cart-item-delete"><span>{{ theme.settings.cart_delete_positive }}</span></button></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    {% else %}
                                                        <a href="javascript:void(0);" class="cart-list-item-delete" data-product-id="${item.product.id}" data-id="${item.id}" data-selector="cart-item-delete">
                                                            <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.3931 8.37755C12.5068 8.26387 12.6609 8.2 12.8217 8.2H15.2341C15.3949 8.2 15.5491 8.26387 15.6628 8.37755C15.7765 8.49124 15.8403 8.64543 15.8403 8.80621V9.41241H12.2155V8.80621C12.2155 8.64543 12.2794 8.49124 12.3931 8.37755ZM11.0155 9.41241V8.80621C11.0155 8.32717 11.2058 7.86775 11.5445 7.52903C11.8833 7.1903 12.3427 7 12.8217 7H15.2341C15.7132 7 16.1726 7.1903 16.5113 7.52903C16.85 7.86775 17.0403 8.32717 17.0403 8.80621V9.41241H18.2496H19.4559C19.7872 9.41241 20.0559 9.68104 20.0559 10.0124C20.0559 10.3438 19.7872 10.6124 19.4559 10.6124H18.8496V18.4559C18.8496 18.9349 18.6594 19.3943 18.3206 19.733C17.9819 20.0718 17.5225 20.2621 17.0434 20.2621H11.0124C10.5334 20.2621 10.074 20.0718 9.73523 19.733C9.3965 19.3943 9.20621 18.9349 9.20621 18.4559V10.6124H8.6C8.26863 10.6124 8 10.3438 8 10.0124C8 9.68104 8.26863 9.41241 8.6 9.41241H9.80621H11.0155ZM10.4062 10.6124V18.4559C10.4062 18.6166 10.4701 18.7708 10.5838 18.8845C10.6974 18.9982 10.8516 19.0621 11.0124 19.0621H17.0434C17.2042 19.0621 17.3584 18.9982 17.4721 18.8845C17.5858 18.7708 17.6496 18.6166 17.6496 18.4559V10.6124H10.4062ZM12.8217 12.4279C13.1531 12.4279 13.4217 12.6966 13.4217 13.0279V16.6465C13.4217 16.9779 13.1531 17.2465 12.8217 17.2465C12.4904 17.2465 12.2217 16.9779 12.2217 16.6465V13.0279C12.2217 12.6966 12.4904 12.4279 12.8217 12.4279ZM15.8341 13.0279C15.8341 12.6966 15.5655 12.4279 15.2341 12.4279C14.9028 12.4279 14.6341 12.6966 14.6341 13.0279V16.6465C14.6341 16.9779 14.9028 17.2465 15.2341 17.2465C15.5655 17.2465 15.8341 16.9779 15.8341 16.6465V13.0279Z" fill="#110F21"/></svg>
                                                        </a>
                                                    {% endif %}
                                                </div>
                                                `}
                                            </div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                        <div class="cart-content-bottom">
                            <div class="cart-content-total-price">
                                <span>{{ theme.settings.cart_popup_total_title }}</span>
                                <div>${IdeaApp.helpers.formatMoney(IdeaCart.totalPrice)} ${mainCurrency}</div>
                            </div>
                            <div class="cart-content-button">
                                <a href="${IdeaApp.routing.generate('/sepet')}" class="btn btn-primary btn-block">
                                    <span>{{ theme.settings.cart_popup_buy_button }}</span>
                                </a>
                            </div>
                            <div class="cart-content-button mb-0">
                                <a href="javascript:void(0);" class="btn btn-secondary btn-block" data-selector="openbox-close">
                                    <span>{{ theme.settings.cart_popup_continue_button }}</span>
                                </a>
                            </div>
                        </div>
                    </div>
                `
                : `
                    <div class="cart-content-empty">
                        <div class="cart-content-title">{{ theme.settings.cart_popup_title }}</div>
                        <div class="cart-content-sub-title">{{ theme.settings.cart_popup_empty_title }}</div>
                        <div class="cart-content-empty-icon">
                            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fill-rule="evenodd" clip-rule="evenodd" d="M18 4.50003C10.5442 4.50003 4.50002 10.5442 4.50002 18C4.50002 25.4559 10.5442 31.5 18 31.5C25.4559 31.5 31.5 25.4559 31.5 18C31.5 10.5442 25.4559 4.50003 18 4.50003ZM1.50002 18C1.50002 8.88734 8.88732 1.50003 18 1.50003C27.1127 1.50003 34.5 8.88734 34.5 18C34.5 27.1127 27.1127 34.5 18 34.5C8.88732 34.5 1.50002 27.1127 1.50002 18Z" fill="#2E2E2E"/>
                                <path fill-rule="evenodd" clip-rule="evenodd" d="M34.0607 1.93934C34.6464 2.52513 34.6464 3.47487 34.0607 4.06067L4.06066 34.0607C3.47487 34.6464 2.52513 34.6464 1.93933 34.0607C1.35355 33.4749 1.35355 32.5251 1.93933 31.9394L31.9394 1.93934C32.5251 1.35355 33.4749 1.35355 34.0607 1.93934Z" fill="#2E2E2E"/>
                            </svg>
                        </div>
                        <div class="cart-content-button mb-0">
                            <a href="javascript:void(0);" class="btn btn-primary btn-block" data-selector="openbox-close">
                                <span>{{ theme.settings.cart_popup_start_shopping_button }}</span>
                            </a>
                        </div>
                    </div>
                `;
                const cartContent = document.querySelector('[data-selector="cart-content"]');
                if (cartContent) {
                    cartContent.innerHTML = output;
                }
            },
        
            cartUpdatItem: function(element, cartItemId, quantity) {
                var self = this;
                var postUpdate = IdeaCart.listeners.postUpdate;
                IdeaCart.listeners.postUpdate = function(element, response) {
                    postUpdate(element, response);
                    IdeaCart.listeners.postUpdate = postUpdate;
                    element.parents('.cart-qty').removeClass('cart-qty-disabled');
                };
                IdeaCart.updateItem(element, cartItemId, quantity);
            },
        
            cartChangeQuantity: function(qtyElement) {
                this.cartUpdatItem(qtyElement, qtyElement.attr('data-id'), qtyElement.val());
            },
        
            cartIncrease: function(element) {
                var self = this;
                var qtyElement = element.parents('[data-selector="cart-qty-wrapper"]').find('[data-selector="cart-qty"]');
                qtyElement.parents('.cart-qty').addClass('cart-qty-disabled');
                var currentAmount = parseFloat(qtyElement.val());
                var stockAmount = parseFloat(qtyElement.attr("data-stockamount"));
                var isDecimalStockType = IdeaApp.helpers.isDecimalStockType(qtyElement.attr('data-stocktype'));
                var quantity = currentAmount;
                if (stockAmount > currentAmount) {
                    if (isDecimalStockType) {
                        quantity = currentAmount + 0.5
                    } else {
                        quantity = currentAmount + 1
                    }
                    if (isDecimalStockType) {
                        quantity = quantity.toFixed(3)
                    }
                    qtyElement.val(quantity);
                } else if (stockAmount == currentAmount) {
                    IdeaApp.plugins.notification(self.errorLimitMessage, 'warning');
                }
                self.cartChangeQuantity(qtyElement);
            },
        
            cartDecrease: function(element) {
                var self = this;
                var qtyElement = element.parents('[data-selector="cart-qty-wrapper"]').find('[data-selector="cart-qty"]');
                qtyElement.parents('.cart-qty').addClass('cart-qty-disabled');
                var currentAmount = parseFloat(qtyElement.val());
                var isDecimalStockType = IdeaApp.helpers.isDecimalStockType(qtyElement.attr('data-stocktype'));
                var decreaseAmount = isDecimalStockType ? 0.5 : 1;
                var quantity = currentAmount - decreaseAmount;
                if (quantity < decreaseAmount) {
                    quantity = decreaseAmount;
                }
                qtyElement.val(quantity.toFixed(isDecimalStockType ? 3 : 0));
                self.cartChangeQuantity(qtyElement);
            },                    
        
            showCartButtons: function (productId) {
                $('[data-selector="add-to-cart"][data-product-id="' + productId + '"]').each(function () {
                    var context = $(this).attr('data-context');
                    if (context == 'quick') {
                        $(this).attr('href', 'javascript:void(0);').removeAttr('data-disabled');
                    } else {
                        IdeaApp.helpers.enableElement($(this));
                        if (context == 'detail' || context == 'showcase') {
                            var stockContent;
                            if (context == 'detail') {
                                stockContent = `
                                <span>Satın Al</span>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M11.2842 21.1431H4.11119C2.79269 21.1431 1.7845 19.9678 1.98494 18.6648L3.47425 8.98425C3.63569 7.93481 4.53869 7.16016 5.6005 7.16016H16.9679C18.0296 7.16016 18.9326 7.93481 19.094 8.98425L19.7119 13" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    <path d="M13.4352 3.93244C13.4352 2.74434 12.4721 1.78125 11.284 1.78125C10.0959 1.78125 9.13281 2.74434 9.13281 3.93244" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    <path d="M13 18H21" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    <path d="M17 22V14" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                                `;
                                $('.quick-order-button').parent().show();
                            } else {
                                stockContent = `
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6.91039 13.6666H19.8654C20.0552 13.6693 20.2396 13.5991 20.3852 13.4687C20.5308 13.3383 20.628 13.1564 20.6589 12.9559L21.9867 6.02266C22.0081 5.89796 22.0036 5.7698 21.9736 5.64717C21.9437 5.52455 21.8889 5.41045 21.8131 5.31295C21.7375 5.21543 21.6428 5.13686 21.5358 5.0828C21.4286 5.02872 21.3118 5.00047 21.1933 5H5L6.91039 13.6666ZM6.91039 13.6666L7.61538 17H18.0769" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                        <path d="M5 5L4.496 2.6C4.46834 2.4306 4.3947 2.27834 4.28755 2.169C4.1804 2.05967 4.04632 1.99996 3.908 2H2" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                        <path d="M16 22C15.4478 22 15 21.5522 15 21C15 20.4478 15.4478 20 16 20C16.5524 20 17 20.4478 17 21C17 21.5522 16.5524 22 16 22Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                        <path d="M10 22C9.44772 22 9 21.5522 9 21C9 20.4478 9.44772 20 10 20C10.5523 20 11 20.4478 11 21C11 21.5522 10.5523 22 10 22Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                `;
                            }
                            $(this).html(stockContent).addClass('add-to-cart-button btn-primary').removeClass('no-stock-button btn-secondary');
                        }
                    }
                });
            },

            hideCartButtons: function (productId) {
                $('[data-selector="add-to-cart"][data-product-id="' + productId + '"]').each(function () {
                    var context = $(this).attr('data-context');
                    if (context == 'quick') {
                        $(this).attr('href', IdeaApp.routing.generate('/sepet')).attr('data-disabled', 'true');
                    } else {
                        IdeaApp.helpers.disableElement($(this));
                        if (context == 'detail' || context == 'showcase') { 
                            var noStockContent = context == 'showcase' ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.91039 13.6666H19.8654C20.0552 13.6693 20.2396 13.5991 20.3852 13.4687C20.5308 13.3383 20.628 13.1564 20.6589 12.9559L21.9867 6.02266C22.0081 5.89796 22.0036 5.7698 21.9736 5.64717C21.9437 5.52455 21.8889 5.41045 21.8131 5.31295C21.7375 5.21543 21.6428 5.13686 21.5358 5.0828C21.4286 5.02872 21.3118 5.00047 21.1933 5H5L6.91039 13.6666ZM6.91039 13.6666L7.61538 17H18.0769" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 5L4.496 2.6C4.46834 2.4306 4.3947 2.27834 4.28755 2.169C4.1804 2.05967 4.04632 1.99996 3.908 2H2" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 22C15.4478 22 15 21.5522 15 21C15 20.4478 15.4478 20 16 20C16.5524 20 17 20.4478 17 21C17 21.5522 16.5524 22 16 22Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 22C9.44772 22 9 21.5522 9 21C9 20.4478 9.44772 20 10 20C10.5523 20 11 20.4478 11 21C11 21.5522 10.5523 22 10 22Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.6635 12.0002L21.655 4.0087C22.115 3.54871 22.115 2.80522 21.655 2.34523C21.195 1.88525 20.4515 1.88525 19.9915 2.34523L12 10.3368L4.00846 2.34523C3.54847 1.88525 2.80498 1.88525 2.34499 2.34523C1.885 2.80522 1.885 3.54871 2.34499 4.0087L10.3365 12.0002L2.34499 19.9917C1.885 20.4517 1.885 21.1952 2.34499 21.6552C2.5744 21.8846 2.87556 21.9999 3.17672 21.9999C3.47789 21.9999 3.77905 21.8846 4.00846 21.6552L12 13.6637L19.9915 21.6552C20.2209 21.8846 20.5221 21.9999 20.8232 21.9999C21.1244 21.9999 21.4256 21.8846 21.655 21.6552C22.115 21.1952 22.115 20.4517 21.655 19.9917L13.6635 12.0002Z" fill="white"/></svg><span>{{ theme.settings.nostock_button }}</span>';
                            $(this).html(noStockContent).removeClass('add-to-cart-button btn-primary').addClass('no-stock-button btn-secondary');
                            if (context == 'detail') {
                                $('.quick-order-button').parent().hide();
                            }
                        }
                    }
                });
            },
        
            showYourCartLabel: function(element, response){
                var self = this;
                const itemStockAmount = response.item.product.stockAmount;
                const itemRealAmount = itemStockAmount - response.item.quantity;
                if (itemRealAmount == 0) {
                    element.toggleClass('add-to-cart-button no-stock-button');
                }
            },
        
            overrideListeners: function () {
                var self = this;
                IdeaCart.listeners.prePersist = function (element) {
                    if (IdeaTheme.addonProducts.isAddingChained) {
                        element.addClass('btn-loading');
                        return;
                    }
                    if (IdeaTheme.addonProducts.isProcessing) {
                        return;
                    }
                    if (element.attr('data-context') === 'detail') {
                        IdeaTheme.checkoutAutoFill.saveFromProductPage();
                    }
                    if (IdeaTheme.addonProducts.shouldChainProducts() && element.attr('data-context') === 'detail') {
                        IdeaTheme.addonProducts.beginCheckout(IdeaTheme.addonProducts.buildCheckoutQueue());
                    }
                    element.addClass('btn-loading');
                };
        
                IdeaCart.listeners.postPersist = function (element, response) {
                    if (!response.success) {
                        IdeaTheme.addonProducts.clearCheckout();
                        element.removeClass('btn-loading');
                        return;
                    }
                    if (IdeaTheme.addonProducts.isChaining && IdeaTheme.addonProducts.pendingProductIds.length && element.attr('data-context') === 'detail') {
                        IdeaTheme.checkoutAutoFill.saveFromProductPage();
                        IdeaTheme.cartLinkedItems.setPendingMainCartItemId(response.item.id);
                        IdeaTheme.addonProducts.addPendingChainedProducts(element, response);
                        return;
                    }
                    if (element.attr('data-context') === 'detail') {
                        IdeaTheme.checkoutAutoFill.saveFromProductPage();
                    }
                    element.removeClass('btn-loading');
                    IdeaTheme.addonProducts.clearCheckout();
                    self.updateCartContainer();
                    if (IdeaCart.validContextList.indexOf(element.attr('data-context')) !== -1) {
                        self.showYourCartLabel(element, response);
                        if (response.item.product.stockAmount <= IdeaCart.helpers.getItemTotalQuantity(response.item.product.id)) {
                            self.hideCartButtons(response.item.product.id);
                        }
                        if (element.attr('data-context') === 'detail') {
                            window.location.href = IdeaApp.routing.generate('/sepet');
                            return;
                        }
                        {% if theme.settings.cart_fancybox %}
                            $.fancybox.open({
                                src: IdeaApp.routing.generate('/sepet-detayi'),
                                type: 'ajax'
                            });
                        {% else %}
                            $("body").append('<div class="shopping-information-cart"><div class="shopping-information-cart-inside"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52"><circle cx="26" cy="26" r="25" fill="none"/><path fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/></svg>{{ theme.settings.added_to_cart }}</div></div>');
                            setTimeout(function(){
                                $('.shopping-information-cart').fadeOut(200).remove();
                            },2000);
                        {% endif %}
                    }
                };
                IdeaCart.listeners.postUpdate = function (element, response) {
                    if (!response.success) {
                        return;
                    }
                    if (response.item.product.stockAmount <= IdeaCart.helpers.getItemTotalQuantity(response.item.product.id)) {
                        self.hideCartButtons(response.item.product.id);
                    } else {
                        self.showCartButtons(response.item.product.id);
                    }
                    IdeaTheme.cartLinkedItems.syncLinksFromCart();
                    IdeaTheme.cartLinkedItems.applyCartPageUI();
                    self.updateCartContainer();
                };
        
                IdeaCart.listeners.preRemove = function (element) {
                    element.addClass('btn-loading');
                };
        
                IdeaCart.listeners.postRemove = function (element, response) {
                    element.removeClass('btn-loading');
                    if (!response.success) {
                        return;
                    }
                    if (!IdeaTheme.cartLinkedItems.isCascadeDeleting) {
                        IdeaTheme.cartLinkedItems.removeParent(element.attr('data-id'));
                        self.showCartButtons(element.attr('data-product-id'));
                        IdeaTheme.cartLinkedItems.removeCartRowFromDom(element.attr('data-id'));
                    }
                    IdeaTheme.cartLinkedItems.syncLinksFromCart();
                    IdeaTheme.cartLinkedItems.applyCartPageUI();
                    self.updateCartContainer();
                    if (!IdeaTheme.cartLinkedItems.isCascadeDeleting) {
                        IdeaTheme.cartLinkedItems.refreshCartPageAfterDelete();
                    }
                };

                IdeaCart.listeners.postFlush = function (element, response) {
                    element.removeClass('btn-loading');
                    if (!response.success) {
                        return;
                    }
                    self.showCartButtons(element.attr('data-product-id'));
                    self.updateCartContainer();
                };
            },
        
            eventListener: function(){
                var self = this;
                $(document).on('click', '[data-selector="cart-increase-qty"]', function() {
                    self.cartIncrease($(this));
                });
                $(document).on('click', '[data-selector="cart-decrease-qty"]', function() {
                    self.cartDecrease($(this));
                });
                $(document).on('click','[data-selector="cart-all-delete"]',function() {
                    IdeaCart.flushCartItems($(this),true);
                    IdeaCart.listeners.postFlush = function () {
                        self.updateCartContainer();
                        location.reload(true);
                    };
                });
            }
        },

		initLazyLoad: function () {
			if (typeof lazyload != 'function') {
				return;
			}
			if ($('.tabbed-midblocks-container').length > 0) {
				$( document ).ajaxComplete(function( event, xhr, settings ) {
					if(settings.url == '/tabli-vitrin'){
						lazyload();
					}
				});
			} else {
				lazyload();
			}
		},
		
		footerMenu: function(element) {
			var parentElement = element.parent();
			var containerElement = element.parents('.footer-menu-container');
			if(parentElement.hasClass('active')) {
				containerElement.find('.footer-menu').removeClass('active');
				parentElement.removeClass('active');
			} else {
				containerElement.find('.footer-menu').removeClass('active');
				parentElement.addClass('active');
			}
		},

		eventListener: function () {
			var self = this;
			$(document).on('click', '#scroll-top', function () {
				self.scrollTop();
			});
			$(window).scroll(function () {
				self.scrollToggle($(this));
			});
			$(document).on('click tap', '[data-selector="cart-item-delete"], [data-selector="delete-cart-item"]', function() {
				self.cart.cartItemDelete($(this))
			});
			$(document).on('click tap', '[data-selector="openbox-close"]', function() {
				openBox.reset();
			});
			$(document).on('click tap', '.search > a', function() {
				setTimeout(function(){
                    $('.search-content input').focus();
                }, 100);
			});
			$(document).on('click tap', '[data-menu-type="accordion"] .footer-menu-title', function() {
				self.footerMenu($(this));
			});
		}
	}
})(jQuery, window);

$(function () {
    IdeaTheme.init();
    IdeaTheme.showcaseImageSlider($('.showcase-image'));
    setInterval(function() {
        var showcaseImage = $('.showcase-image:not(.slide-active)');
        if (showcaseImage.length > 0) {
            IdeaTheme.showcaseImageSlider(showcaseImage);
        }
    }, 1000);
});

document.addEventListener('DOMContentLoaded', function() {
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
});