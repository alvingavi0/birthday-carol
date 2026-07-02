window.requestAnimationFrame =
    window.__requestAnimationFrame ||
        window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        window.oRequestAnimationFrame ||
        window.msRequestAnimationFrame ||
        (function () {
            return function (callback, element) {
                var lastTime = element.__lastTime;
                if (lastTime === undefined) {
                    lastTime = 0;
                }
                var currTime = Date.now();
                var timeToCall = Math.max(1, 33 - (currTime - lastTime));
                window.setTimeout(callback, timeToCall);
                element.__lastTime = currTime + timeToCall;
            };
        })();
window.isDevice = (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(((navigator.userAgent || navigator.vendor || window.opera)).toLowerCase()));
var loaded = false;
var init = function () {
    if (loaded) return;
    loaded = true;
    var mobile = window.isDevice;
    var koef = mobile ? 0.5 : 1;
    var canvas = document.getElementById('heart');
    var ctx = canvas.getContext('2d');
    var width = canvas.width = koef * innerWidth;
    var height = canvas.height = koef * innerHeight;
    var rand = Math.random;
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, width, height);

    var heartPosition = function (rad) {
        return [Math.pow(Math.sin(rad), 3), -(15 * Math.cos(rad) - 5 * Math.cos(2 * rad) - 2 * Math.cos(3 * rad) - Math.cos(4 * rad))];
    };
    var scaleAndTranslate = function (pos, sx, sy, dx, dy) {
        return [dx + pos[0] * sx, dy + pos[1] * sy];
    };

    window.addEventListener('resize', function () {
        width = canvas.width = koef * innerWidth;
        height = canvas.height = koef * innerHeight;
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(0, 0, width, height);
    });

    var traceCount = mobile ? 20 : 50;
    var pointsOrigin = [];
    var i;
    var dr = mobile ? 0.3 : 0.1;
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), 210, 13, 0, 0));
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), 150, 9, 0, 0));
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), 90, 5, 0, 0));
    var heartPointsCount = pointsOrigin.length;

    var targetPoints = [];
    var pulse = function (kx, ky) {
        for (i = 0; i < pointsOrigin.length; i++) {
            targetPoints[i] = [];
            targetPoints[i][0] = kx * pointsOrigin[i][0] + width / 2;
            targetPoints[i][1] = ky * pointsOrigin[i][1] + height / 2;
        }
    };

    var e = [];
    for (i = 0; i < heartPointsCount; i++) {
        var x = rand() * width;
        var y = rand() * height;
        e[i] = {
            vx: 0,
            vy: 0,
            R: 2,
            speed: rand() + 5,
            q: ~~(rand() * heartPointsCount),
            D: 2 * (i % 2) - 1,
            force: 0.2 * rand() + 0.7,
            f: "hsla(0," + ~~(40 * rand() + 60) + "%," + ~~(60 * rand() + 20) + "%,.3)",
            trace: []
        };
        for (var k = 0; k < traceCount; k++) e[i].trace[k] = {x: x, y: y};
    }

    var config = {
        traceK: 0.4,
        timeDelta: 0.01
    };

    var time = 0;
    var loop = function () {
        var n = -Math.cos(time);
        pulse((1 + n) * .5, (1 + n) * .5);
        time += ((Math.sin(time)) < 0 ? 9 : (n > 0.8) ? .2 : 1) * config.timeDelta;
        ctx.fillStyle = "rgba(0,0,0,.1)";
        ctx.fillRect(0, 0, width, height);
        for (i = e.length; i--;) {
            var u = e[i];
            var q = targetPoints[u.q];
            var dx = u.trace[0].x - q[0];
            var dy = u.trace[0].y - q[1];
            var length = Math.sqrt(dx * dx + dy * dy);
            if (10 > length) {
                if (0.95 < rand()) {
                    u.q = ~~(rand() * heartPointsCount);
                }
                else {
                    if (0.99 < rand()) {
                        u.D *= -1;
                    }
                    u.q += u.D;
                    u.q %= heartPointsCount;
                    if (0 > u.q) {
                        u.q += heartPointsCount;
                    }
                }
            }
            u.vx += -dx / length * u.speed;
            u.vy += -dy / length * u.speed;
            u.trace[0].x += u.vx;
            u.trace[0].y += u.vy;
            u.vx *= u.force;
            u.vy *= u.force;
            for (k = 0; k < u.trace.length - 1;) {
                var T = u.trace[k];
                var N = u.trace[++k];
                N.x -= config.traceK * (N.x - T.x);
                N.y -= config.traceK * (N.y - T.y);
            }
            ctx.fillStyle = u.f;
            for (k = 0; k < u.trace.length; k++) {
                ctx.fillRect(u.trace[k].x, u.trace[k].y, 1, 1);
            }
        }

        window.requestAnimationFrame(loop, canvas);
    };
    loop();
};

