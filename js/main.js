// F&L Services Autoshop — shared site behavior

document.addEventListener("DOMContentLoaded", function () {
  // Mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      var expanded = nav.classList.contains("open");
      toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
      });
    });
  }

  // Highlight active nav link based on current page
  var current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach(function (link) {
    var href = link.getAttribute("href");
    if (href === current || (current === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Scroll-reveal animations
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("active");
    });
  }

  // Animated number counters
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    var animateCounter = function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var duration = 1400;
      var start = null;

      function step(timestamp) {
        if (!start) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        var value = Math.floor(progress * target);
        el.textContent = value + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      }
      window.requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach(function (el) {
        counterObserver.observe(el);
      });
    } else {
      counters.forEach(animateCounter);
    }
  }

  // Tabs (services filter)
  var tabButtons = document.querySelectorAll(".tab-btn");
  if (tabButtons.length) {
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach(function (b) {
          b.classList.remove("active");
        });
        document.querySelectorAll(".tab-panel").forEach(function (p) {
          p.classList.remove("active");
        });
        btn.classList.add("active");
        var panel = document.querySelector('.tab-panel[data-tab="' + target + '"]');
        if (panel) panel.classList.add("active");
      });
    });
  }

  // Testimonial slider
  var slider = document.querySelector(".testimonial-slider");
  if (slider) {
    var track = slider.querySelector(".testimonial-track");
    var slides = slider.querySelectorAll(".testimonial-slide");
    var dotsWrap = slider.querySelector(".testimonial-dots");
    var prevBtn = slider.querySelector(".testimonial-arrow.prev");
    var nextBtn = slider.querySelector(".testimonial-arrow.next");
    var index = 0;
    var autoplayTimer;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      if (i === 0) dot.classList.add("active");
      dot.setAttribute("aria-label", "Go to testimonial " + (i + 1));
      dot.addEventListener("click", function () {
        goTo(i);
      });
      dotsWrap.appendChild(dot);
    });

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dotsWrap.querySelectorAll("button").forEach(function (d, di) {
        d.classList.toggle("active", di === index);
      });
    }

    function startAutoplay() {
      autoplayTimer = setInterval(function () {
        goTo(index + 1);
      }, 6000);
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); clearInterval(autoplayTimer); startAutoplay(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); clearInterval(autoplayTimer); startAutoplay(); });

    startAutoplay();
  }

  // Flip cards: allow tap-to-flip on touch devices
  document.querySelectorAll(".flip-card").forEach(function (card) {
    card.addEventListener("click", function () {
      card.classList.toggle("flipped");
    });
  });

  // Back-to-top button
  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 500) {
        backToTop.classList.add("show");
      } else {
        backToTop.classList.remove("show");
      }
    });
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Contact form -> opens the user's email client with a pre-filled message
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = form.querySelector("#name").value.trim();
      var email = form.querySelector("#email").value.trim();
      var phone = form.querySelector("#phone").value.trim();
      var service = form.querySelector("#service").value;
      var message = form.querySelector("#message").value.trim();
      var status = document.getElementById("form-status");

      if (!name || !email || !message) {
        status.textContent = "Please fill in your name, email, and message before sending.";
        status.style.display = "block";
        return;
      }

      var subject = encodeURIComponent("Service Inquiry from " + name);
      var body = encodeURIComponent(
        "Name: " + name +
        "\nEmail: " + email +
        "\nPhone: " + phone +
        "\nService Needed: " + service +
        "\n\nMessage:\n" + message
      );

      window.location.href = "mailto:info@flservicesautoshop.com?subject=" + subject + "&body=" + body;

      status.style.color = "#2ecc71";
      status.textContent = "Opening your email app to send this message...";
      status.style.display = "block";
      form.reset();
    });
  }
});
