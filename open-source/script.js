/* Lost acks in socket.io.
   Replays the results of ack-test.mjs, which ran against the real library (socket.io 4.8.3). */
(function () {
    var MODES = {
        plain: {
            code: 'socket.emit("test", data, (answer) => {\n  // only runs if the server answers\n});',
            cls: 'hung', text: '✗ The callback is never called. No error, nothing. You can\'t tell that the message was lost.'
        },
        timeout: {
            code: 'socket.timeout(1000).emit("test", data, (err, answer) => {\n  if (err) retry();\n});',
            cls: 'resolved', text: '✓ The callback gets an error: socket has been disconnected.'
        },
        ack: {
            code: 'try {\n  const answer = await socket.emitWithAck("test", data);\n} catch (err) {\n  retry();\n}',
            cls: 'resolved', text: '✓ The promise is rejected: socket has been disconnected.'
        },
        both: {
            code: 'try {\n  const answer = await socket.timeout(1000).emitWithAck("test", data);\n} catch (err) {\n  retry();\n}',
            cls: 'resolved', text: '✓ The promise is rejected: socket has been disconnected. It would also be rejected if the server never answered.'
        }
    };
    var mode = 'plain', timer = null;
    var modes = document.getElementById('simModes');
    var status = document.getElementById('simStatus');

    function say(cls, text) { status.className = 'sim-status ' + cls; status.textContent = text; }
    function pick(key) {
        mode = key;
        clearTimeout(timer);
        modes.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === key)); });
        document.getElementById('simCode').textContent = MODES[key].code;
        say('pending', 'Nothing sent yet.');
    }
    modes.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b) pick(b.dataset.mode);
    });
    document.getElementById('simRun').addEventListener('click', function () {
        clearTimeout(timer);
        say('pending', 'Client: sent, waiting for the answer...');
        timer = setTimeout(function () {
            say('pending', 'Server: disconnected before answering...');
            timer = setTimeout(function () { say(MODES[mode].cls, MODES[mode].text); }, 900);
        }, 700);
    });
    pick('plain');
    if (window.hljs) hljs.highlightElement(document.querySelector('.code-viewer code'));
})();