var s = document.readyState;
if (s === 'complete' || s === 'loaded' || s === 'interactive') {
    init();
    initPageEffects();
}
else {
    document.addEventListener('DOMContentLoaded', function () {
        init();
        initPageEffects();
    }, false);
}

function initPageEffects() {
    if (document.body.classList.contains('loaded')) return;
    document.body.classList.add('loaded');

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.classList.toggle('reduced-motion', reducedMotion);

    initLoader(reducedMotion);
    initGreeting();
    initClock();
    initQuoteRotator();
    initCounters();
    initCompliments();
    initFloatingEmojis();
    initParallaxEffects();
    initSectionReveal();
    initEasterEggs();

    var typedName = document.querySelector('.typed-name');
    if (typedName) {
        var text = typedName.getAttribute('data-text') || typedName.textContent;
        typedName.innerHTML = '';
        text.split('').forEach(function (char, index) {
            var span = document.createElement('span');
            span.textContent = char;
            span.style.transitionDelay = index * 70 + 'ms';
            typedName.appendChild(span);
        });
        requestAnimationFrame(function () {
            typedName.classList.add('is-ready');
        });
    }

    var envelope = document.getElementById('envelope');
    if (envelope) {
        envelope.addEventListener('click', function () {
            envelope.classList.toggle('is-open');
            showToast('💌 The letter is open for you');
            spawnConfetti();
        });
    }

    var music = document.getElementById('birthday-music');
    var playToggle = document.getElementById('playToggle');
    var miniPlayToggle = document.getElementById('miniPlayToggle');
    var prevBtn = document.getElementById('prevBtn');
    var nextBtn = document.getElementById('nextBtn');
    var repeatBtn = document.getElementById('repeatBtn');
    var shuffleBtn = document.getElementById('shuffleBtn');
    var volumeControl = document.getElementById('volumeControl');
    var progressFill = document.getElementById('progressFill');
    var currentTimeEl = document.getElementById('currentTime');
    var totalTimeEl = document.getElementById('totalTime');
    var currentTrackTitle = document.getElementById('currentTrackTitle');
    var currentTrackArtist = document.getElementById('currentTrackArtist');
    var albumCover = document.getElementById('albumCover');
    var miniTitle = document.getElementById('miniTitle');
    var miniArtist = document.getElementById('miniArtist');
    var miniProgress = document.getElementById('miniProgress');
    var miniPlayer = document.getElementById('miniPlayer');
    var lyricsToggle = document.getElementById('lyricsToggle');
    var lyricsPanel = document.getElementById('lyricsPanel');
    var playlistEl = document.getElementById('playlist');
    var musicHeroArt = document.querySelector('.music-hero__art');

    var tracks = [
        {title: 'Happy Birthday (Piano Version)', artist: 'Carol\'s Birthday Mix', duration: '03:24', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', emoji: '🎂'},
        {title: 'Soft Moonlight', artist: 'Romantic Evening', duration: '03:48', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', emoji: '🌙'},
        {title: 'Heartbeat Romance', artist: 'Love & Glow', duration: '04:09', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', emoji: '💖'}
    ];
    var currentTrackIndex = 0;
    var isRepeatEnabled = false;
    var isShuffleEnabled = false;

    function formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        var mins = Math.floor(seconds / 60);
        var secs = Math.floor(seconds % 60);
        return mins + ':' + (secs < 10 ? '0' + secs : secs);
    }

    function setPlaybackState(isPlaying) {
        var label = isPlaying ? '❚❚' : '▶';
        if (playToggle) playToggle.textContent = label;
        if (miniPlayToggle) miniPlayToggle.textContent = label;
        if (musicHeroArt) {
            musicHeroArt.classList.toggle('is-playing', isPlaying);
        }
        if (miniPlayer) {
            miniPlayer.classList.toggle('is-visible', isPlaying || currentTrackIndex >= 0);
        }
    }

    function updateTrackInfo(index) {
        var track = tracks[index] || tracks[0];
        currentTrackIndex = index;
        if (currentTrackTitle) currentTrackTitle.textContent = track.title;
        if (currentTrackArtist) currentTrackArtist.textContent = track.artist;
        if (albumCover) albumCover.textContent = track.emoji;
        if (miniTitle) miniTitle.textContent = track.title;
        if (miniArtist) miniArtist.textContent = track.artist;
        if (currentTimeEl) currentTimeEl.textContent = '0:00';
        if (totalTimeEl) totalTimeEl.textContent = track.duration;
        if (playlistEl) {
            playlistEl.innerHTML = '';
            tracks.forEach(function (item, itemIndex) {
                var card = document.createElement('button');
                card.type = 'button';
                card.className = 'playlist-card' + (itemIndex === index ? ' is-active' : '');
                card.innerHTML = '<span class="playlist-card__meta"><span class="playlist-card__cover">' + item.emoji + '</span><span class="playlist-card__info"><strong>' + item.title + '</strong><span>' + item.artist + '</span></span></span><span class="playlist-card__actions"><span class="playlist-card__duration">' + item.duration + '</span></span>';
                card.addEventListener('click', function () {
                    currentTrackIndex = itemIndex;
                    updateTrackInfo(itemIndex);
                    music.src = trackListItem(itemIndex).src;
                    music.load();
                    if (!music.paused) {
                        music.play().catch(function () {});
                        setPlaybackState(true);
                    }
                    else {
                        setPlaybackState(false);
                    }
                    showToast('🎵 ' + item.title + ' is ready');
                });
                playlistEl.appendChild(card);
            });
        }

        try {
            window.localStorage.setItem('birthday-track-index', String(index));
        }
        catch (error) {}
    }

    function trackListItem(index) {
        return tracks[index] || tracks[0];
    }

    function switchTrack(direction) {
        var nextIndex = currentTrackIndex + direction;
        if (nextIndex < 0) nextIndex = tracks.length - 1;
        if (nextIndex >= tracks.length) nextIndex = 0;
        currentTrackIndex = nextIndex;
        updateTrackInfo(nextIndex);
        music.src = trackListItem(nextIndex).src;
        music.load();
        music.play().catch(function () {});
        setPlaybackState(true);
        showToast('🎶 Now playing ' + trackListItem(nextIndex).title);
    }

    if (music && playToggle) {
        updateTrackInfo(Number(window.localStorage.getItem('birthday-track-index')) || 0);
        music.src = trackListItem(currentTrackIndex).src;
        music.load();

        playToggle.addEventListener('click', function () {
            if (music.paused) {
                music.play().catch(function () {});
                setPlaybackState(true);
                showToast('🎶 Your birthday soundtrack is playing');
            }
            else {
                music.pause();
                setPlaybackState(false);
            }
        });

        if (miniPlayToggle) {
            miniPlayToggle.addEventListener('click', function () {
                playToggle.click();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', function () {
                switchTrack(-1);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', function () {
                switchTrack(1);
            });
        }

        if (repeatBtn) {
            repeatBtn.addEventListener('click', function () {
                isRepeatEnabled = !isRepeatEnabled;
                repeatBtn.classList.toggle('is-active', isRepeatEnabled);
                showToast(isRepeatEnabled ? '🔁 Repeat on' : '🔁 Repeat off');
            });
        }

        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', function () {
                isShuffleEnabled = !isShuffleEnabled;
                shuffleBtn.classList.toggle('is-active', isShuffleEnabled);
                showToast(isShuffleEnabled ? '🔀 Shuffle on' : '🔀 Shuffle off');
            });
        }

        if (volumeControl) {
            volumeControl.addEventListener('input', function () {
                music.volume = parseFloat(volumeControl.value);
            });
        }

        if (lyricsToggle && lyricsPanel) {
            lyricsToggle.addEventListener('click', function () {
                lyricsPanel.classList.toggle('is-open');
                lyricsToggle.textContent = lyricsPanel.classList.contains('is-open') ? 'Hide lyrics ✨' : 'Show lyrics ✨';
            });
        }

        music.addEventListener('play', function () {
            setPlaybackState(true);
        });

        music.addEventListener('pause', function () {
            setPlaybackState(false);
        });

        music.addEventListener('timeupdate', function () {
            if (!music.duration) return;
            var ratio = music.currentTime / music.duration;
            if (progressFill) progressFill.style.width = ratio * 100 + '%';
            if (miniProgress) miniProgress.style.width = ratio * 100 + '%';
            if (currentTimeEl) currentTimeEl.textContent = formatTime(music.currentTime);
        });

        music.addEventListener('loadedmetadata', function () {
            if (totalTimeEl) totalTimeEl.textContent = formatTime(music.duration);
        });

        music.addEventListener('ended', function () {
            if (isRepeatEnabled) {
                music.currentTime = 0;
                music.play().catch(function () {});
                return;
            }
            var nextIndex = currentTrackIndex + 1;
            if (isShuffleEnabled) {
                nextIndex = Math.floor(Math.random() * tracks.length);
                while (nextIndex === currentTrackIndex) {
                    nextIndex = Math.floor(Math.random() * tracks.length);
                }
            }
            if (nextIndex >= tracks.length) nextIndex = 0;
            updateTrackInfo(nextIndex);
            music.src = trackListItem(nextIndex).src;
            music.load();
            music.play().catch(function () {});
            setPlaybackState(true);
        });
    }

    document.querySelectorAll('.gallery-card').forEach(function (card) {
        card.addEventListener('click', function () {
            var lightbox = document.getElementById('lightbox');
            var image = lightbox.querySelector('img');
            image.src = card.getAttribute('data-image');
            image.alt = card.querySelector('figcaption').textContent;
            lightbox.classList.add('is-open');
        });
    });

    var lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.addEventListener('click', function () {
            lightbox.classList.remove('is-open');
            lightbox.querySelector('img').src = '';
        });
    }

    document.querySelectorAll('.glass-card').forEach(function (card) {
        card.classList.add('is-visible');
    });

    document.querySelectorAll('.flip-card').forEach(function (card) {
        card.addEventListener('click', function () {
            card.classList.toggle('is-flipped');
        });
    });

    var cakeScene = document.getElementById('cakeScene');
    if (cakeScene) {
        cakeScene.addEventListener('click', function () {
            cakeScene.classList.add('is-blown');
            showToast('🎂 Make a birthday wish');
            spawnConfetti();
        });
    }

    var giftBox = document.getElementById('giftBox');
    if (giftBox) {
        giftBox.addEventListener('click', function () {
            giftBox.classList.add('is-open');
            showToast('🎁 Don\'t forget your surprise');
            spawnConfetti();
        });
    }

    var cursor = document.getElementById('cursor-dot');
    var cursorLayer = document.querySelector('.cursor-layer');
    var pointerX = window.innerWidth / 2;
    var pointerY = window.innerHeight / 2;

    document.addEventListener('mousemove', function (event) {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (cursor) {
            cursor.style.left = pointerX + 'px';
            cursor.style.top = pointerY + 'px';
        }

        var heart = document.createElement('div');
        heart.className = 'cursor-heart';
        heart.textContent = '♥';
        heart.style.left = pointerX + 8 + 'px';
        heart.style.top = pointerY + 4 + 'px';
        cursorLayer.appendChild(heart);

        var sparkle = document.createElement('div');
        sparkle.className = 'cursor-sparkle';
        sparkle.textContent = '✦';
        sparkle.style.left = pointerX - 14 + 'px';
        sparkle.style.top = pointerY - 10 + 'px';
        cursorLayer.appendChild(sparkle);

        setTimeout(function () {
            if (heart.parentNode) heart.parentNode.removeChild(heart);
        }, 700);
        setTimeout(function () {
            if (sparkle.parentNode) sparkle.parentNode.removeChild(sparkle);
        }, 700);
    });
}

