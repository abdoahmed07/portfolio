/* D0012E showcase page. The three demos are ports of Lab1.py, lab2.py and lab3.py:
   same steps, same counting, written in JavaScript so they run in the browser. */

document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
        document.querySelectorAll('.tab-content').forEach(function (c) { c.classList.remove('active'); });
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
});
// "Try lab N below" opens that lab's demo and scrolls to it
document.querySelectorAll('.lab-try').forEach(function (btn) {
    btn.addEventListener('click', function () {
        var tab = document.querySelector('.tab-btn[data-tab="' + btn.dataset.go + '"]');
        tab.click();
        document.getElementById('demos').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        tab.focus({ preventScroll: true });
    });
});
var $ = function (id) { return document.getElementById(id); };
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function seg(id, on) {
    $(id).querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
            $(id).querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            on(b.dataset.kind);
        });
    });
}
function shuffled(n) {
    var a = [];
    for (var i = 1; i <= n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
}
function fmt(n) { return n.toLocaleString('en-US'); }

/* ── Lab 1: sort_stack, recorded one operation at a time ── */
(function () {
    var N = 8, kind = 'random', steps = [], at = 0, timer = 0;
    function make() {
        if (kind === 'sorted') return [1, 2, 3, 4, 5, 6, 7, 8];   // smallest on top: the worst case
        if (kind === 'reverse') return [8, 7, 6, 5, 4, 3, 2, 1];
        return shuffled(N);
    }
    // The same loop as sort_stack in Lab1.py. Index 0 of each array is the top of the stack.
    function record(values) {
        var U = values.slice(), R = [], x = null, y = null, ops = { push: 0, pop: 0, cmp: 0 }, out = [];
        function snap(msg) { out.push({ U: U.slice(), R: R.slice(), x: x, y: y, ops: Object.assign({}, ops), msg: msg }); }
        snap('Start: the numbers are in U, top first.');
        while (U.length) {
            x = U.shift(); ops.pop++; y = null;
            snap('Pop x = ' + x + ' from U.');
            while (R.length) {
                y = R.shift(); ops.pop++;
                ops.cmp++;
                if (y < x) {
                    U.unshift(y); ops.push++;
                    snap('Pop y = ' + y + ' from R. ' + y + ' < ' + x + ', so it is in the way: push it onto U.');
                } else {
                    R.unshift(y); ops.push++;
                    snap('Pop y = ' + y + ' from R. ' + y + ' < ' + x + ' is false: push it back onto R.');
                    break;
                }
            }
            R.unshift(x); ops.push++;
            var got = x; x = null; y = null;
            snap('Push ' + got + ' onto R.');
        }
        out[out.length - 1].msg = 'Done. R is sorted with the smallest on top.';
        return out;
    }
    function draw() {
        var s = steps[at];
        [['stU', s.U], ['stR', s.R]].forEach(function (p) {
            var el = $(p[0]); el.textContent = '';
            p[1].forEach(function (v) {
                var i = document.createElement('div');
                i.className = 'st-item'; i.textContent = v; i.style.setProperty('--v', Math.round(v / N * 70));
                el.appendChild(i);
            });
        });
        $('stX').textContent = s.x === null ? '·' : s.x;
        $('stY').textContent = s.y === null ? '·' : s.y;
        $('stPush').textContent = s.ops.push; $('stPop').textContent = s.ops.pop; $('stCmp').textContent = s.ops.cmp;
        $('stMsg').textContent = s.msg;
        $('stStep').disabled = at === steps.length - 1;
        $('stPlay').disabled = at === steps.length - 1;
    }
    function stop() { clearInterval(timer); timer = 0; $('stPlay').textContent = 'Play'; }
    function reset() { stop(); steps = record(make()); at = 0; draw(); }
    $('stWorst').textContent = N * (3 * N - 1) / 2;
    $('stStep').addEventListener('click', function () { stop(); if (at < steps.length - 1) { at++; draw(); } });
    $('stPlay').addEventListener('click', function () {
        if (timer) { stop(); return; }
        if (reduce) { at = steps.length - 1; draw(); return; }
        $('stPlay').textContent = 'Pause';
        timer = setInterval(function () { if (at < steps.length - 1) { at++; draw(); } else stop(); }, 380);
    });
    $('stReset').addEventListener('click', reset);
    seg('stInput', function (k) { kind = k; reset(); });
    reset();
})();

/* ── Lab 2: triple_cubic, triple_quadratic and max_subarray ── */
(function () {
    var work = 0;   // inner loop steps, so the two versions can be compared
    function cubic(A, k) {
        if (k < 3) return false;
        if (cubic(A, k - 1)) return true;
        var v = A[k - 1];
        for (var i = 0; i < k - 1; i++) for (var j = 0; j < k - 1; j++) {
            if (i !== j) { work++; if (A[i] + A[j] === v || A[i] + v === A[j]) return true; }
        }
        return false;
    }
    function quadratic(A, k) {
        if (k <= 1) return false;
        if (quadratic(A, k - 1)) return true;
        var v = A[k - 1], p = k - 1;
        while (p > 0 && A[p - 1] > v) { A[p] = A[p - 1]; p--; work++; }
        A[p] = v;
        if (k < 3) return false;
        var lo = 0, hi = k - 1;
        while (lo < hi) {
            work++;
            if (lo === p) lo++;
            else if (hi === p) hi--;
            else {
                var s = A[lo] + A[hi];
                if (s === v) return true;
                if (s < v) lo++; else hi--;
            }
        }
        var j = 0;
        for (var i = 0; i < k; i++) {
            work++;
            if (i === p) continue;
            var target = A[i] + v;
            while (j < k && A[j] < target) { j++; work++; }
            if (j < k && A[j] === target && j !== p && j !== i) return true;
        }
        return false;
    }
    function maxSub(A, lo, hi) {
        if (lo === hi) return [A[lo], A[lo], A[lo], A[lo]];
        var mid = (lo + hi) >> 1, l = maxSub(A, lo, mid), r = maxSub(A, mid + 1, hi);
        var total = l[0] + r[0];
        var prefix = Math.max(l[1], l[0] + r[1]), suffix = Math.max(r[2], r[0] + l[2]);
        return [total, prefix, suffix, Math.max(l[3], r[3], l[2] + r[1])];
    }
    function find(A) {   // which triple, for the message (not part of the lab)
        for (var a = 0; a < A.length; a++) for (var b = a + 1; b < A.length; b++) for (var c = 0; c < A.length; c++)
            if (c !== a && c !== b && A[a] + A[b] === A[c]) return A[a] + ' + ' + A[b] + ' = ' + A[c];
        return '';
    }
    function count(f, A) { work = 0; var r = f(A.slice(), A.length); return [r, work]; }
    function show() {
        var raw = $('trNums').value.split(/[\s,;]+/).filter(Boolean).map(Number);
        var bad = raw.some(function (n) { return !Number.isFinite(n); }), seen = {};
        var dup = raw.some(function (n) { if (seen[n]) return true; seen[n] = 1; return false; });
        if (bad || dup || raw.length > 200) {
            var why = bad ? 'Only numbers, please.' : dup ? 'The lab assumes the numbers are all different.' : 'At most 200 numbers.';
            $('trCubic').textContent = why; $('trQuad').textContent = ''; $('trMax').textContent = '';
            return;
        }
        var c = count(cubic, raw), q = count(quadratic, raw), t = find(raw);
        var say = function (r) { return (r[0] ? 'Yes' + (t ? ': ' + t : '') : 'No triple') + '. ' + fmt(r[1]) + ' steps.'; };
        $('trCubic').textContent = say(c); $('trQuad').textContent = say(q);
        $('trMax').textContent = raw.length ? 'Biggest sum of numbers next to each other: ' + maxSub(raw, 0, raw.length - 1)[3] + '.' : '';
    }
    function grow() {
        var n = Number($('trN').value), A = [];
        for (var i = 0; i < n; i++) A.push(Math.pow(2, i));
        var c = count(cubic, A)[1], q = count(quadratic, A)[1];
        $('trNLbl').textContent = 'Worst case with ' + n + ' numbers (powers of two, no triple):';
        $('trBars').textContent = '';
        [['Θ(n³)', c], ['Θ(n²)', q]].forEach(function (r) {
            var row = document.createElement('div'), a = document.createElement('span'), bar = document.createElement('i'), b = document.createElement('span');
            row.className = 'tr-bar'; a.textContent = r[0]; b.textContent = fmt(r[1]) + ' steps';
            bar.style.width = Math.max(0.3, r[1] / c * 100) + '%';
            row.appendChild(a); row.appendChild(bar); row.appendChild(b);
            $('trBars').appendChild(row);
        });
    }
    $('trNums').addEventListener('input', show);
    $('trPow').addEventListener('click', function () { $('trNums').value = '1, 2, 4, 8, 16, 32, 64, 128, 256, 512'; show(); });
    $('trN').addEventListener('input', grow);
    show(); grow();
})();

/* ── Lab 3: TreeD ── */
(function () {
    var N = 31, NS = 'http://www.w3.org/2000/svg';
    var kind = 'ascending', c = 0.7, keys = [], next = 0, tree, plain, rebuilt = null, added = null;
    function size(n) { return n ? n.size : 0; }
    function node(k) { return { key: k, left: null, right: null, size: 1 }; }
    function inorder(n, out) { if (n) { inorder(n.left, out); out.push(n.key); inorder(n.right, out); } return out; }
    function build(ks, lo, hi) {
        if (lo > hi) return null;
        var mid = (lo + hi) >> 1, n = node(ks[mid]);
        n.left = build(ks, lo, mid - 1); n.right = build(ks, mid + 1, hi); n.size = hi - lo + 1;
        return n;
    }
    function height(n) { return n ? 1 + Math.max(height(n.left), height(n.right)) : 0; }
    // c as a fraction, so the test is exact like in lab3.py (0.7 = 70/100)
    function tooBig(x) { var num = Math.round(c * 100); return size(x.left) * 100 > num * x.size || size(x.right) * 100 > num * x.size; }
    function insertD(key) {
        var n = node(key);
        if (!tree.root) { tree.root = n; return null; }
        var path = [], x = tree.root;
        for (;;) {
            tree.cmp++; x.size++; path.push(x);
            if (key < x.key) { if (!x.left) { x.left = n; break; } x = x.left; }
            else { if (!x.right) { x.right = n; break; } x = x.right; }
        }
        for (var i = 0; i < path.length; i++) {
            if (!tooBig(path[i])) continue;
            var ks = inorder(path[i], []), b = build(ks, 0, ks.length - 1);
            tree.rebuilds++; tree.work += ks.length;
            if (i === 0) tree.root = b;
            else if (path[i - 1].left === path[i]) path[i - 1].left = b; else path[i - 1].right = b;
            return ks;
        }
        return null;
    }
    function insertPlain(key) {
        var n = node(key);
        if (!plain) { plain = n; return; }
        for (var x = plain; ;) {
            if (key < x.key) { if (!x.left) { x.left = n; return; } x = x.left; }
            else { if (!x.right) { x.right = n; return; } x = x.right; }
        }
    }
    function make() {
        if (kind === 'random') return shuffled(N);
        var a = [];
        if (kind === 'zigzag') { for (var lo = 1, hi = N; lo <= hi; ) { a.push(lo++); if (lo <= hi) a.push(hi--); } return a; }
        for (var i = 1; i <= N; i++) a.push(i);
        return a;
    }
    function reset() { keys = make(); next = 0; tree = { root: null, cmp: 0, rebuilds: 0, work: 0 }; plain = null; rebuilt = null; added = null; draw(); }
    function one() {
        if (next >= keys.length) return;
        added = keys[next++];
        rebuilt = insertD(added);
        insertPlain(added);
    }
    function draw() {
        var svg = $('tSvg'), W = svg.clientWidth || 800, H = svg.clientHeight || 320;
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        svg.textContent = '';
        var order = inorder(tree.root, []), h = height(tree.root), pos = {};
        var dx = (W - 30) / Math.max(1, N), dy = Math.min(48, (H - 34) / Math.max(1, h - 1 || 1));
        (function place(n, d) {
            if (!n) return;
            pos[n.key] = { x: 15 + dx * (order.indexOf(n.key) + 0.5) + (W - 30 - dx * order.length) / 2, y: 18 + d * dy };
            place(n.left, d + 1); place(n.right, d + 1);
        })(tree.root, 0);
        var edges = document.createElementNS(NS, 'g'), dots = document.createElementNS(NS, 'g');
        svg.appendChild(edges); svg.appendChild(dots);
        (function walk(n) {
            if (!n) return;
            [n.left, n.right].forEach(function (k) {
                if (!k) return;
                var l = document.createElementNS(NS, 'line');
                l.setAttribute('class', 't-edge');
                l.setAttribute('x1', pos[n.key].x); l.setAttribute('y1', pos[n.key].y);
                l.setAttribute('x2', pos[k.key].x); l.setAttribute('y2', pos[k.key].y);
                edges.appendChild(l);
                walk(k);
            });
            var g = document.createElementNS(NS, 'g'), ci = document.createElementNS(NS, 'circle'), t = document.createElementNS(NS, 'text');
            g.setAttribute('class', 't-node' + (n.key === added ? ' new' : '') + (rebuilt && rebuilt.indexOf(n.key) >= 0 ? ' rebuilt' : ''));
            g.setAttribute('transform', 'translate(' + pos[n.key].x.toFixed(1) + ',' + pos[n.key].y.toFixed(1) + ')');
            ci.setAttribute('r', Math.min(11, dx * 0.42)); t.textContent = n.key;
            g.appendChild(ci); g.appendChild(t); dots.appendChild(g);
        })(tree.root);
        $('tKeys').textContent = next; $('tH').textContent = h; $('tBst').textContent = height(plain);
        $('tReb').textContent = tree.rebuilds; $('tWork').textContent = tree.work;
        $('tNext').disabled = $('tAll').disabled = next >= keys.length;
    }
    $('tNext').addEventListener('click', function () { one(); draw(); });
    $('tAll').addEventListener('click', function () { while (next < keys.length) one(); rebuilt = null; added = null; draw(); });
    $('tReset').addEventListener('click', reset);
    $('tCIn').addEventListener('input', function () { c = Number($('tCIn').value) / 100; $('tC').textContent = c.toFixed(2).replace(/0$/, ''); reset(); });
    seg('trOrder', function (k) { kind = k; reset(); });
    if (window.ResizeObserver) new ResizeObserver(draw).observe($('tSvg'));
    reset();
})();

/* ── Source viewer ── */
(function () {
    var codeBlock = $('codeBlock');
    function loadCode(key) {
        codeBlock.textContent = D0012E_SRC[key];
        codeBlock.removeAttribute('data-highlighted');
        if (window.hljs) hljs.highlightElement(codeBlock);
    }
    document.querySelectorAll('.file-tab').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.file-tab').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            loadCode(btn.dataset.file);
        });
    });
    loadCode('lab1');
})();
