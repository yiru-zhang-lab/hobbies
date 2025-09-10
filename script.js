$(function() {
	// 禁用页面缩放
	function disablePageZoom(e) {
		if (e.ctrlKey) {
			if (e.wheelDelta || e.detail) {
				e.returnValue = false;
			}

			if (e.keyCode === 107 ||
				e.keyCode === 109 ||
				e.keyCode === 187 ||
				e.keyCode === 189) {
				e.returnValue = false;
			}
		}
	}

	if (document.addEventListener) {
		document.addEventListener('mousewheel', disablePageZoom, false);
		document.addEventListener('DOMMouseScroll', disablePageZoom, false);
		document.addEventListener('keydown', disablePageZoom, false);
	} else {
		document.attachEvent('onmousewheel', disablePageZoom, false);
		document.attachEvent('onkeydown', disablePageZoom, false);
	}

	// 伪下拉列表
	$.fn.dropdown = function(opt) {
		var options = $.extend({
			click: false,
			selected: false,
			height: 100,
			speed: 300,
			easing: ''
		}, typeof opt === 'object' && opt);

		// 下手列表不使用动画，直接显示/隐藏
		if (!(typeof options.speed === 'number' && options.speed > 0)) {
			options.speed = 1;
		}

		this.each(function() {
			var self = this;

			// 下拉列表显示的标识
			$(this).data('dropdown', 'hidden');

			// 阻止连续点击下手列表时选中
			$(this).css('userSelect', 'none');

			// 使用单击方式触发下拉列表
			if (options.click) {
				$(this).children(':nth-child(1)').click(function() {
					showDropdown.call(self);
				});

				$(document).click(function(e) {
					if (!$.contains(self, e.target) ||
						($.contains(self, e.target) && $(self).data('dropdown') === 'visible')
					) {
						hideDropdown.call(self);
					}
				});
			} else {
				$(this).on({
					mouseenter: function() {
						showDropdown.call(self);
					},
					mouseleave: function() {
						hideDropdown.call(self);
					}
				});
			}

			// 替换下拉列表选中的文字
			if (options.selected) {
				var $text = $(this).children(':nth-child(1)'),
					$dropdownItem = $(this).children(':nth-child(2)').children();

				$dropdownItem.click(function(e) {
					e.preventDefault ? e.preventDefault() : e.returnValue = false;

					$text.text($(this).text());
				});
			}
		});

		// 展开下拉列表
		function showDropdown() {
			$(this).children(':nth-child(2)').stop(true, false).animate({ height: options.height },
				options.speed,
				options.easing || 'swing',
				function() {
					$(this).parent().data('dropdown', 'visible');
				}
			);
		}

		// 收起下拉列表
		function hideDropdown() {
			$(this).children(':nth-child(2)').stop(true, false).animate({ height: 0 },
				options.speed,
				options.easing || 'swing',
				function() {
					$(this).parent().data('dropdown', 'hidden');
				}
			);
		}
	};

	// 判断元素是否在浏览器视口中
	$.fn.isInViewport = function(callback, notCallback) {
		var $this = $(this);

		$(window).on('DOMContentLoaded scroll load', function() {
			setTimeout(function() {
				$this.each(function() {
					var elemTopToWindowTop = $(this).offset().top - $(window).scrollTop(),
						elembottomToWindowTop = $(this).offset().top + $(this).outerHeight(true) - $(window).scrollTop();

					if (
						(0 <= elemTopToWindowTop && elemTopToWindowTop < $(window).height()) ||
						(0 <= elembottomToWindowTop && elembottomToWindowTop < $(window).height()) ||
						(elemTopToWindowTop < 0 && elembottomToWindowTop > $(window).height())
					) {
						if ($(this).attr('in-viewport') === undefined) {
							callback.call(this);
							$(this).attr('in-viewport', '');
						}
					} else {
						if (typeof notCallback === 'function') {
							notCallback.call(this);
							$(this).removeAttr('in-viewport');
						}
					}
				});
			}, 300);
		});
	};

	// 给动画元素添加动画名和动画属性
	var style = document.body.style,
		animationName = typeof style.animationName === 'string' ? 'animationName' : 'WebkitAnimationName',
		animationDelay = typeof style.animationDelay === 'string' ? 'animationDelay' : 'WebkitAnimationDelay',
		animationDuration = typeof style.animationDuration === 'string' ? 'animationDuration' : 'WebkitAnimationDuration';
	
	$.fn.setAnimation = function() {
		$(this).each(function() {
			if ($(this).attr('animation-name')) {
				$(this).css('animationName', $(this).attr('animation-name'));
			}
	
			if ($(this).attr('animation-delay')) {
				$(this).css('animationDelay', $(this).attr('animation-delay') + 'ms');
			}
	
			if ($(this).attr('animation-duration')) {
				$(this).css('animationDuration', $(this).attr('animation-duration') + 'ms');
			}
	
			$(this).css('visibility', 'visible');
		});
	};
});