function initLoader(reducedMotion) {
    var loader = document.getElementById('loader');
    var loaderText = document.getElementById('loaderText');
    if (!loader) return;
    if (reducedMotion) {
        loader.classList.add('is-hidden');
        return;
    }
    var steps = ['A Special Surprise...', 'For Someone Truly Amazing', 'Happy Birthday', 'Carol Sure ❤️'];
    var stepIndex = 0;
    var timer = setInterval(function () {
        if (loaderText) loaderText.textContent = steps[stepIndex % steps.length];
        stepIndex++;
    }, 650);
    setTimeout(function () {
        clearInterval(timer);
        loader.classList.add('is-hidden');
        showToast('❤️ Welcome Carol');
    }, 2400);
}

function initGreeting() {
    var target = document.getElementById('greetingText');
    if (!target) return;
    var hour = new Date().getHours();
    var greeting = hour < 12 ? 'Good Morning Carol ☀️' : hour < 18 ? 'Good Afternoon Carol 🌸' : hour < 22 ? 'Good Evening Carol 🌙' : 'Good Night Carol ✨';
    target.textContent = greeting;
}

function initClock() {
    var timeEl = document.getElementById('clockTime');
    var dateEl = document.getElementById('clockDate');
    if (!timeEl || !dateEl) return;
    var update = function () {
        var now = new Date();
        timeEl.textContent = now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        dateEl.textContent = now.toLocaleDateString([], {weekday: 'short', month: 'short', day: 'numeric'});
    };
    update();
    setInterval(update, 1000);
}

