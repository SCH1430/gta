const { test } = require('node:test');
const assert = require('node:assert/strict');
const { GameAudio } = require('../game/audio.js');
const { acoustics } = require('../game/culture-sound.js');

function fixture() {
    global.document = { hidden: false, addEventListener() {}, removeEventListener() {} };
    const sources = [], voiceLevels = [];
    const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
    const node = () => ({ gain: param(), frequency: param(), connect() { return this; }, disconnect() {} });
    const ctx = { currentTime: 10, state: 'running', resume: () => Promise.resolve(), createGain: node,
        createBiquadFilter: node, createBuffer: (_c, n) => ({ duration: n / 8000, getChannelData: () => new Float32Array(n) }),
        createBufferSource() {
            const source = { playbackRate: { value: 1 }, connect() { return this; }, disconnect() {}, start() {}, stop() { this.stopped = true; } };
            sources.push(source); return source;
        }
    };
    const audio = new GameAudio();
    audio.ctx = ctx; audio.voiceGain = node(); audio.stationVoiceGain = node(); audio.radioGate = node(); audio.master = node();
    audio.mix = { voice: node(), setVoice(level) { voiceLevels.push(level); } };
    audio.clip = async () => ({ duration: 1 });
    audio.burst = () => {}; audio.tone = () => {};
    const sound = acoustics(), context = { audio }, card = { data: 'gA==' };
    return { audio, sound, context, card, sources, voiceLevels };
}
const flush = () => new Promise(resolve => setImmediate(resolve));

test('a local recording waits for radio and a pending preview, then occupies the shared slot', async () => {
    const f = fixture();
    f.audio.broadcast(['fm-weather'], .8, true);
    await flush();
    assert.equal(f.sources.length, 1);
    assert.equal(f.sound.card(f.context, f.card), true);
    f.audio.dispatchPreview = ['dispatch-yard-call'];
    assert.equal(f.sources.length, 1);
    f.sources[0].onended();
    await flush();
    assert.equal(f.sources.length, 2);
    assert.equal(f.audio.line.preview, true);
    f.sources[1].onended();
    assert.equal(f.sources.length, 3);
    assert.equal(f.audio.isSpeaking, true);
    assert.equal(f.audio.playingSpeech, .52);
    assert.ok(f.voiceLevels.includes(.52));
    f.sources[2].onended();
    assert.equal(f.audio.isSpeaking, false);
});

test('story dialogue interrupts a local recording and wakes a queued radio preview after ending', async () => {
    const f = fixture();
    assert.equal(f.sound.card(f.context, f.card), true);
    f.audio.dispatchPreview = ['dispatch-yard-call'];
    f.audio.voice('clear');
    assert.equal(f.sources[0].stopped, true);
    await flush();
    assert.equal(f.sources.length, 2);
    assert.equal(f.audio.line.foreground, true);
    f.sources[0].onended(); // The old callback must not release the new speech slot.
    assert.equal(f.audio.line.foreground, true);
    f.sources[1].onended();
    await flush();
    assert.equal(f.sources.length, 3);
    assert.equal(f.audio.line.preview, true);
});

test('clearing a queued local recording prevents later playback', async () => {
    const f = fixture();
    f.audio.broadcast(['fm-weather'], .8, true);
    await flush();
    f.sound.card(f.context, f.card);
    f.sound.clear();
    f.sources[0].onended();
    await flush();
    assert.equal(f.sources.length, 1);
    assert.equal(f.audio.isSpeaking, false);
});
