'use strict';

const T = require('../engine/three.module.min.js');
const { Batches } = require('./world-batch.js');
const { groundHeight } = require('./world-layout.js');
const { signTexture } = require('./world-textures.js');
const { roadIceAt } = require('./weather.js');

const iron = '#34444a', edge = '#697e82', amber = '#ffc377', aqua = '#73dccb';
const inactive = '#447777';
const near = (focus, point, reach) => (focus.x - point.x) ** 2 + (focus.z - point.z) ** 2 < reach ** 2;

function board(scene, point, title, label) {
    const root = new T.Group();
    root.name = title + ' · ' + label;
    root.userData.dynamicScenery = true;
    root.position.set(point.x, groundHeight(point.x, point.z), point.z);
    root.rotation.y = point.yaw ?? 0;
    scene.add(root);
    const parts = new Batches(root);
    parts.box(0, .82, 0, .09, 1.64, .10, iron);
    parts.box(0, .055, 0, .28, .11, .24, edge);
    parts.box(0, 1.48, 0, .94, .44, .105, iron);
    parts.box(0, 1.715, .03, .99, .050, .18, edge);
    parts.box(0, 1.245, .03, .94, .031, .14, edge);
    parts.box(0, 1.80, 0, .23, .16, .14, iron);
    parts.flush();

    const lamp = new T.Mesh(new T.BoxGeometry(.18, .086, .151), new T.MeshBasicMaterial({ color: inactive }));
    lamp.name = 'Индикатор дорожного поста';
    lamp.position.set(0, 1.81, .006);
    root.add(lamp);
    if (typeof document !== 'undefined') {
        const w = .88, h = .362, y = 1.49, z = .057;
        const map = signTexture(title, label, '#e3d0ac', '#303e42', w / h);
        const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
        face.position.set(0, y, z);
        root.userData.readableSigns = [{ x: 0, y, z, w, h, angle: 0, text: map.userData.signText }];
        root.add(face);
    }
    return { root, lamp };
}

function grit(scene, road) {
    const layer = new T.Group();
    layer.name = road.name + ' · песчаная смесь';
    layer.visible = false;
    layer.userData.dynamicScenery = true;
    scene.add(layer);
    const batch = new Batches(layer), sin = Math.sin(road.yaw), cos = Math.cos(road.yaw);
    const palette = ['#ad8a61', '#88765c', '#bba27d', '#756752'];
    for (let i = 0; i < 150; i++) {
        const angle = i * 2.3999632, radius = Math.sqrt((i + .5) / 150) * .93;
        const across = Math.cos(angle) * radius * road.across, along = Math.sin(angle) * radius * road.along;
        const x = road.x + across * cos + along * sin, z = road.z - across * sin + along * cos;
        batch.piece('stone', x, groundHeight(x, z) + .018, z, .05 + .021 * (i % 4), .023, .06 + .023 * (i % 3), palette[i % 4], angle);
    }
    batch.flush();
    return layer;
}

function createIceWatchView(scene, depot, posts) {
    if (!scene) return () => {};
    const station = board(scene, depot, 'ДОРОЖНАЯ СЛУЖБА', 'ЛЕДОВЫЙ ДОЗОР');
    const views = posts.map((post, i) => ({ post, ...board(scene, post, 'ПОСТ 0' + (i + 1), post.road.name.toUpperCase()), grit: grit(scene, post.road) }));
    return (weather, focus) => {
        station.root.visible = near(focus, depot, 115);
        for (const { post, root, lamp, grit } of views) {
            const treated = !!(weather.roadTreatments & post.treatment);
            const visible = near(focus, post, 115);
            root.visible = visible;
            grit.visible = visible && treated;
            if (visible) lamp.material.color.set(treated ? aqua : roadIceAt(post.road.x, post.road.z, weather) >= .30 ? amber : inactive);
        }
    };
}

module.exports = { createIceWatchView };
