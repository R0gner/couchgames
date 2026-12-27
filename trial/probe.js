/*
 * The second game of the trial: says what a game in a frame can do on this device. It runs in a frame without an origin of
 * its own (sandbox), so for the browser it is as foreign as a game from another domain. That is why it is a classic script:
 * a module could not be loaded there. In the page around it the same file only gives couchBench, to compare both.
 */
(function () {
  'use strict';
  /** Draws the same everywhere and says how evenly the pictures came */
  function bench(ms) {
    return new Promise(function (done) {
      var c = document.createElement('canvas'), g = c.getContext('2d'), times = [], first = 0, last = 0;
      c.width = 1280; c.height = 720;
      c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:5';
      document.body.appendChild(c);
      requestAnimationFrame(function draw(t) {
        if (!first) first = t; else times.push(t - last);
        last = t;
        g.fillStyle = '#37123f';
        g.fillRect(0, 0, 1280, 720);
        for (var i = 0; i < 900; i++) {
          g.fillStyle = 'hsl(' + ((i * 7) % 360) + ',70%,60%)';
          g.beginPath();
          g.arc(640 + Math.sin(t / 700 + i) * (i % 600), 360 + Math.cos(t / 900 + i * 2) * (i % 340), 9, 0, 7);
          g.fill();
        }
        if (t - first < ms) { requestAnimationFrame(draw); return; }
        c.remove();
        times.sort(function (a, b) { return a - b; });
        var usual = times[times.length >> 1] || 0;
        done({ fps: Math.round((times.length * 1000) / (last - first)), slow: Math.round(times[Math.floor(times.length * 0.95)] || 0), missed: times.filter(function (x) { return x > usual * 1.6; }).length });
      });
    });
  }
  if (window.parent === window) { window.couchBench = bench; return; }

  var words = JSON.parse(document.body.getAttribute('data-words')), opened = Number(document.body.getAttribute('data-opened'));
  var epoch = function () { return performance.timeOrigin + performance.now(); };
  var tell = function (what) { what.trial = 'probe'; window.parent.postMessage(what, '*'); };
  var root = document.getElementById('probe'), rows = {};
  ['sound', 'touch', 'keys', 'pads', 'rest'].forEach(function (id) {
    var p = document.createElement('p'), name = document.createElement('b'), value = document.createElement('span');
    name.textContent = words[id];
    value.textContent = words.none;
    p.appendChild(name); p.appendChild(value); root.appendChild(p);
    rows[id] = value;
  });

  // ---- sound: right away if the browser lets us, otherwise with the first touch
  var Audio = window.AudioContext || window.webkitAudioContext, audio = Audio ? new Audio() : null, sounding = false, touched = 0, begun = 0;
  /** What the device says about its own delay. Bluetooth is often not in it. */
  var delay = function () { return (audio.outputLatency || audio.baseLatency || 0) * 1000; };
  function note(at, high, long) {
    var o = audio.createOscillator(), v = audio.createGain();
    o.frequency.value = high;
    o.type = 'triangle';
    v.gain.setValueAtTime(0.0001, at);
    v.gain.exponentialRampToValueAtTime(0.25, at + 0.01);
    v.gain.exponentialRampToValueAtTime(0.0001, at + long);
    o.connect(v); v.connect(audio.destination);
    o.start(at); o.stop(at + long);
  }
  var TUNE = [523, 659, 784, 1047, 784, 659], next = 0;
  function play() {
    if (sounding || !audio || audio.state !== 'running') return;
    sounding = true;
    var auto = !touched, from = auto ? opened : touched;
    begun = audio.currentTime + 0.01;
    var heard = epoch() + 10 + delay();
    setInterval(function () { while (begun + next * 0.28 < audio.currentTime + 0.6) { note(begun + next * 0.28, TUNE[next % TUNE.length], 0.26); next++; } }, 100);
    rows.sound.textContent = auto ? words.soundAuto : words.soundTouched;
    tell({ t: 'sound', auto: auto, ms: Math.round(heard - from), delay: Math.round(delay()) });
  }
  if (audio) {
    audio.onstatechange = play;
    var wake = function () { var r = audio.resume(); if (r) r.then(play, function () { /* not allowed yet */ }); };
    wake();
    setTimeout(function () { if (!sounding) { rows.sound.textContent = words.soundTap; tell({ t: 'mute' }); } }, 1500);
    ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (type) {
      window.addEventListener(type, function (e) { if (!sounding) { touched = performance.timeOrigin + e.timeStamp; wake(); } }, true);
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && audio.state !== 'running') wake(); });
  }

  // ---- fingers, keys, controllers
  var most = 0, rested = epoch(), shaken = false;
  function active() { rested = epoch(); }
  function fingers(e) {
    active();
    if (e.touches.length > most) { most = e.touches.length; rows.touch.textContent = String(most); tell({ t: 'touch', most: most }); }
    if (e.cancelable) e.preventDefault();
  }
  document.addEventListener('touchstart', fingers, { passive: false });
  document.addEventListener('touchmove', fingers, { passive: false });
  document.addEventListener('touchend', function () {
    if (shaken || !navigator.vibrate) return;
    shaken = true;
    tell({ t: 'vibrate', ok: navigator.vibrate(60) });
  });
  var clicked = false, keyed = false;
  window.addEventListener('pointerdown', function () { clicked = true; active(); }, true);
  window.addEventListener('keydown', function (e) {
    active();
    rows.keys.textContent = e.code;
    if (e.code === 'Escape') { tell({ t: 'escape' }); return; }
    if (!keyed) { keyed = true; tell({ t: 'keys', clicked: clicked }); }
  });
  var seen = {}, loaded = epoch();
  function pads() {
    var list;
    try { list = Array.prototype.slice.call(navigator.getGamepads()).filter(Boolean); } catch (e) { rows.pads.textContent = e.name; tell({ t: 'noPads', why: e.name }); return; }
    if (list.length) {
      rows.pads.textContent = list.map(function (p) {
        var down = p.buttons.map(function (b, i) { return b.pressed ? i : -1; }).filter(function (i) { return i >= 0; });
        if (down.length || p.axes.some(function (a) { return Math.abs(a) > 0.5; })) active();
        return (p.index + 1) + ': ' + p.id.slice(0, 40) + (down.length ? ' [' + down.join(' ') + ']' : '');
      }).join('\n');
      list.forEach(function (p) {
        if (seen[p.index]) return;
        seen[p.index] = true;
        tell({ t: 'pad', index: p.index, id: p.id.slice(0, 80), mapping: p.mapping, buttons: p.buttons.length, axes: p.axes.length, after: Math.round(epoch() - loaded) });
      });
    }
    requestAnimationFrame(pads);
  }
  pads();
  setInterval(function () {
    var s = Math.floor((epoch() - rested) / 1000);
    rows.rest.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (s && s % 30 === 0) tell({ t: 'rest', s: s });
  }, 1000);

  // ---- what may be used in here
  var here = { storage: 'ok', wake: 'none' };
  try { localStorage.getItem('x'); } catch (e) { here.storage = e.name; }
  var lock = navigator.wakeLock ? navigator.wakeLock.request('screen').then(function (l) { here.wake = 'ok'; return l.release(); }, function (e) { here.wake = e.name; }) : Promise.resolve();
  lock.then(function () { tell({ t: 'here', storage: here.storage, wake: here.wake }); });

  window.addEventListener('message', function (e) {
    if (e.source === window.parent && e.data === 'bench') bench(3000).then(function (r) { tell({ t: 'bench', r: r }); });
  });
  tell({ t: 'open', ms: Math.round(epoch() - opened) });
})();
