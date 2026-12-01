/* Hifz Tracker showcase page.
   Both demos call hifz-engine.js, which is the app's own TypeScript bundled for the browser.
   Nothing here re-implements the plan or the checks. */

/* ── Tab switching ── */
document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
        document.querySelectorAll('.tab-content').forEach(function (c) { c.classList.remove('active'); });
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
});

/* ── Make a plan ── */
(function () {
    var H = window.HifzEngine;
    var q = H.getQuran(), today = H.localToday();
    var $ = function (id) { return document.getElementById(id); };
    var GOALS = {
        juz30:   { target: { type: 'juz', juz: [30] }, start: { surah: 114, ayah: 1 }, direction: 'backward' },
        juz2930: { target: { type: 'juz', juz: [29, 30] }, start: { surah: 114, ayah: 1 }, direction: 'backward' },
        kahf:    { target: { type: 'surah', surahs: [18] }, start: { surah: 18, ayah: 1 }, direction: 'forward' },
        baqarah: { target: { type: 'surah', surahs: [2] }, start: { surah: 2, ayah: 1 }, direction: 'forward' },
        quran:   { target: { type: 'quran' }, start: { surah: 114, ayah: 1 }, direction: 'backward' }
    };
    var days = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'];
    var pages = [], pageDays = [], last = 0, dayOf = null;

    H.WEEKDAYS.forEach(function (d) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = H.WEEKDAY_LABEL[d].slice(0, 2); b.title = H.WEEKDAY_LABEL[d];
        b.setAttribute('aria-label', H.WEEKDAY_LABEL[d]);
        b.setAttribute('aria-pressed', String(days.indexOf(d) >= 0));
        b.dataset.day = d;
        b.addEventListener('click', function () {
            var i = days.indexOf(d);
            if (i >= 0 && days.length === 1) return;   // the engine needs at least one day
            if (i >= 0) days.splice(i, 1); else days.push(d);
            marks(); soon();
        });
        $('hzDays').appendChild(b);
    });
    function marks() {
        $('hzDays').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(days.indexOf(b.dataset.day) >= 0)); });
    }
    for (var p = 1; p <= 604; p++) { var c = document.createElement('i'); $('hzMap').appendChild(c); pages.push(c); }
    $('hzTarget').min = H.addDays(today, 1);

    function config() {
        var g = GOALS[$('hzGoal').value], exp = $('hzExp').value, by = $('hzTarget').value;
        return Object.assign(H.defaultConfig(today), g, {
            dailyNewLines: Number($('hzLines').value),
            studyWeekdays: H.WEEKDAYS.filter(function (d) { return days.indexOf(d) >= 0; }),
            experience: exp, pace: H.PACE_BY_EXPERIENCE[exp],
            targetFinishDate: by && by > today ? by : null
        });
    }
    function run() {
        var cfg = config(), input = { config: cfg, q: q, memorized: new Uint8Array(q.count), today: today };
        var f = H.forecast(input);
        $('hzLinesOut').textContent = cfg.dailyNewLines;
        $('hzFinish').textContent = f.completionDate ? H.formatDate(f.completionDate) : 'Over 25 years';
        $('hzStudy').textContent = f.newStudyDays;
        $('hzNow').textContent = f.typicalMinutes;
        $('hzPeak').textContent = f.peakMinutes;

        var alt = $('hzAlt');
        alt.textContent = '';
        function say(text, cls) { var e = document.createElement('p'); e.textContent = text; e.className = cls; alt.appendChild(e); }
        if (cfg.targetFinishDate) {
            say(f.meetsTarget ? 'This plan finishes by your date.' : 'This plan does not finish by your date.', f.meetsTarget ? 'ok' : 'no');
            H.alternatives(input).forEach(function (a) {
                var b = document.createElement('button'), s = a.patch.set;
                var bits = [];
                if (s.dailyNewLines) bits.push(s.dailyNewLines + ' lines a day');
                bits.push('done ' + H.formatDate(a.forecast.completionDate));
                b.type = 'button'; b.textContent = a.label + ': ' + bits.join(', ');
                b.addEventListener('click', function () {
                    var done = H.applyPatch(cfg, a.patch, today);
                    if (!done.ok) return;
                    $('hzLines').value = done.config.dailyNewLines;
                    days = done.config.studyWeekdays.slice(); marks();
                    $('hzTarget').value = done.config.targetFinishDate || '';
                    run();
                });
                alt.appendChild(b);
            });
        }

        dayOf = H.memorizeDays(input);
        pageDays = pages.map(function () { return []; });
        for (var i = 0; i < q.count; i++) if (dayOf[i] !== H.NEVER) pageDays[q.pageOf[i] - 1].push(dayOf[i]);
        last = f.daysToComplete ? f.daysToComplete - 1 : 0;
        $('hzTime').max = Math.max(1, last);
        $('hzTime').value = Math.round(last / 2);
        paint();
    }
    function paint() {
        var d = Number($('hzTime').value), full = 0;
        var all = pages.map(function () { return 0; });
        for (var i = 0; i < q.count; i++) all[q.pageOf[i] - 1]++;
        pages.forEach(function (c, k) {
            var learned = pageDays[k].filter(function (x) { return x <= d; }).length;
            var done = learned === all[k] && learned > 0;
            if (done) full++;
            c.className = done ? 'is-done' : learned ? 'is-part' : pageDays[k].length ? 'is-goal' : '';
        });
        $('hzTimeLbl').textContent = H.formatDate(H.addDays(today, d)) + ': ' + full + (full === 1 ? ' page' : ' pages') + ' memorized';
        $('hzTime').setAttribute('aria-valuetext', $('hzTimeLbl').textContent);
    }
    var waiting = 0;
    function soon() { cancelAnimationFrame(waiting); waiting = requestAnimationFrame(run); }
    ['hzGoal', 'hzLines', 'hzExp', 'hzTarget'].forEach(function (id) { $(id).addEventListener('input', soon); });
    $('hzTime').addEventListener('input', paint);
    run();
})();