function initQuoteRotator() {
    var quoteEl = document.getElementById('quoteText');
    if (!quoteEl) return;
    var quotes = [
        'Every day with you feels like a soft cinematic dream.',
        'Your joy is the kind of light that never goes out.',
        'May this day feel as beautiful as your smile.',
        'A little sparkle, a little grace, and a whole lot of love.'
    ];
    var index = 0;
    var rotate = function () {
        quoteEl.textContent = quotes[index % quotes.length];
        index++;
    };
    rotate();
    setInterval(rotate, 4800);
}

function initCounters() {
    var values = document.querySelectorAll('.stat-value');
    if (!values.length) return;
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var node = entry.target;
            var target = parseInt(node.getAttribute('data-target') || '0', 10);
            var symbol = node.getAttribute('data-symbol') || '';
            var label = node.getAttribute('data-label') || '';
            var current = 0;
            var duration = 1400;
            var start = null;
            function step(timestamp) {
                if (!start) start = timestamp;
                var progress = Math.min((timestamp - start) / duration, 1);
                var eased = 1 - Math.pow(1 - progress, 3);
                current = Math.round(target * eased);
                if (symbol) {
                    node.textContent = symbol;
                }
                else if (label) {
                    node.textContent = label;
                }
                else {
                    node.textContent = current.toLocaleString();
                }
                if (progress < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
            observer.unobserve(node);
        });
    }, {threshold: 0.4});
    values.forEach(function (value) {
        observer.observe(value);
    });
}

