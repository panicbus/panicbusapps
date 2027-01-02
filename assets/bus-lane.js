// The footer bus, shared by the home and About pages.
(function () {
  // The bus drives across the lane at an easy pace, waits 7 seconds once it is
  // off the right edge, then drives across again. It starts the first time the
  // lane scrolls into view. Reduced motion leaves it parked.
  var bus = document.getElementById('lane-bus');
  var lane = bus && bus.parentNode;
  if (!bus || !bus.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SPEED = 200;   // pixels per second
  var PAUSE = 7000;  // milliseconds between trips
  var MIN_TRIP = 5000;  // so the trip still takes a while on a narrow phone
  var body = bus.querySelector('.body');
  // Each wheel turns about its own hub; each streak stretches from its right end.
  var wheels = Array.prototype.map.call(bus.querySelectorAll('.wheel'), function (el) {
    var hub = el.querySelector('circle');
    return { el: el, cx: hub.getAttribute('cx'), cy: hub.getAttribute('cy') };
  });
  var streaks = Array.prototype.map.call(bus.querySelectorAll('.streak'), function (el) {
    return { el: el, right: +el.getAttribute('x') + +el.getAttribute('width') };
  });
  var SPIN = 0.6;  // wheel degrees per millisecond (one turn in 0.6s)

  function draw(x, ms) {
    bus.style.transform = 'translateX(' + x.toFixed(2) + 'px)';
    var turn = (ms * SPIN) % 360;
    wheels.forEach(function (w) {
      w.el.setAttribute('transform', 'rotate(' + turn.toFixed(2) + ' ' + w.cx + ' ' + w.cy + ')');
    });
    // Bob 2px up and down every second.
    var bob = -1 + Math.cos(ms / 500 * Math.PI);
    body.setAttribute('transform', 'translate(0 ' + bob.toFixed(2) + ')');
    streaks.forEach(function (s, i) {
      var k = 0.5 - 0.5 * Math.cos((ms + 150 * i) / 400 * Math.PI);  // 0 to 1 and back
      var sx = 0.7 + 0.4 * k;
      s.el.setAttribute('transform', 'translate(' + s.right + ' 0) scale(' + sx.toFixed(3) + ' 1) translate(' + -s.right + ' 0)');
      s.el.setAttribute('opacity', (0.7 + 0.3 * k).toFixed(3));
    });
  }

  function drive() {
    var w = bus.getBoundingClientRect().width;
    var from = -w - 20, to = lane.clientWidth + 20;
    var duration = Math.max(MIN_TRIP, (to - from) / SPEED * 1000);
    var start = null;
    function frame(now) {
      if (start === null) start = now;
      var ms = now - start;
      var t = Math.min(1, ms / duration);
      draw(from + (to - from) * t, ms);
      if (t < 1) requestAnimationFrame(frame);
      else setTimeout(drive, PAUSE);
    }
    requestAnimationFrame(frame);
  }
  var seen = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { seen.disconnect(); drive(); }
  });
  seen.observe(lane);
})();