/* ── Check the AI ── */
(function () {
    var H = window.HifzEngine;
    var q = H.getQuran(), today = H.localToday(), base = H.defaultConfig(today);
    var ASKED = 'Can I learn 8 lines a day instead?';
    var reply = document.getElementById('hzReply'), result = document.getElementById('hzResult'), box = document.getElementById('hzPresets');

    // the engine's numbers for the change, the same ones the model gets back from its preview tool
    var seen = H.evaluateChange({ base: base, hasPlan: true, patch: { set: { dailyNewLines: 8 } }, units: [], today: today, q: q });
    function answer(message, patch, extra) {
        return Object.assign({ kind: 'propose', message: message, questions: [], patch: patch, markMemorized: null }, extra);
    }
    var PRESETS = [
        ['A good answer', answer('8 lines a day works. You would finish on ' + seen.after.completionDate + ' and study about ' + seen.after.typicalMinutes + ' minutes a day.', { set: { dailyNewLines: 8 } })],
        ['Too many lines', answer('Let us go fast.', { set: { dailyNewLines: 600 } })],
        ['A made-up number', answer('Great choice! You will be done in 97 days.', { set: { dailyNewLines: 8 } })],
        ['A made-up field', answer('Done.', { set: { dailyNewLines: 8, skipRevision: true } })],
        ['A date that does not exist', answer('I set a finish date.', { set: { targetFinishDate: '2027-02-31' } })],
        ['Arabic letters', answer('مرحبا! 8 lines a day it is.', { set: { dailyNewLines: 8 } })],
        ['Not JSON', 'Sure! I changed your plan to 8 lines a day.']
    ];
    PRESETS.forEach(function (p, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = p[0];
        b.addEventListener('click', function () { choose(i); });
        box.appendChild(b);
    });
    function choose(i) {
        box.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
        reply.value = typeof PRESETS[i][1] === 'string' ? PRESETS[i][1] : JSON.stringify(PRESETS[i][1], null, 2);
        check();
    }
    function add(tag, text, cls, parent) {
        var e = document.createElement(tag);
        if (text) e.textContent = text;
        if (cls) e.className = cls;
        (parent || result).appendChild(e);
        return e;
    }
    var turn = 0;
    async function check() {
        var mine = ++turn;
        var v = await H.validateOutput(reply.value, H.PlanReplySchema);
        if (mine !== turn) return;
        var why = v.ok ? null : v.error, change = null;
        if (!why) {
            var r = v.value;
            var allowed = H.allowedNumbers([seen.before, seen.after, base, today, ASKED, r.patch, r.markMemorized]);
            var bad = H.unapprovedNumbers([r.message].concat(r.questions).join(' '), allowed);
            if (bad.length) why = 'The message uses numbers that did not come from the engine or the user: ' + bad.join(', ');
            else if (r.patch || r.markMemorized) {
                change = H.evaluateChange({ base: base, hasPlan: true, patch: r.patch, markMemorized: r.markMemorized, units: [], today: today, q: q });
                if (!change.ok) { why = change.errors.join('; '); change = null; }
            }
        }
        result.textContent = '';
        if (why) {
            add('p', '✗ Rejected', 'hz-verdict no');
            add('p', why, 'hz-why');
            add('p', 'The plan stays as it was.', 'hz-dim');
            return;
        }
        add('p', '✓ Passed every check', 'hz-verdict ok');
        add('p', v.value.message, 'hz-say');
        if (!change) { add('p', 'No change to the plan in this answer.', 'hz-dim'); return; }
        var ul = add('ul', '', 'hz-changes');
        change.changes.forEach(function (c) { add('li', c, '', ul); });
        var t = add('table', '', 'hz-table'), head = add('tr', '', '', add('thead', '', '', t)), body = add('tbody', '', '', t);
        ['', 'Now', 'After'].forEach(function (h) { add('th', h, '', head).scope = 'col'; });
        [['Finish date', 'completionDate'], ['Minutes a day', 'typicalMinutes'], ['Busiest day, minutes', 'peakMinutes']].forEach(function (row) {
            var tr = add('tr', '', '', body);
            add('th', row[0], '', tr).scope = 'row';
            ['before', 'after'].forEach(function (k) {
                var n = change[k][row[1]];
                add('td', row[1] === 'completionDate' ? (n ? H.formatDate(n) : 'Over 25 years') : String(n), '', tr);
            });
        });
        add('p', 'In the app nothing changes until you press Accept.', 'hz-dim');
    }
    reply.addEventListener('input', function () {
        box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        check();
    });
    choose(0);
})();

/* ── Source viewer (source.js holds the files, copied as they are from the app) ── */
(function () {
    var codeBlock = document.getElementById('codeBlock');
    function loadCode(key) {
        codeBlock.className = 'language-typescript';
        codeBlock.textContent = HIFZ_SOURCE[key];
        codeBlock.removeAttribute('data-highlighted');
        hljs.highlightElement(codeBlock);
    }
    document.querySelectorAll('.file-tab').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.file-tab').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            loadCode(btn.dataset.file);
        });
    });
    loadCode('engine');
})();
