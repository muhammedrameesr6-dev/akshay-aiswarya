/* ==========================================================================
   Akshay & Aishwarya — app.js
   Countdown engine · Floating audio player · GSAP ScrollTrigger reveals
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 1. Live Countdown Engine                                          */
  /* ------------------------------------------------------------------ */
  var WEDDING_DATE = new Date('2027-01-22T10:00:00+05:30').getTime();
  var heroTimeline;

  var elDays = document.getElementById('cd-days');
  var elHours = document.getElementById('cd-hours');
  var elMins = document.getElementById('cd-mins');
  var elSecs = document.getElementById('cd-secs');

  function pad(n) { return String(n).padStart(2, '0'); }

  function updateCountdown() {
    var now = Date.now();
    var diff = WEDDING_DATE - now;

    if (diff <= 0) {
      elDays.textContent = '00';
      elHours.textContent = '00';
      elMins.textContent = '00';
      elSecs.textContent = '00';
      clearInterval(countdownTimer);
      return;
    }

    var days = Math.floor(diff / (1000 * 60 * 60 * 24));
    var hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    var mins = Math.floor((diff / (1000 * 60)) % 60);
    var secs = Math.floor((diff / 1000) % 60);

    elDays.textContent = pad(days);
    elHours.textContent = pad(hours);
    elMins.textContent = pad(mins);
    elSecs.textContent = pad(secs);
  }

  updateCountdown();
  var countdownTimer = setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------ */
  /* 2. Floating Audio Player                                          */
  /* ------------------------------------------------------------------ */
  var audioToggle = document.getElementById('audioToggle');
  var bgAudio = document.getElementById('bgAudio');
  var isPlaying = false;
  var fadeInterval = null;
  var TARGET_VOLUME = 0.6;

  bgAudio.volume = 0;

  function clearFade() {
    if (fadeInterval) {
      clearInterval(fadeInterval);
      fadeInterval = null;
    }
  }

  function fadeAudio(direction) {
    clearFade();
    var step = 0.05;
    fadeInterval = setInterval(function () {
      if (direction === 'in') {
        bgAudio.volume = Math.min(TARGET_VOLUME, bgAudio.volume + step);
        if (bgAudio.volume >= TARGET_VOLUME) clearFade();
      } else {
        bgAudio.volume = Math.max(0, bgAudio.volume - step);
        if (bgAudio.volume <= 0) {
          bgAudio.pause();
          clearFade();
        }
      }
    }, 80);
  }

  audioToggle.addEventListener('click', function () {
    if (!isPlaying) {
      bgAudio.play().catch(function () {
        /* Autoplay blocked or asset missing — fail silently */
      });
      fadeAudio('in');
      audioToggle.classList.add('playing');
      audioToggle.setAttribute('aria-pressed', 'true');
      audioToggle.setAttribute('aria-label', 'Pause wedding music');
      audioToggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
      isPlaying = true;
    } else {
      fadeAudio('out');
      audioToggle.classList.remove('playing');
      audioToggle.setAttribute('aria-pressed', 'false');
      audioToggle.setAttribute('aria-label', 'Play wedding music');
      audioToggle.innerHTML = '<i class="fa-solid fa-music"></i>';
      isPlaying = false;
    }
  });

  /* ------------------------------------------------------------------ */
  /* 2.5. Invitation Cover Overlay                                     */
  /* ------------------------------------------------------------------ */
  var btnOpenInvitation = document.getElementById('btnOpenInvitation');
  var invitationCover = document.getElementById('invitationCover');

  // Lock body scroll if the cover overlay is active
  if (invitationCover) {
    document.body.style.overflow = 'hidden';
  }

  function openInvitation() {
    if (!invitationCover) return;

    // Fade out and remove the cover
    invitationCover.style.opacity = '0';
    invitationCover.style.pointerEvents = 'none';

    // Enable scroll on body
    document.body.style.overflow = '';

    // Play GSAP hero entrance if available
    if (heroTimeline) {
      heroTimeline.play();
    }

    // Play wedding music automatically on open
    if (!isPlaying) {
      bgAudio.play().catch(function () {
        /* Autoplay blocked or asset missing — fail silently */
      });
      fadeAudio('in');
      audioToggle.classList.add('playing');
      audioToggle.setAttribute('aria-pressed', 'true');
      audioToggle.setAttribute('aria-label', 'Pause wedding music');
      audioToggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
      isPlaying = true;
    }

    // Completely remove element from DOM after transition
    setTimeout(function () {
      invitationCover.remove();
    }, 800);
  }

  if (btnOpenInvitation) {
    btnOpenInvitation.addEventListener('click', openInvitation);
  }

  /* ------------------------------------------------------------------ */
  /* 3. GSAP ScrollTrigger Reveal Sequences                             */
  /* ------------------------------------------------------------------ */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance — plays once opened
    heroTimeline = gsap.timeline({ paused: true, defaults: { ease: 'power2.out', duration: 0.9 } })
      .to('.hero [data-reveal]', {
        y: 0,
        opacity: 1,
        stagger: 0.15
      });

    // If no cover, play immediately
    if (!document.getElementById('invitationCover')) {
      heroTimeline.play();
    }

    // Generic single reveals
    gsap.utils.toArray('main [data-reveal], .ashirwad [data-reveal]').forEach(function (el) {
      gsap.to(el, {
        y: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    // Staggered group reveals (family panels, event cards, gallery frames)
    var staggerGroups = {};
    gsap.utils.toArray('[data-reveal-stagger]').forEach(function (el) {
      var parent = el.closest('section');
      var key = parent ? parent.id || parent.className : 'default';
      if (!staggerGroups[key]) staggerGroups[key] = [];
      staggerGroups[key].push(el);
    });

    Object.keys(staggerGroups).forEach(function (key) {
      var items = staggerGroups[key];
      gsap.to(items, {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: items[0],
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      });
    });
  } else {
    // Fallback: reveal everything immediately if GSAP fails to load
    document.querySelectorAll('[data-reveal], [data-reveal-stagger]').forEach(function (el) {
      el.style.opacity = 1;
      el.style.transform = 'none';
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. WhatsApp RSVP Form                                             */
  /* ------------------------------------------------------------------ */
  var rsvpForm = document.getElementById('rsvpForm');
  if (rsvpForm) {
    rsvpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = document.getElementById('rsvpName');
      var guestsInput = document.getElementById('rsvpGuests');
      var wishInput = document.getElementById('rsvpWish');
      var attendanceInput = rsvpForm.querySelector('input[name="attendance"]:checked');

      var guestName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Guest';
      var guestCount = guestsInput ? guestsInput.value : '1';
      var status = attendanceInput ? attendanceInput.value : 'Joyfully Attending';
      var wish = wishInput && wishInput.value.trim() ? wishInput.value.trim() : '';

      var message =
        'Hello! RSVP for Akshay & Aishwarya\'s Wedding (22nd January 2027):\n' +
        'Name: ' + guestName + '\n' +
        'Status: ' + status + '\n' +
        'Guests: ' + guestCount;

      if (wish) {
        message += '\nWishes: ' + wish;
      }

      var url = 'https://wa.me/919744177235?text=' + encodeURIComponent(message);
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Gallery Sliding Carousel                                       */
  /* ------------------------------------------------------------------ */
  var carousel = document.getElementById('galleryCarousel');
  var track = document.getElementById('carouselTrack');
  var prevBtn = document.getElementById('carouselPrev');
  var nextBtn = document.getElementById('carouselNext');
  var dotsContainer = document.getElementById('carouselDots');

  if (carousel && track) {
    var slides = track.querySelectorAll('.carousel-slide');
    var total = slides.length;
    var currentIndex = 0;
    var autoTimer = null;
    var touchStartX = 0;

    function goToSlide(idx) {
      currentIndex = (idx + total) % total;
      track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';
      if (dotsContainer) {
        var dots = dotsContainer.querySelectorAll('.carousel-dot');
        dots.forEach(function (dot, i) {
          dot.classList.toggle('active', i === currentIndex);
          dot.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
        });
      }
    }

    if (dotsContainer) {
      for (var i = 0; i < total; i++) {
        (function (index) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot' + (index === 0 ? ' active' : '');
          dot.setAttribute('aria-label', 'Go to photo ' + (index + 1));
          dot.addEventListener('click', function () {
            goToSlide(index);
            restartAuto();
          });
          dotsContainer.appendChild(dot);
        })(i);
      }
    }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(function () {
        goToSlide(currentIndex + 1);
      }, 4500);
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function restartAuto() {
      stopAuto();
      startAuto();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1);
        restartAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1);
        restartAuto();
      });
    }

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);

    carousel.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
      stopAuto();
    }, { passive: true });

    carousel.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 40) {
        goToSlide(diff < 0 ? currentIndex + 1 : currentIndex - 1);
      }
      startAuto();
    }, { passive: true });

    goToSlide(0);
    startAuto();
  }
})();