$(function() {
	/****************************** Common ******************************/
	var isPc = 800 < $(window).width() ? true : false,
		isPad = 480 < $(window).width() && $(window).width() <= 800 ? true : false,
		isMobile = $(window).width() <= 480 ? true : false;

	// 导航
	$('header .menu').click(function() {
		$(this).toggleClass('active');
		$('nav').toggleClass('active');
		$('nav .subnav .box').removeClass('active');
		$('.nav-mask').fadeIn(300);
	});

	$('nav .close, .nav-mask').click(function() {
		$('nav').removeClass('active')
			.find('.subnav .box').removeClass('active').removeClass('top');
		
		$('header .menu').removeClass('active');
		$('.nav-mask').fadeOut(300);
	});

	$('nav .mainnav .item').on(isPc ? 'mouseenter' : 'click',  function() {
		var itemIndex = $(this).index(),
			$subnavBox = $('nav .subnav .box');

		$(this).addClass('active').siblings().removeClass('active');

		$subnavBox.removeClass('top').eq(itemIndex).addClass('active').addClass('top');

		if ($subnavBox.eq(itemIndex).hasClass('fixed')) {
			$subnavBox.eq(itemIndex).siblings().removeClass('active');	
		} else {
			clearTimeout(window.subnavTimer);
			window.subnavTimer = setTimeout(function() {
				$subnavBox.eq(itemIndex).siblings().removeClass('active');
			}, 300);
		}
	});

	// 切换锚点时关闭导航
	$('nav .subnav ul li a').click(function() {
		$('nav .close').trigger('click');
	});

	// 页面滚动时关闭导航
	if (isPc) {
		$(window).scroll(function() {
			$('nav .close').trigger('click');
		});
	}

	// 返回顶部
	$('.to-top').click(function() {
		$('html, body').stop(true, false).animate({
			scrollTop: 0
		});
	});

	$(window).scroll(function() {
		if ($(window).scrollTop() >= $(window).height() * 2) {
			$('.to-top').fadeIn(200);
		} else {
			$('.to-top').fadeOut(200);
		}
	});

	if (!isPc) {
		// 页脚栏目展开 - 移动端
		$('footer .category dl dt').click(function() {
			var $title = $(this),
				$list = $(this).parent(),
				$allList = $('footer .category .column dl');

			if ($list.hasClass('active')) {
				$list.removeClass('active').stop(true, false).animate({
					height: $title.outerHeight()
				}, 300);
			} else {
				$allList.removeClass('active').siblings().stop(true, false).animate({
					height: $title.outerHeight()
				}, 300);

				$list.addClass('active').stop(true, false).animate({
					height: $(this).siblings('dd').length *
						$(this).siblings('dd').outerHeight() +
						$title.outerHeight() + 10
				}, 300);
			}
		});


		// 微信二维码展开
		$('footer .category dl.attention a:first-child').click(function() {
			$('footer .category dl.attention a .qrcode').show();

			$('footer .category dl.attention a .qrcode').click(function(e) {
				e.stopPropagation();
				if (e.target.nodeName === 'DIV') {
					$('footer .category dl.attention a .qrcode').hide();
				}
			});
		});
	}

	// 全局动画
	if (isPc) {
		$('[use-animation]').isInViewport(function() {
			var $this = $(this);

			setTimeout(function() {
				if ($this.attr('animation-name')) {
					$this.setAnimation();
				} else {
					$this.find('[animation-name]').setAnimation();	
				}	
			}, 300);
		});
	}

	/****************************** Index ******************************/
	try {
		var $list = $('.banner-index .list'),
			$btn = $('.banner-index .btn'),
			$ground = $list.clone().addClass('ground'),
			currentIndex = 0,
			bannerVideoPlayer,
			play = function(i) {
				clearTimeout(window.autoplayTimer);

				$list.children('li.active').addClass('noscale');
				$list.children('li').eq(i).addClass('active').siblings().removeClass('active');
				$btn.find('a').eq(i).addClass('active').siblings().removeClass('active');

				if (currentIndex) {
					bannerVideoPlayer.currentTime(0);
					bannerVideoPlayer.pause();

					setTimeout(function() {
						$list.children('li').removeClass('noscale');

						// 自动播放
						window.autoplayTimer = setTimeout(function() {
							currentIndex++;
							currentIndex = currentIndex >= $list.children('li').length ? 0 : currentIndex;
							play(currentIndex);
						}, 5000);
					}, 1000);
				} else {
					$list.children('li').removeClass('noscale');
					bannerVideoPlayer.play();
				}
			};

		$list.before($ground);
		$ground.children('li:not(":last")').remove();

		// 切换按钮
		$btn.find('a').click(function() {
			$(this).addClass('active').siblings().removeClass('active');
			currentIndex = $(this).index();
			play(currentIndex);
		});

		bannerVideoPlayer = videojs('banner-video', {
			controls: false,
			autoplay: true
		});

		bannerVideoPlayer.on('ended', function() {
			play(++currentIndex);
		});
	} catch (e) {}

	try {
		if (isMobile) {
			$('.banner-index-mobile').terseBanner({
				adaptive: true,
				init: function($banner, $item) {
					$item.first().addClass('active').addClass('noscale');
				},
				after: function($banner, $item, currentIndex) {
					console.log(currentIndex);
					$item.removeClass('noscale');
					$item.filter('.active').addClass('noscale');
					$item.eq(currentIndex).addClass('active').siblings().removeClass('active');
				},
			});
		}
	} catch (e) {}

	try {
		var divineVideoPlayer = videojs('divine-video', {
			controls: false
		});

		$('.index-marriage .video .play').click(function() {
			$('.index-marriage .video .video-js').show();
			divineVideoPlayer.play();
			divineVideoPlayer.on('ended', function() {
				$('.index-marriage .video .video-js').fadeOut();
			});
		});
	} catch (e) {}

	$('.index-devil .figure, .index-marriage .figure').isInViewport(function() {
		var $this = $(this);
		setTimeout(function() {
			$this.addClass('active');
		}, 800);
	});


	/****************************** 主题系列 ******************************/
	var str = 'laurapearl', letter = '';
	for (var i = 0; i < str.length; i++) {
		letter += '<em>' + str.charAt(i) + '</em>';
	}

	$('.topic-laura ul li span').each(function() {
		$(this).after('<div class="letter">' + letter + '</div>');
	});

	if (!isMobile && $('canvas').length) {
		try {
			var WIDTH,
				HEIGHT,
				canvas,
				con,
				g,
				pxs = new Array(),
				rint = 30,
				rint2 = 55;

			$(document).ready(function() {
				setTimeout(function() {
					WIDTH = $(document).width();
					HEIGHT = $(document).height() - 80;
					canvas = document.getElementById('firefly');
					$(canvas).attr('width', WIDTH).attr('height', HEIGHT);
					con = canvas.getContext('2d');
					for (var i = 0; i < 150; i++) {
						pxs[i] = new Circle();
						pxs[i].reset();
					}
					setInterval(draw, rint);
					setInterval(draw, rint2);
				}, 3000);
			});

			function draw() {
				con.clearRect(0, 0, WIDTH, HEIGHT);
				for (var i = 0; i < pxs.length; i++) {
					pxs[i].fade();
					pxs[i].move();
					pxs[i].draw();
				}
			}

			function Circle() {
				this.s = {
					ttl: 8000,
					xmax: 5,
					ymax: 2,
					rmax: 20,
					rt: 1,
					xdef: 960,
					ydef: 540,
					xdrift: 4,
					ydrift: 4,
					random: true,
					blink: true
				};

				this.reset = function() {
					this.x = (this.s.random ? WIDTH * Math.random() : this.s.xdef);
					this.y = (this.s.random ? HEIGHT * Math.random() : this.s.ydef);
					this.r = ((this.s.rmax - 1) * Math.random()) + 1;
					this.dx = (Math.random() * this.s.xmax) * (Math.random() < .5 ? -1 : 1);
					this.dy = (Math.random() * this.s.ymax) * (Math.random() < .5 ? -1 : 1);
					this.hl = (this.s.ttl / rint) * (this.r / this.s.rmax);
					this.rt = Math.random() * this.hl;
					this.s.rt = Math.random() + 1;
					this.stop = Math.random() * .2 + .4;
					this.s.xdrift *= Math.random() * (Math.random() < .5 ? -1 : 1);
					this.s.ydrift *= Math.random() * (Math.random() < .5 ? -1 : 1);
				};

				this.fade = function() {
					this.rt += this.s.rt;
				};

				this.draw = function() {
					if (this.s.blink && (this.rt <= 0 || this.rt >= this.hl)) this.s.rt = this.s.rt * -1;
					else if (this.rt >= this.hl) this.reset();
					var newo = 1 - (this.rt / this.hl);
					con.beginPath();
					con.arc(this.x, this.y, this.r, 0, Math.PI * 2, true);
					con.closePath();
					var cr = this.r * newo;
					g = con.createRadialGradient(this.x, this.y, 0, this.x, this.y, (cr <= 0 ? 1 : cr));
					g.addColorStop(0.0, 'rgba(238,180,28,' + newo + ')');
					g.addColorStop(this.stop, 'rgba(238,180,28,' + (newo * .2) + ')');
					g.addColorStop(1.0, 'rgba(238,180,28,0)');
					con.fillStyle = g;
					con.fill();
				};

				this.move = function() {
					this.x += (this.rt / this.hl) * this.dx;
					this.y += (this.rt / this.hl) * this.dy;
					if (this.x > WIDTH || this.x < 0) this.dx *= -1;
					if (this.y > HEIGHT || this.y < 0) this.dy *= -1;
				};

				this.getX = function() {
					return this.x;
				};
				this.getY = function() {
					return this.y;
				};
			}
		} catch (e) {}
	}


	/****************************** 产品系列 ******************************/
	$('.product .banner .title h1, .product .banner .title h2, ' + 
		'.product .banner .title p, .product .banner .title span').each(function() {
			if(!$(this).text().trim()) {
				$(this).remove();
			}
		});

	$('.product-detail .text .desc p').each(function() {
		if (!$(this).text().trim()) {
			$(this).remove();
		}
	});
	try {
		var productVideoPlayer = videojs('product-video', {
			controls: false
		});

		$('.product .name .video .play').click(function() {
			$('.product .name .video .video-js').show();
			productVideoPlayer.play();
			productVideoPlayer.on('ended', function() {
				$('.product .name .video .video-js').fadeOut();
			});
		});
	} catch (e) {}

	/****************************** 非凡设计 ******************************/
	try {
		var designerVideoPlayer = videojs('designer-video', {
			controls: false
		});

		$('.designer .video .play').click(function() {
			$('.designer .video .video-js').show();
			designerVideoPlayer.play();
			designerVideoPlayer.on('ended', function() {
				$('.designer .video .video-js').fadeOut();
			});
		});
	} catch (e) {}

	try {
		new Swiper('.designer .chief .works', {
			speed: 800,
			onlyExternal: isPc ? true : false,
			paginationClickable: true,
			pagination: '.designer .chief .works .page'
		});

		new Swiper('.designer .fashion .list', {
			speed: 800,
			slidesPerView: isMobile ? 1 : isPad ? 2 : 3,
			slidesPerGroup: isMobile ? 1 : isPad ? 2 : 3,
			onlyExternal: isPc ? true : false,
			paginationClickable: true,
			pagination: '.designer .fashion .page'
		});
	} catch (e) {}

	$('.designer .international .text p').each(function() {
		if(!$(this).text().trim()) {
			$(this).remove();
		}
	});
	
	$('.designer .chief .person').hover(function() {
		$(this).siblings('.person-intro').addClass('active');
		$(this).siblings('.person-intro').stop(true, false).animate({
			height: parseInt($(this).siblings('.person-intro').css('maxHeight'))
		});
	}, function() {
		$(this).siblings('.person-intro').removeClass('active');
		$(this).siblings('.person-intro').stop(true, false).animate({
			height: 0
		});
	});

	$('.designer .chief .person-intro').hover(function() {
		$(this).addClass('active');
		$(this).siblings('.person').addClass('active');
		$(this).stop(true, false).animate({
			height: parseInt($(this).css('maxHeight'))
		});
	}, function() {
		$(this).removeClass('active');
		$(this).siblings('.person').removeClass('active');
		$(this).stop(true, false).animate({
			height: 0
		});
	});



	/****************************** 店铺查询 ******************************/
	// 线上店铺 / 线下店铺切换
	$('.store .title a').click(function() {
		$(this).addClass('active').siblings().removeClass('active');

		$(this)
			.parents('.store')
			.find('.content .item').eq($(this).index())
			.addClass('active').siblings().removeClass('active');
	});

	if (location.hash === '#online') {
		$('.store .title a:last-child').trigger('click');
	}

	// 城市选择
	if (!isMobile) {
		$('.store .address .filter .dropdown').dropdown({
			height: 195,
			speed: 200,
			selected: true,
			click: true,
		});
	}

	try {
		var useMap;

		useMap = function() {
			// 地图坐标切换
			$('.store .map').empty().removeAttr('style');

			var $addressList = $('.store .address .list'),
				map = new BMap.Map('map', {minZoom: 10, maxZoom: 18 }),
				pointData = [],
				markerArr = [],
				labelArr = [],
				hideLabel = function() {
					labelArr.map(function(label) {
						label.hide();
					});
				};

			// 自定义滚动条
			$addressList.mCustomScrollbar({ theme: 'dark' });

			$addressList.find('li').click(function() {
				var marker = markerArr[$(this).index()];

				$(this).addClass('active').siblings().removeClass('active');

				hideLabel();
				marker.getLabel().setStyle({ visibility: 'visible' });
				marker.getLabel().show();
				map.panTo(marker.getPosition());
			});

			$addressList.find('li').each(function() {
				pointData.push({
					coordX: parseFloat($(this).data('point').split(',')[0]),
					coordY: parseFloat($(this).data('point').split(',')[1]),
					label: $(this).find('h3').text().replace(/^(\d+\.)/, '')
				});
			});

			for (var i = 0, len = pointData.length; i < len; i++) {
				var point = new BMap.Point(pointData[i].coordX, pointData[i].coordY),
					marker = new BMap.Marker(point),
					label = new BMap.Label(pointData[i].label, {
						offset: new BMap.Size(-(pointData[i].label.length - 1) * 8.6, -48),
						position: point
					});

				markerArr.push(marker);
				labelArr.push(label);

				marker.setLabel(label);
				map.addOverlay(marker);
				label.hide();
			}

			markerArr.map(function(marker, index) {
				marker.addEventListener('click', function(e) {
					hideLabel();
					this.getLabel().setStyle({ visibility: 'visible' });
					this.getLabel().show();
					$addressList.find('li').eq(index).addClass('active').siblings().removeClass('active');
					$addressList.mCustomScrollbar('scrollTo', -$('.store .address .list li').outerHeight(true) * index);
				});
			});

			map.centerAndZoom(new BMap.Point(pointData[0].coordX, pointData[0].coordY), 14);
			map.enableScrollWheelZoom();
		};

		useMap();
	} catch (e) {}


	/****************************** 客户服务 ******************************/
	$('.service-faq ul li h3').click(function() {
		if ($(this).parent().hasClass('active')) {
			$(this)
				.next('p').stop(true, false).slideUp()
				.parent().removeClass('active');
		} else {
			$(this)
				.next('p').stop(true, false).slideDown()
				.parent().addClass('active')
				.siblings().removeClass('active')
				.find('p').stop(true, false).slideUp();
		}
	});


	/****************************** 品牌故事 ******************************/
	try {
		$('.brand .activity .poster').terseBanner({
			adaptive: !isPc ? true : false,
			auto: 0
		});

		$('.brand .middle ul li p').each(function() {
			if (!$(this).text().trim()) {
				$(this).remove();
			}
		});
	} catch (e) {}


	/****************************** 更多 ******************************/
	try {
		baguetteBox.run('.more-patent .certificate');
	} catch (e) {}


	/****************************** 投资者咨询 ******************************/
	try {
		$('.consult .list').mCustomScrollbar({ theme: 'dark' });
	} catch (e) {}

	if ($('.consult-finace-log .year ul li').length > 4) {
		new Swiper('.consult-finace-log .year', {
			grabCursor: true,
			slidesPerView: isMobile ? 1 : 4,
			prevButton: '.consult-finace-log .year .switch.prev',
			nextButton: '.consult-finace-log .year .switch.next',
			onInit: function(swiper) {
				$('.consult-finace-log .year .switch').show();
			},
			onSlideChangeStart: function(swiper) {
				$('.consult-finace-log ul li').eq(swiper.activeIndex).find('a').click();
			}
		});
	}

	$('.consult-finace-log ul li a').click(function() {
		$(this).parent().addClass('active').siblings().removeClass('active');

		$(this)
			.parents('.tab')
			.find('.content table').eq($(this).parent().index())
			.addClass('active').siblings().removeClass('active');
	});


	/****************************** 联系我们 ******************************/
	$('.contact-service .form dd textarea').on('keyup paste cut', function() {
		var textLength = $(this).val().length;

		$(this).next('span').find('em').text(textLength);

		if (textLength >= 360) {
			$(this).val(function() {
				return $(this).val().substring(0, 360);
			});
		}
	});

	$('.accordion ul li:first .content').show();
	$('.contact-recruit li .top').click(function() {
		if ($(this).parent().hasClass('active')) {
			$(this)
				.next('.content').stop(true, false).slideUp()
				.parent().removeClass('active');
		} else {
			$(this)
				.next('.content').stop(true, false).slideDown()
				.parent().addClass('active')
				.siblings().removeClass('active')
				.find('.content').stop(true, false).slideUp();
		}
	});
});