function initCompliments() {
    var bubble = document.getElementById('complimentBubble');
    if (!bubble) return;
    var compliments = [
        'You have an incredible smile.',
        'You deserve every happiness.',
        'Today belongs to you.',
        'Keep shining.',
        'Your happiness matters.'
    ];
    var show = function () {
        var index = Math.floor(Math.random() * compliments.length);
        bubble.textContent = compliments[index];
        bubble.classList.add('is-visible');
        setTimeout(function () {
            bubble.classList.remove('is-visible');
        }, 2400);
    };
    show();
    setInterval(show, 15000);
}

function initFloatingEmojis() {
    var layer = document.getElementById('emojiLayer');
    if (!layer) return;
    var emojis = ['❤️', '✨', '🌸', '🦋', '🎀', '🎂'];
    var drop = function () {
        var emoji = document.createElement('span');
        emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        emoji.style.left = Math.random() * 100 + 'vw';
        emoji.style.top = '105vh';
        emoji.style.animationDuration = (4 + Math.random() * 4) + 's';
        layer.appendChild(emoji);
        setTimeout(function () {
            if (emoji.parentNode) emoji.parentNode.removeChild(emoji);
        }, 9000);
    };
    setInterval(drop, 2600);
}

function initParallaxEffects() {
    var elements = document.querySelectorAll('.section-card, .player-card, .gallery-card, .flip-card, .gift-card, .envelope, .gift-box');
    elements.forEach(function (element) {
        element.classList.add('tilt-card');
        element.addEventListener('mousemove', function (event) {
            var rect = element.getBoundingClientRect();
            var x = (event.clientX - rect.left) / rect.width - 0.5;
            var y = (event.clientY - rect.top) / rect.height - 0.5;
            element.style.setProperty('--rotateY', (x * 8).toFixed(2) + 'deg');
            element.style.setProperty('--rotateX', (-y * 8).toFixed(2) + 'deg');
        });
        element.addEventListener('mouseleave', function () {
            element.style.setProperty('--rotateY', '0deg');
            element.style.setProperty('--rotateX', '0deg');
        });
    });

    var glowOrb = document.getElementById('glowOrb');
    document.addEventListener('mousemove', function (event) {
        if (glowOrb) {
            glowOrb.style.left = event.clientX + 'px';
            glowOrb.style.top = event.clientY + 'px';
        }
    });
}

