"use strict";
const local_assets_js_1 = require("./local-assets.js");
exports.loadClip = async function(ctx,clips,name) {
        let pending = clips.get(name);
        if (!pending) {
            pending = name === 'dk-metal-theme'
                ? Promise.resolve().then(() => require('./venues-music.js').createMetalTheme(ctx, 'radio'))
                : (0, local_assets_js_1.decodeAudioAsset)(ctx, 'audio/' + name + (name.startsWith('canal-weather-') || name.startsWith('dispatch-yard-') || ['fm-vodosbros', 'shift-siding', 'canal-lost-keys'].includes(name) ? '.wav' : '.mp3'));
            clips.set(name, pending);
            pending.catch(() => clips.delete(name));
        }
        return pending;
    }
