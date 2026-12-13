"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRadioStation = exports.radioStations = void 0;
exports.stationTrack = stationTrack;
exports.stationBulletin = stationBulletin;
const broadcasts_js_1 = require("./broadcasts.js");
exports.radioStations = { night: 'Северная волна', dispatch: 'Диспетчер 77', district: 'Канальный FM' };
const isRadioStation = (id) => typeof id === 'string' && Object.hasOwn(exports.radioStations, id);
exports.isRadioStation = isRadioStation;
exports.streetBulletins = {
    'canal-lost-keys': 'Канальный FM · Кто потерял ключи в зелёном футляре? Загляните к диспетчеру в депо.',
    'canal-weather-snow': 'Канальный FM · У моста снежная каша. Притормозите перед съездом.',
    'canal-weather-thaw': 'Канальный FM · У нас оттепель. На тротуарах уже лужи.',
    'canal-weather-wind': 'Канальный FM · От канала сегодня так и дует. Поднимайте воротники.',
    'canal-weather-clear': 'Канальный FM · А у станции распогодилось. Снова видно дальний берег.',
    'canal-dedication-house': 'Канальный FM · Для всех, кто живёт в двадцать третьем доме. Мелодия седьмой линии.',
    'canal-dedication-shift': 'Канальный FM · Вы ещё на смене? Тогда эта мелодия для вас. Седьмая линия.',
    'canal-dedication-drivers': 'Канальный FM · Водителям седьмой линии передают привет. Эта мелодия для вас.',
    'dispatch-yard-call': 'Вышка, нужна машина. К северным воротам.',
    'dispatch-yard-reply': 'К северным. Выезжаю.',
    'dispatch-yard-alt-call': 'Вышка, ты в пути? Ждём у северных ворот.',
    'dispatch-yard-alt-reply': 'Да, уже еду. Встречай у северных.'
};
const library = {
    night: ['radio-north', 'radio-ice'],
    dispatch: [],
    district: ['radio-canal', 'radio-ice']
};
const desk = ['fm-weather', 'fm-ledger', 'fm-gauge', 'fm-power', 'fm-heat', 'fm-night', 'fm-hockey'];
function stationTrack(id, count) {
    const tracks = library[id];
    return tracks.length ? tracks[count % tracks.length] : null;
}
function stationBulletin(id, slot, news = [], archive = false, city = {}) {
    if (id === 'night')
        return [];
    if (id === 'district') {
        if (slot%5===0 && city.weather) {
            const w=city.weather;
            if(w.season&&w.season!=='winter'&&w.rain>.20)return (0, broadcasts_js_1.nextProgramme)(slot+1,news,archive);
            const outlook=w.snow>.25 ? 'snow' : w.rain>.20 || w.wet>.55 && w.temperature>0 ? 'thaw' : w.wind>.54 ? 'wind' : 'clear';
            return ['canal-weather-'+outlook];
        }
        if (slot%5===1 && !city.depotKeysReturned) return ['canal-lost-keys'];
        return (0, broadcasts_js_1.nextProgramme)(slot, news, archive);
    }
    if (slot % 4 === 0)
        return Array.from(slot % 8 === 0 ? broadcasts_js_1.dispatchCalls.a : broadcasts_js_1.dispatchCalls.b);
    const updates = news.filter(broadcasts_js_1.isProgramme);
    return slot % 3 === 1 && updates.length ? updates : [desk[slot % desk.length]];
}
