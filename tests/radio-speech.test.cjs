const { test } = require('node:test');
const assert = require('node:assert/strict');
const { GameAudio } = require('../game/audio.js');
const { acoustics } = require('../game/culture-sound.js');
const { places } = require('../game/culture-stories.js');

function audioFixture() {
    global.document = { hidden: false, addEventListener() {}, removeEventListener() {} };
    const starts = [], sources = [];
    const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
    const node = () => ({ gain: param(), connect() { return this; }, disconnect() {} });
    const ctx = { currentTime: 10, state: 'running', resume: () => Promise.resolve(),
        createGain: node,
        createBufferSource() { const source = { connect() {}, disconnect() {}, stop() {}, start(at) { starts.push(at); } }; sources.push(source); return source; }
    };
    const audio = new GameAudio();
    audio.ctx = ctx;
    audio.voiceGain = node();
    audio.stationVoiceGain = node();
    audio.radioGate = node();
    audio.mix = { setVoice() {} };
    audio.clip = async () => ({ duration: 1 });
    audio.burst = () => {};
    audio.tone = () => {};
    return { audio, starts, sources };
}
const flush = () => new Promise(resolve => setImmediate(resolve));

test('dispatch words start after the click and preview does not emit bulletins', async () => {
    const { audio, starts, sources } = audioFixture();
    let captions = 0;
    audio.onDistrictBulletin = () => captions++;
    assert.equal(audio.previewDispatch('a'), true);
    await flush();
    assert.equal(starts[0], 10.085);
    sources[0].onended();
    await flush();
    assert.equal(starts.length, 2);
    assert.equal(captions, 0);
    audio.stopDispatchPreview();
    assert.equal(audio.isSpeaking, false);
});

test('recorded station speech uses the shared speech slot and completes only once', async () => {
    const { audio, sources } = audioFixture();
    let completed = 0;
    assert.equal(audio.stationRecording('canal-dedication-house', false, () => completed++), true);
    assert.equal(audio.stationRecording('canal-dedication-shift', false, () => completed++), false);
    await flush();
    audio.cancelStationRecording();
    sources[0].onended();
    assert.equal(completed, 0);
    assert.equal(audio.stationRecording('canal-dedication-house', false, () => completed++), true);
    await flush();
    sources[1].onended();
    assert.equal(completed, 1);
});

test('music request waits for Canal FM and remains pending until its speech finishes', () => {
    const sound = acoustics();
    let calls = 0, complete;
    const audio = { radioEnabled: true, station: 'dispatch', isSpeaking: false,
        ctx: { state: 'running', createBuffer: () => ({ getChannelData: () => new Float32Array(82000) }) },
        stationRecording(id, inCar, callback) { calls++; assert.equal(id, 'canal-dedication-shift'); assert.equal(inCar, true); complete = callback; return true; },
        cancelStationRecording() {}, tone() {} };
    const c = { audio, car: {}, zone: 'street', player: { x: places.market.x, z: places.market.z },
        minutes: 100, sim: { elapsed: 10, tramTime: -1, home: {} }, notify() {}, record() {} };
    const s = { request: { at: 1, who: 'ночной смены' } };
    sound.update(c, s);
    assert.equal(calls, 0);
    audio.station = 'district';
    sound.update(c, s);
    assert.equal(calls, 1);
    assert.ok(s.request);
    audio.ctx.state = 'suspended'; // The follow-up melody need not play in this fixture.
    complete();
    assert.equal(s.request, null);
});
