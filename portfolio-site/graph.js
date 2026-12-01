/* "How it all connects": a small force graph of projects, groups and topics.
   No library. The layout is worked out once before it is shown, so nothing moves on its own.
   It only moves again while someone drags a dot. */
(function () {
    var section = document.getElementById('connections');
    if (!section || !window.GRAPH_DATA) return;
    var NS = 'http://www.w3.org/2000/svg';
    var COLORS = { courses: '#7aa2f7', games: '#9ece6a', apps: '#f7768e', scratch: '#ff9e64', more: '#bb9af7' };
    var TOPIC = '#737aa2';
    var box = document.getElementById('graphBox');
    var svg = document.getElementById('graphSvg');
    var info = document.getElementById('graphInfo');
    var legend = document.getElementById('graphLegend');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── nodes and links ── */
    var nodes = [], byId = {}, links = [];
    function node(o) { o.near = {}; o.links = 0; nodes.push(o); byId[o.id] = o; return o; }
    function link(a, b, kind) {
        links.push({ a: a, b: b, kind: kind });
        a.near[b.id] = b.near[a.id] = true;
        a.links++; b.links++;
    }
    GRAPH_DATA.groups.forEach(function (g) { node({ id: 'g:' + g.id, kind: 'group', name: g.name, group: g.id }); });
    GRAPH_DATA.projects.forEach(function (p) {
        var n = node({ id: 'p:' + p.id, kind: 'project', name: p.name, what: p.what, group: p.group, href: '../' + p.id + '/index.html' });
        link(n, byId['g:' + p.group], 'group');
        p.topics.forEach(function (t) {
            link(n, byId['t:' + t] || node({ id: 't:' + t, kind: 'topic', name: t }), 'topic');
        });
    });
    nodes.forEach(function (n) {
        n.r = n.kind === 'group' ? 13 : n.kind === 'project' ? 8 : 3.5 + Math.min(4, n.links * 0.45);
        n.color = n.kind === 'topic' ? TOPIC : COLORS[n.group];
    });

    /* ── layout ── */
    var W = 0, H = 0, small = false;
    function place() {
        // start every time from the same spots, so the picture is the same on each visit
        var k = 0;
        GRAPH_DATA.groups.forEach(function (g, i) {
            var a = -Math.PI / 2 + i * 2 * Math.PI / GRAPH_DATA.groups.length, gn = byId['g:' + g.id];
            gn.x = W / 2 + Math.cos(a) * W * 0.3; gn.y = H / 2 + Math.sin(a) * H * 0.3;
        });
        nodes.forEach(function (n) {
            if (n.kind === 'group') return;
            var c = n.kind === 'project' ? byId['g:' + n.group] : { x: W / 2, y: H / 2 };
            var a = k * 2.39996, d = 20 + 5 * Math.sqrt(k++);
            n.x = c.x + Math.cos(a) * d; n.y = c.y + Math.sin(a) * d;
        });
        for (var i = 0; i < 500; i++) tick(Math.min(W, H) * 0.08 * (1 - i / 500));
        for (i = 0; i < 160; i++) spread();
    }
    /* one step: every pair pushes apart, links pull together, and no dot moves more than "heat" pixels */
    function tick(heat) {
        var i, j, a, b, dx, dy, d, f, k = Math.sqrt(W * H / nodes.length) * 0.82;
        nodes.forEach(function (n) { n.vx = n.vy = 0; });
        for (i = 0; i < nodes.length; i++) {
            a = nodes[i];
            for (j = i + 1; j < nodes.length; j++) {
                b = nodes[j];
                dx = a.x - b.x || 0.01; dy = a.y - b.y || 0.01;
                d = Math.max(5, Math.sqrt(dx * dx + dy * dy));
                f = k * k / d / d;
                a.vx += dx * f; a.vy += dy * f;
                b.vx -= dx * f; b.vy -= dy * f;
            }
        }
        links.forEach(function (l) {
            dx = l.b.x - l.a.x; dy = l.b.y - l.a.y;
            d = Math.sqrt(dx * dx + dy * dy) || 1;
            f = d / k * (l.kind === 'group' ? 1.5 : 0.28);
            l.a.vx += dx * f; l.a.vy += dy * f;
            l.b.vx -= dx * f; l.b.vy -= dy * f;
        });
        nodes.forEach(function (n) {
            n.vx += (W / 2 - n.x) * 2.2 * Math.min(1, H / W) * (small ? 1.6 : 1);
            n.vy += (H / 2 - n.y) * 2.2 * Math.min(1, W / H) * (small ? 1 : 1.6);
            if (n === drag) return;
            d = Math.sqrt(n.vx * n.vx + n.vy * n.vy) || 1;
            f = Math.min(heat, d * 0.08) / d;
            n.x += n.vx * f; n.y += n.vy * f;
            inside(n);
        });
    }
    function inside(n) {
        var x = small ? 22 : 70;
        n.x = Math.max(x, Math.min(W - x, n.x));
        n.y = Math.max(26, Math.min(H - 34, n.y));
    }
    /* push apart dots whose boxes overlap. A box is the dot and its label, or just the dot on phones. */
    function spread() {
        for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
            var a = nodes[i], b = nodes[j];
            var w = small ? 36 : (wide(a) + wide(b)) / 2 + 8, h = small ? 36 : 22 + a.r + b.r;
            var dx = b.x - a.x || 0.01, dy = b.y - a.y || 0.01, ox = w - Math.abs(dx), oy = h - Math.abs(dy);
            if (ox <= 0 || oy <= 0) continue;
            if (ox / w < oy / h) { dx = ox * 0.26 * (dx < 0 ? -1 : 1); a.x -= dx; b.x += dx; }
            else { dy = oy * 0.26 * (dy < 0 ? -1 : 1); a.y -= dy; b.y += dy; }
            inside(a); inside(b);
        }
    }
    function wide(n) { return Math.max(2 * n.r, n.name.length * (n.kind === 'group' ? 7.2 : 5.8)); }

    /* ── drawing ── */
    function el(name, cls, parent) {
        var e = document.createElementNS(NS, name);
        if (cls) e.setAttribute('class', cls);
        parent.appendChild(e);
        return e;
    }
    var gLinks = el('g', 'gr-links', svg), gNodes = el('g', 'gr-nodes', svg);
    links.forEach(function (l) { l.el = el('line', 'gr-link', gLinks); });
    nodes.forEach(function (n, i) {
        n.el = el(n.href || n.kind === 'group' ? 'a' : 'g', 'gr-node gr-' + n.kind, gNodes);
        if (n.href) n.el.setAttribute('href', n.href);
        if (n.kind === 'group') n.el.setAttribute('href', '#' + n.group);
        if (n.kind === 'topic') n.el.setAttribute('role', 'img');
        n.el.setAttribute('aria-label', n.kind === 'topic' ? 'Topic: ' + n.name + ', ' + n.links + (n.links === 1 ? ' project' : ' projects') : n.name);
        n.el.setAttribute('tabindex', i ? '-1' : '0');
        var hit = el('circle', 'gr-hit', n.el); hit.setAttribute('r', Math.max(16, n.r + 6));
        var dot = el('circle', 'gr-dot', n.el); dot.setAttribute('r', n.r); dot.setAttribute('fill', n.color);
        var t = el('text', 'gr-label', n.el); t.textContent = n.name; t.setAttribute('y', n.r + 14);
        n.label = t;
    });
    function draw() {
        links.forEach(function (l) {
            l.el.setAttribute('x1', l.a.x); l.el.setAttribute('y1', l.a.y);
            l.el.setAttribute('x2', l.b.x); l.el.setAttribute('y2', l.b.y);
        });
        nodes.forEach(function (n) { n.el.setAttribute('transform', 'translate(' + n.x.toFixed(1) + ',' + n.y.toFixed(1) + ')'); });
        keepLabelsInside();
    }
    function keepLabelsInside() {
        nodes.forEach(function (n) {
            var half = n.name.length * 3.4;
            n.label.setAttribute('x', Math.max(half + 6 - n.x, Math.min(0, W - 6 - half - n.x)));
        });
    }

    /* ── highlight ── */
    var HINT = 'Hover a dot to see what it connects to. Click a project to open it.';
    var picked = null, groupOn = null;
    function tell(n) {
        info.textContent = '';
        if (!n) { info.textContent = matchMedia('(hover: none)').matches ? 'Tap a dot to see what it connects to. Tap a project again to open it.' : HINT; return; }
        var b = document.createElement('b'); b.textContent = n.name; info.appendChild(b);
        var text = n.what;
        if (n.kind !== 'project') text = n.links + (n.links === 1 ? ' project' : ' projects');
        info.appendChild(document.createTextNode(' ' + text + ' '));
        if (n.href) {
            var a = document.createElement('a'); a.href = n.href; a.textContent = 'Open project'; info.appendChild(a);
        }
    }
    function show(n) {
        svg.classList.toggle('focus', !!(n || groupOn));
        nodes.forEach(function (m) {
            var on = n ? m === n || n.near[m.id] : groupOn && (m.group === groupOn);
            m.el.classList.toggle('on', !!on);
            m.el.classList.toggle('self', m === n);
        });
        links.forEach(function (l) {
            var on = n ? l.a === n || l.b === n : groupOn && l.a.group === groupOn && l.kind === 'group';
            l.el.classList.toggle('on', !!on);
        });
        tell(n);
    }

    /* ── mouse, touch and keyboard ── */
    var drag = null, moved = false, start = null, frame = 0, heat = 0, lastTouch = false;
    function loop() {
        frame = 0;
        tick(heat);
        heat *= drag ? 0.98 : 0.93;
        draw();
        if (drag || heat > 0.1) frame = requestAnimationFrame(loop);
    }
    function point(e) {
        var r = svg.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    nodes.forEach(function (n) {
        n.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !drag) show(n); });
        n.el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !drag) show(picked); });
        n.el.addEventListener('focus', function () { if (n.el.matches(':focus-visible')) show(n); });
        n.el.addEventListener('blur', function () { if (!drag) show(picked); });
        n.el.addEventListener('dragstart', function (e) { e.preventDefault(); });
        n.el.addEventListener('pointerdown', function (e) {
            if (e.button) return;
            drag = n; moved = false; start = point(e); lastTouch = e.pointerType !== 'mouse';
            n.el.setPointerCapture(e.pointerId);
        });
        n.el.addEventListener('pointermove', function (e) {
            if (drag !== n) return;
            var p = point(e);
            if (!moved && Math.hypot(p.x - start.x, p.y - start.y) < 5) return;
            moved = true;
            n.x = Math.max(10, Math.min(W - 10, p.x)); n.y = Math.max(10, Math.min(H - 10, p.y));
            if (reduce) draw();
            else { heat = 5; if (!frame) frame = requestAnimationFrame(loop); }
        });
        function drop() { if (drag === n) drag = null; }
        n.el.addEventListener('pointerup', drop);
        n.el.addEventListener('pointercancel', drop);
        n.el.addEventListener('click', function (e) {
            e.stopPropagation();
            if (moved) { e.preventDefault(); moved = false; return; }
            // touch has no hover, so the first tap shows the connections and the second one opens
            if (n.kind === 'topic' || (lastTouch && e.detail && picked !== n)) {
                e.preventDefault();
                picked = picked === n ? null : n;
                setGroup(null);
                show(picked);
            }
            lastTouch = false;
        });
    });
    svg.addEventListener('click', function () { picked = null; setGroup(null); show(null); });
    svg.addEventListener('keydown', function (e) {
        var i = nodes.findIndex(function (n) { return n.el === document.activeElement; }), j = -1;
        if (i < 0) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % nodes.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + nodes.length) % nodes.length;
        else if (e.key === 'Escape') { picked = null; setGroup(null); show(null); }
        if (j < 0) return;
        e.preventDefault();
        nodes[i].el.setAttribute('tabindex', '-1');
        nodes[j].el.setAttribute('tabindex', '0');
        nodes[j].el.focus();
        show(nodes[j]);
    });

    /* ── legend ── */
    function setGroup(id) {
        groupOn = id;
        legend.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.group === id)); });
    }
    GRAPH_DATA.groups.forEach(function (g) {
        var b = document.createElement('button');
        b.type = 'button'; b.dataset.group = g.id; b.setAttribute('aria-pressed', 'false');
        var i = document.createElement('i'); i.style.background = COLORS[g.id];
        b.appendChild(i); b.appendChild(document.createTextNode(g.name));
        b.addEventListener('click', function () { picked = null; setGroup(groupOn === g.id ? null : g.id); show(null); });
        legend.appendChild(b);
    });

    function size() {
        var w = box.clientWidth, h = svg.clientHeight;
        if (!w || !h || (w === W && h === H)) return;
        W = w; H = h; small = W < 640;
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        svg.classList.toggle('small', small);
        place();
        draw();
    }
    section.hidden = false;
    tell(null);
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(box);
    else window.addEventListener('resize', size);
})();
