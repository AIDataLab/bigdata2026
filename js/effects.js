(function () {
    var root = document.documentElement;
    root.className += ' taai-js';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* hero: particle network + extra floating orbs */
    var header = document.getElementById('header_wrap');

    if (header && !reduce) {
        ['taai-orb taai-orb-a', 'taai-orb taai-orb-b'].forEach(function (cls) {
            var orb = document.createElement('span');
            orb.className = cls;
            orb.setAttribute('aria-hidden', 'true');
            header.appendChild(orb);
        });

        var canvas = document.createElement('canvas');
        canvas.className = 'taai-particles';
        canvas.setAttribute('aria-hidden', 'true');
        header.appendChild(canvas);

        var ctx = canvas.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var nodes = [];
        var w = 0;
        var h = 0;

        function resize() {
            w = header.clientWidth;
            h = header.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var count = Math.max(26, Math.min(72, Math.round(w * h / 16000)));
            nodes = [];
            for (var i = 0; i < count; i++) {
                nodes.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.4,
                    r: 0.9 + Math.random() * 1.6
                });
            }
        }

        function draw() {
            ctx.clearRect(0, 0, w, h);

            for (var i = 0; i < nodes.length; i++) {
                var n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > w) n.vx = -n.vx;
                if (n.y < 0 || n.y > h) n.vy = -n.vy;

                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(196, 228, 255, 0.7)';
                ctx.fill();

                for (var j = i + 1; j < nodes.length; j++) {
                    var m = nodes[j];
                    var dx = n.x - m.x;
                    var dy = n.y - m.y;
                    var d2 = dx * dx + dy * dy;
                    if (d2 < 15000) {
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.strokeStyle = 'rgba(170, 214, 255,' + (0.28 * (1 - d2 / 15000)).toFixed(3) + ')';
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            window.requestAnimationFrame(draw);
        }

        resize();
        draw();
        window.addEventListener('resize', resize);
    }

    /* scroll reveal for the content blocks */
    var blocks = document.querySelectorAll('.content-right #main_content > *');
    var i;

    if (!reduce && 'IntersectionObserver' in window && blocks.length) {
        var revealed = false;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('taai-in');
                    io.unobserve(entry.target);
                    revealed = true;
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

        for (i = 0; i < blocks.length; i++) {
            blocks[i].classList.add('taai-reveal');
            if (blocks[i].getBoundingClientRect().top < window.innerHeight) {
                blocks[i].style.transitionDelay = Math.min(i, 8) * 70 + 'ms';
            }
            io.observe(blocks[i]);
        }

        window.setTimeout(function () {
            if (revealed) {
                return;
            }
            for (var k = 0; k < blocks.length; k++) {
                if (blocks[k].getBoundingClientRect().top < window.innerHeight) {
                    blocks[k].classList.add('taai-in');
                }
            }
        }, 3000);
    }

    /* cursor spotlight on the two cards */
    var cards = document.querySelectorAll('.content-left, .content-right #main_content');

    for (i = 0; i < cards.length; i++) {
        (function (card) {
            card.classList.add('taai-spot');
            card.addEventListener('mousemove', function (e) {
                var rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
                card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
            });
        })(cards[i]);
    }

    /* reading progress bar */
    var bar = document.createElement('div');
    bar.className = 'taai-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    function updateProgress() {
        var doc = document.documentElement;
        var max = doc.scrollHeight - doc.clientHeight;
        var ratio = max > 0 ? window.scrollY / max : 0;
        bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, ratio)) + ')';
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
})();
