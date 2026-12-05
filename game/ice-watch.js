'use strict';

const { frozenRoads, roadIceAt, roadTreatmentMask } = require('./weather.js');
const { createIceWatchView } = require('./ice-watch-view.js');

const title = 'Ледовый дозор';
const depot = { x: 16.5, z: -34 };
const posts = [
    { id: 'viaduct', x: 40.3, z: 9.2, yaw: Math.PI / 2, treatment: 1 },
    { id: 'bridge', x: 52, z: 72.2, yaw: -Math.PI / 2, treatment: 2 },
    { id: 'freight', x: 136.7, z: 7.8, yaw: -Math.PI / 2, treatment: 4 },
    { id: 'north', x: -55.9, z: -123, yaw: 0, treatment: 8 }
].map(post => ({ ...post, road: frozenRoads.find(road => road.treatment === post.treatment) }));
const guides = [
    ['Ледовый дозор · трамвайное депо', depot.x, depot.z, 'Дорожная ведомость и запас смеси.'],
    ...posts.map(post => [post.road.name + ' · дорожный пост', post.x, post.z, 'Показания наледи на дороге.'])
];
const shiftAt = calendar => Math.floor((calendar - 360) / 1440);
const near = (player, p, radius = 2.6) => Math.hypot(player.x - p.x, player.z - p.z) < radius;
const treatedCount = mask => posts.filter(post => mask & post.treatment).length;
const available = c => c.zone === 'street' && !c.car && !c.sim.wanted && !c.sim.transition && !c.sim.tramRider?.onboard && Math.abs(c.player.speed) < .45;
const supplies = 2;
const payment = 460;

function createIceWatch(scene) {
    const view = createIceWatchView(scene, depot, posts);
    let card = null;
    const current = calendar => card?.shift === shiftAt(calendar) ? card : null;
    const treatments = calendar => current(calendar)?.treated ?? 0;
    const left = state => supplies - treatedCount(state.treated);

    function actions(c) {
        if (!available(c)) return [];
        const state = current(c.calendarMinutes);
        const here = [];
        if (near(c.player, depot, 3.1))
            here.push({ id: 'depot', label: state && !state.paid && !left(state) ? 'Ледовый дозор · сдать ведомость' : 'Ледовый дозор · дорожная ведомость' });
        for (const post of posts)
            if (near(c.player, post)) here.push({ id: post.id, label: 'Сверить дорожный пост · ' + post.road.name });
        return here;
    }
    function record(c, message) {
        c.record(message);
        c.notify(message);
        c.persist();
    }
    function act(id, c) {
        if (!actions(c).some(action => action.id === id)) return;
        const state = current(c.calendarMinutes), close = { label: 'Закрыть', run() {} };
        if (id === 'depot') {
            if (!state) {
                c.choose(title, [{ label: 'Взять ведомость и два мешка смеси', run() {
                    if (current(c.calendarMinutes)) return;
                    card = { shift: shiftAt(c.calendarMinutes), treated: 0, paid: false };
                    record(c, 'Ледовый дозор · взяли смесь на два участка. Дорожные посты отмечены в атласе.');
                } }, close], 'Дорожная служба выдала смесь на два из четырёх опасных участков. Сверьте показания на постах и выберите, где важнее восстановить сцепление. До 06:00 верните ведомость в депо. Оплата ' + payment + ' ₽.');
                return;
            }
            if (state.paid) {
                c.choose(title, [close], 'Ведомость принята. Смесь защищает выбранные участки до 06:00.');
                return;
            }
            if (!left(state)) {
                c.choose(title, [{ label: 'Передать ведомость дорожному мастеру', run() {
                    if (current(c.calendarMinutes) !== state || state.paid) return;
                    state.paid = true;
                    c.sim.money += payment;
                    record(c, 'Ледовый дозор · ведомость принята. +' + payment + ' ₽.');
                } }, close], 'Посты передали отметки об обработке. Мастер проверил ведомость и готов рассчитаться за смену.');
                return;
            }
            const choices = posts.filter(post => !(state.treated & post.treatment)).map(post => ({
                label: 'Отметить · ' + post.road.name,
                run() { c.addMapPin(post.x, post.z, post.road.name + ' · ледовый дозор'); }
            }));
            c.choose(title, [...choices, close], 'Осталось мешков смеси: ' + left(state) + '. Срок сдачи ведомости — 06:00.');
            return;
        }
        const post = posts.find(entry => entry.id === id);
        const treated = !!(state?.treated & post.treatment);
        const ice = roadIceAt(post.road.x, post.road.z, c.weather);
        const status = treated ? 'Участок обработан. Сцепление улучшено до конца смены.' : ice >= .30 ? 'Пост фиксирует наледь. На этом участке колёса теряют сцепление.' : 'Сейчас сильной наледи нет. Смесь можно рассыпать заранее перед заморозком.';
        const choices = [];
        if (state && !treated && left(state)) choices.push({ label: 'Рассыпать смесь на участке', run() {
            if (current(c.calendarMinutes) !== state || state.treated & post.treatment || !left(state)) return;
            state.treated |= post.treatment;
            c.audio?.effect?.('switch');
            if (!left(state)) c.addMapPin(depot.x, depot.z, 'Ледовый дозор · сдать ведомость');
            record(c, post.road.name + ' · участок обработан. ' + (left(state) ? 'Остался один мешок смеси.' : 'Сдайте ведомость в депо.'));
        } });
        c.choose(post.road.name, [...choices, close], status + (!state ? ' Ведомость выдают у дорожного стенда трамвайного депо.' : ''));
    }
    function agenda(c) {
        const state = current(c.calendarMinutes);
        if (!state || state.paid) return [];
        const goal = left(state) ? 'Обработайте ещё ' + (left(state) === 1 ? 'один участок' : 'два участка') + '. Сверьтесь с ближайшим дорожным постом.' : 'Верните ведомость в трамвайное депо до 06:00.';
        return [{ title, goal }];
    }
    return {
        actions, act, agenda, treatments,
        update(c) { view(c.weather, c.player); },
        preview: view,
        save() { return card && { ...card }; },
        restore(raw) {
            const { shift, treated, paid } = raw ?? {};
            card = Number.isSafeInteger(shift) && shift >= -1 && Number.isInteger(treated) && treated >= 0 && treated <= roadTreatmentMask && treatedCount(treated) <= supplies
                ? { shift, treated, paid: paid === true && treatedCount(treated) === supplies } : null;
        }
    };
}

module.exports = { createIceWatch, guides };