function initSectionReveal() {
    var sections = document.querySelectorAll('.section');
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {threshold: 0.16});

    sections.forEach(function (section) {
        observer.observe(section);
    });
}

function initEasterEggs() {
    var canvas = document.getElementById('heart');
    var confettiLayer = document.getElementById('confettiLayer');
    if (canvas) {
        canvas.addEventListener('dblclick', function () {
            canvas.classList.add('heart-pop');
            setTimeout(function () { canvas.classList.remove('heart-pop'); }, 700);
            spawnConfetti();
            showToast('💖 The heart grew just for you');
        });
    }

    var konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    var index = 0;
    document.addEventListener('keydown', function (event) {
        var key = event.key;
        if (key === konami[index]) {
            index++;
            if (index === konami.length) {
                index = 0;
                showToast('✨ Secret message unlocked');
                spawnConfetti();
                for (var i = 0; i < 20; i++) {
                    setTimeout(function () {
                        spawnConfetti();
                    }, i * 80);
                }
            }
        }
        else {
            index = 0;
        }
        if (key.toLowerCase() === 'h') {
            spawnHeartBurst();
            showToast('💗 Floating hearts for you');
        }
        if (key.toLowerCase() === 'b') {
            spawnConfetti();
            showToast('🎂 Birthday confetti!');
        }
    });
}

function showToast(message) {
    var stack = document.getElementById('toastStack');
    if (!stack) return;
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    stack.appendChild(toast);
    setTimeout(function () {
        toast.remove();
    }, 2600);
}

function spawnConfetti() {
    var container = document.getElementById('confettiLayer');
    if (!container) return;
    var colors = ['#ff6fb4', '#ffd48f', '#d8b7ff', '#ffffff'];
    for (var i = 0; i < 16; i++) {
        var piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 100 + 'vw';
        piece.style.top = '-12px';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.setProperty('--drift-x', (Math.random() * 220 - 110) + 'px');
        piece.style.animationDelay = (Math.random() * 0.15) + 's';
        container.appendChild(piece);
        setTimeout(function () {
            if (piece.parentNode) piece.parentNode.removeChild(piece);
        }, 2800);
    }
}

function spawnHeartBurst() {
    var layer = document.getElementById('emojiLayer');
    if (!layer) return;
    for (var i = 0; i < 10; i++) {
        var heart = document.createElement('span');
        heart.textContent = '❤️';
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.top = '105vh';
        heart.style.animationDuration = (3 + Math.random() * 2) + 's';
        layer.appendChild(heart);
        setTimeout(function () {
            if (heart.parentNode) heart.parentNode.removeChild(heart);
        }, 6000);
    }
}
