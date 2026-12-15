"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civilians = exports.jobs = void 0;
exports.streetWardrobe = streetWardrobe;
exports.residentCuts = [
    'crop', 'bob', 'curl', 'knot', 'buzz', 'tail', 'part', 'slick', 'curl', 'knot', 'buzz', 'bob', 'fade', 'slick', 'part',
    'knot', 'crop', 'wave', 'fade', 'bob', 'curl', 'tail', 'part', 'slick', 'wave', 'bob', 'buzz', 'curl', 'crop', 'tail',
    'curl' // Courier portrait
];
exports.streetUniform = id => regionalOutfits[id];
exports.addKit = addKit;
exports.jobs = {
    hero: { cut: 'field', kit: 'courier', main: '#26516a', shade: '#162d40', accent: '#f3b758', shirt: '#d3c1a1', pants: '#454e57', scale: 1, build: .16 },
    vendor: { cut: 'quilted', kit: 'repair', main: '#a84356', shade: '#602637', accent: '#f3b779', shirt: '#c7c5b1', pants: '#404052', scale: .939, build: -.42 },
    dispatcher: { cut: 'wool', kit: 'dispatch', main: '#293b56', shade: '#1b293d', accent: '#e4ae55', shirt: '#77726b', pants: '#414b4c', scale: 1.051, build: .68 },
    mechanic: { cut: 'workwear', kit: 'garage', main: '#d6882d', shade: '#873d25', accent: '#f6da8b', shirt: '#3e4f59', pants: '#304651', scale: .995, build: .36 },
    courier: { cut: 'quilted', kit: 'messenger', scarf: '#b63e33', main: '#337695', shade: '#243653', accent: '#f7c475', shirt: '#836e57', pants: '#393d3e', scale: 1.025, build: -.56 }
};
const heroJacket = exports.jobs.hero;
exports.courierCanvas = { body: '#ac622c', reinforcement: '#3a2c23', flap: '#cf7b33', tape: '#f0d6a5' };
exports.courierBackStripes = [
    [[.067, .091, .353], [.098, .122, .384], [.133, .156, .418]],
    [[.109, .133, .353], [.140, .164, .384], [.174, .195, .418]]
];
exports.heroCoats = [
    { name: 'Штормовая куртка', dyes: [heroJacket.main, heroJacket.shade, heroJacket.accent] },
    { name: 'Еловая куртка', dyes: ['#477a72', '#365b53', '#c4c892'] },
    { name: 'Синяя рабочая куртка', dyes: ['#4b627d', '#36475d', '#b7c3ba'] }
];
const rail = { cut: 'waxed', kit: 'rail', gait: 'patrol' }, commuter = { cut: 'wool', kit: 'commuter', gait: 'commuter' };
const polar = { cut: 'quilted', kit: 'polar', gait: 'careful' }, transit = { cut: 'windbreaker', kit: 'transit', gait: 'quick' };
const site = { cut: 'workwear', kit: 'worksite', gait: 'worker', reflective: '#e1e0bf', posture: .035 }, canal = { cut: 'waxed', kit: 'canal', gait: 'worker' };
exports.civilians = [
    { ...rail, main: '#876847', shade: '#504939', accent: '#e8b569', shirt: '#6f6051', pants: '#3f4248', scale: 1.035, build: .36 },
    { ...commuter, scarf: '#ce926e', main: '#526279', shade: '#353e52', accent: '#c08b70', shirt: '#af8971', pants: '#434652', scale: .898, build: -.36, hemOffset: -.045, posture: .025 },
    { ...polar, backpack: true, main: '#4d747e', shade: '#354f57', accent: '#b2c4b5', shirt: '#776a61', pants: '#383f49', scale: 1.056, build: .64, hemOffset: .075, posture: -.07 },
    { ...polar, scarf: '#c4aa91', main: '#725765', shade: '#51404e', accent: '#c5a6a0', shirt: '#a98b8b', pants: '#44494e', scale: .954, build: -.19, hemOffset: -.096, gait: 'commuter' },
    { ...transit, openKnit: true, main: '#456d69', shade: '#344f50', accent: '#b69c76', shirt: '#c8bca5', pants: '#434c59', scale: .992, build: -.53, bootColor: '#a39f89' },
    { ...site, main: '#ac843f', shade: '#674b35', accent: '#dfca85', shirt: '#5a543e', pants: '#424557', scale: 1.071, build: .53 },
    { ...commuter, main: '#686461', shade: '#434342', accent: '#b58956', shirt: '#a58663', pants: '#454446', scale: .967, build: .19, hemOffset: .065, gait: 'careful' },
    { ...transit, main: '#49676e', shade: '#313d52', accent: '#83afa6', shirt: '#5d6b75', pants: '#728184', scale: 1.021, build: -.45, gait: 'courier' },
    { ...canal, main: '#617266', shade: '#455549', accent: '#b8a37f', shirt: '#7b6d61', pants: '#455052', scale: .992, build: .36 },
    { ...polar, main: '#495d72', shade: '#35424f', accent: '#bcb7a6', shirt: '#b2a080', pants: '#454b59', scale: .933, build: .18 },
    { ...site, workJacket: true, main: '#546979', shade: '#394b57', accent: '#bb9875', shirt: '#a76e54', pants: '#52574f', scale: 1.018, build: .77, legEase: .11, hemOffset: -.028 },
    { ...transit, openKnit: true, main: '#784c54', shade: '#573b44', accent: '#c7ad8c', shirt: '#c3b7a2', pants: '#404853', scale: 1.031, build: -.24 },
    { ...rail, shearling:true, main: '#756055', shade: '#504740', accent: '#ceb17e', shirt: '#756b64', pants: '#504649', scale: .982, build: .55 },
    { ...commuter, scarf: '#c8b18c', main: '#77616b', shade: '#4d454d', accent: '#cd9f8b', shirt: '#baa495', pants: '#484350', scale: .920, build: .24, hemOffset: -.035, posture: .043, bootColor: '#8c6552' },
    { ...polar, main: '#5c6850', shade: '#454c38', accent: '#b7b185', shirt: '#6f6545', pants: '#444c43', scale: 1.050, build: .70, legEase: .09, gait: 'worker' },
    { ...commuter, main:'#9e5443', shade:'#653730', accent:'#e7b771', shirt:'#e3c595', pants:'#474557', scale:.972, build:-.21, gait:'quick', hemOffset:.085 },
    { ...site, workJacket:true, main:'#596d50', shade:'#35472f', accent:'#c39c60', shirt:'#e7cfaa', pants:'#53473e', scale:1.014, build:.79, legEase:.07, hemOffset:-.03 },
    { ...polar, vest:true, main:'#c68542', shade:'#774733', accent:'#f2d698', shirt:'#445365', pants:'#33435a', scale:1.007, build:-.48, hemOffset:.057, gait:'quick' },
    { ...transit, kit:'sport', main:'#37556f', shade:'#223543', accent:'#df8b32', shirt:'#e8dfca', pants:'#364154', scale:1.061, build:.42, gait:'courier' },
    { ...commuter, shearling:true, main:'#637950', shade:'#3b4d33', accent:'#ccb697', shirt:'#62554d', pants:'#584140', scale:.913, build:.54, posture:-.082, gait:'careful' },
    { ...canal, main:'#476577', shade:'#2d4047', accent:'#eb9859', shirt:'#515553', pants:'#455259', scale:.978, build:-.27, gait:'commuter', backpack:true },
    { ...transit, openKnit:true, main:'#a75938', shade:'#613932', accent:'#b1977b', shirt:'#e5d4b3', pants:'#4b4d45', scale:1.043, build:.08, posture:.037 },
    { ...rail, shearling:true, main:'#3d4a60', shade:'#222e3f', accent:'#aea181', shirt:'#938976', pants:'#353a42', scale:1.012, build:.94, legEase:.11, posture:-.060 },
    { ...polar, scarf:'#f2ce8b', main:'#325152', shade:'#213438', accent:'#daaa68', shirt:'#887861', pants:'#423747', scale:.954, build:.65, hemOffset:-.085 },
    { ...commuter, main:'#62554b', shade:'#463630', accent:'#ccba82', shirt:'#ae9e88', pants:'#374550', scale:1.079, build:-.32, hemOffset:-.018 },
    { ...site, kit:'post', main:'#405f8d', shade:'#243854', accent:'#f9bb5b', shirt:'#b7c9de', pants:'#37445b', scale:.987, build:.28, gait:'courier' },
    { ...polar, vest:true, backpack:true, main:'#9f4738', shade:'#6d3026', accent:'#ebab56', shirt:'#434346', pants:'#333e40', scale:1.041, build:.57, gait:'worker' },
    { ...transit, kit:'sport', main:'#725983', shade:'#372a54', accent:'#e8baa2', shirt:'#c3b49c', pants:'#3f3e53', scale:.929, build:-.53 },
    { ...commuter, scarf:'#5d8482', main:'#64595f', shade:'#443f48', accent:'#d2b089', shirt:'#d7c4b2', pants:'#464a4d', scale:1.026, build:.33, gait:'careful', posture:-.052 },
    { ...rail, main:'#a57545', shade:'#6b4735', accent:'#f6ca91', shirt:'#465550', pants:'#514342', scale:.984, build:.29, gait:'worker' }
];
const outerWardrobe = {
    radio: [28, 11],
    quarry: [5, 26],
    water: [9, 20],
    dock: [8, 23],
    northpark: [27, 18],
    cargo: [0, 29],
    dam: [16, 10],
    mill: [14, 22]
};
const streetOrder = [17, 22, 4, 5, 19, 8, 26, 7, 24, 10, 9, 27, 11, 23, 14, 0, 3, 16, 21, 1, 28, 2, 18, 6, 25, 20, 12, 29, 13, 15];
const regionalOutfits = {
    'region-water-walker-0':'angler', 'region-radio-walker-2':'radioFan',
    'region-cargo-walker-0':'customs', 'region-mill-walker-2':'garageVisitor'
};
// Fittings are selected by the scene. Face, height and build still come from the resident.
exports.uniforms = {
    barista: { indoor:true, cut:'windbreaker', kit:'barista', main:'#f3d6ab', shade:'#b18766', shirt:'#853b42', accent:'#ecc682', pants:'#47343a' },
    baker: { indoor:true, cut:'windbreaker', kit:'baker', main:'#fff2db', shade:'#b7986d', shirt:'#c59347', accent:'#98503b', pants:'#574b42' },
    tram: { cut: 'workwear', kit: 'station', main: '#475c61', shade: '#2e4144', shirt: '#b4c6c6', accent: '#bd9e66' },
    cleaner: { cut: 'quilted', kit: 'worksite', main: '#546d70', shade: '#364f56', shirt: '#8a9c94', accent: '#d6c291', reflective: '#d9d9bb' },
    road: { cut: 'workwear', kit: 'worksite', main: '#ae7750', shade: '#725547', shirt: '#65767d', accent: '#e6b85b', reflective: '#dedfc6' },
    railDriver: { cut: 'workwear', kit: 'rail', main: '#526471', shade: '#374754', shirt: '#a8a99c', accent: '#b4a57c' },
    teacher: { indoor: true, cut: 'windbreaker', kit: 'cardigan', main: '#706969', shade: '#504b51', shirt: '#d0bba6', accent: '#b79d7f' },
    musician: { indoor: true, cut: 'windbreaker', kit: 'stage', main: '#3e4654', shade: '#2e3440', shirt: '#d9ceba', accent: '#aa685a' },
    home: { indoor: true, cut: 'windbreaker', kit: 'cardigan', main: '#78827b', shade: '#5d6965', shirt: '#ccbdaa', accent: '#a89f84' },
    security: { cut: 'workwear', kit: 'guard', main: '#424f62', shade: '#303846', shirt: '#7f8890', accent: '#b1c1c1' },
    electric: { cut: 'workwear', kit: 'electric', main: '#486176', shade: '#354552', shirt: '#9a9585', accent: '#e0ba72' },
    freight: { cut: 'workwear', kit: 'freight', main: '#68746c', shade: '#45534f', shirt: '#9e9d87', accent: '#e5b275' },
    post: { cut: 'quilted', kit: 'post', main: '#465e81', shade: '#344768', shirt: '#9aaec1', accent: '#dfc781' },
    hydro: { cut: 'waxed', kit: 'canal', main: '#74847a', shade: '#465953', shirt: '#85958a', accent: '#d0b572', bootColor: '#424e4b' },
    station: { cut: 'wool', kit: 'station', main: '#455e70', shade: '#344957', shirt: '#9aafa7', accent: '#c3b38a' },
    arena: { cut: 'windbreaker', kit: 'sport', main: '#496b82', shade: '#354858', shirt: '#c4d3cc', accent: '#d6a76d' },
    angler: { cut:'waxed',kit:'canal', fishing:true,main:'#707550',shade:'#444c39',shirt:'#81745f',accent:'#bead78',bootColor:'#3f4d44' },
    radioFan: { cut:'quilted',kit:'radioFan',main:'#7a6b59',shade:'#524e45',shirt:'#ae9d83',accent:'#a5aa92' },
    customs: { cut:'wool',kit:'guard',main:'#405c54',shade:'#344641',shirt:'#a2b6b0',accent:'#bab28d' },
    garageVisitor: { cut:'workwear',kit:'transit',vest:true,main:'#6e7875',shade:'#4c5553',shirt:'#b2a583',accent:'#98815e' },
    nightCourier: { cut:'quilted',kit:'messenger',backpack:true,main:'#465968',shade:'#363f50',shirt:'#95846c',accent:'#d1bd84',reflective:'#c8d4c3' }
};
const regularWardrobe = {
    'shop-0': 4, 'shop-1': 5, 'shop-2': 6, 'pass-07': 7, 'pass-12': 8, 'pass-07m': 9,
    'pass-shift': 10, 'pass-shiftm': 11, 'call-cab-canal': 12, 'call-cab-port': 13, 'call-cab-north': 14, 'call-cab-cargo': 0
};
function streetWardrobe(id, fallback) {
    const region = /^region-([a-z]+)-walker-(0|2)$/.exec(id);
    if (region)
        return outerWardrobe[region[1]]?.[Number(region[2]) / 2] ?? fallback;
    const numbered = /^(ambient-walker|walker|local)-(\d+)$/.exec(id);
    if (numbered) {
        const start = numbered[1] === 'local' ? 22 : numbered[1] === 'walker' ? 15 : 0;
        return streetOrder[(Number(numbered[2]) + start) % streetOrder.length];
    }
    return Object.hasOwn(regularWardrobe, id) ? regularWardrobe[id] : fallback;
}
function addKit(surface, style, point, shoulder) {
    const human_cloth_js_1 = require("./human-cloth.js");
    const { kit, main, shade, accent, shirt, pants } = style;
    function patch(rows, color, back = false, rise = .007, tag = 0) {
        for (let col = 0; col < 4; col++) {
            surface.panel(rows.map(([y, left, right]) => {
                const depth = (i) => rise + .0025 * Math.sin(i * Math.PI / 4);
                const x = (i) => left + (right - left) * i / 4;
                return [point(x(col), y, depth(col), back), point(x(col + 1), y, depth(col + 1), back)];
            }), color, tag, back);
        }
    }
    function line(path, width, color, back = false, rise = .010, tag = 0) {
        surface.stroke(path.map(([x, y]) => point(x, y, rise, back)), width, color, tag, back);
    }
    function pouch(x, y, z, width, height, depth, color) {
        surface.loft([
            [y - height * .5, width * .78, depth * .76, depth * .76, x, z],
            [y - height * .38, width, depth, depth, x, z],
            [y + height * .34, width, depth, depth, x, z],
            [y + height * .5, width * .80, depth * .67, depth * .67, x, z]
        ], color, 0, 9, .63, undefined, true);
    }
    if (kit === 'guard' || kit === 'freight' || kit === 'electric') {
        for (const back of [false,true])
            patch([[.050,-.139,.139],[.074,-.142,.142]],'#43413b',back,.020);
        for (const y of [.051,.074]) line([[-.021,y],[.022,y]],.004,'#a4a195',false,.027);
        for (const x of [-.021,.022]) line([[x,.051],[x,.074]],.004,'#a4a195',false,.027);
        if (kit === 'electric') {
            line([[-.113,.067],[-.124,.052],[-.115,.035],[-.102,.041],[-.103,.058],[-.113,.067]],.004,'#a89e84',false,.037);
            for (const x of [-.113,-.102]) line([[x,.042],[x-.002,.012],[x+.007,.016]],.004,'#aaa591',false,.037);
        }
        if (kit === 'guard') {
            pouch(.125,.085,-.108,.019,.088,.020,'#383e3f');
            pouch(.125,.137,-.108,.024,.024,.024,'#797f77');
            line([[.102,.094],[.144,.094]],.011,shade,false,.033);
        }
    }
    if (kit === 'station') {
        patch([[.305,.050,.102],[.329,.050,.104]],'#866c53',false,.018);
        line([[.054,.326],[.102,.326]],.004,'#c6bda7',false,.023);
    }
    switch (kit) {
        case 'barista':
        case 'baker': {
            const coffee = kit === 'barista', apron = coffee ? '#43584c' : '#ae6946';
            const cloth=(rows,tone,d)=>surface.fittedPatch(rows,point,tone,0,false,d,.001);
            cloth([[-.148,.148,.022],[-.129,.129,.101],[-.111,.111,.24],[-.091,.091,.344]],apron,.032);
            for (const side of [-1,1]) {
                const strap=[[.338,.077],[.361,.087],[.383,.094],[.405,.099],[.432,.091],[.458,.083],[.483,.074],[.5,.064]];
                cloth(strap.map(([y,x])=>[side*x-.009,side*x+.009,y]),'#744530',.036);
                line([[side*.074,.327],[side*.077,.346]],.012,accent,false,.047);
                line([[side*.064,.5],[side*.087,.447],[side*.05,.373],[0,.304],[-side*.069,.225],[-side*.132,.165]],.021,apron,true,.025);
            }
            cloth([[-.132,.132,.17],[-.132,.132,.196]],'#76452e',.04);
            cloth([[-.061,.061,.242],[-.061,.061,.302]],'#f6dfb7',.04);
            if(coffee){
                for(const x of [-.018,.018])line([[x-.009,.254],[x,.275],[x+.01,.29]],.012,'#76452e',false,.052);
            } else for(const side of [-1,1])
                for(let i=0;i<3;i++)line([[0,.249+i*.013],[side*.022,.262+i*.013]],.008,apron,false,.052);
            break;
        }
        case 'radioFan':
            line([[-.11,.461],[-.045,.329],[.103,.138]],.015,'#6c5747',false,.026);
            pouch(.116,.117,-.148,.083,.10,.036,'#484e49');
            pouch(.089,.23,-.149,.003,.145,.004,'#969e96');
            patch([[.119,.053,.166],[.145,.053,.166]],'#b3a686',false,.044);
            for(let i=0;i<4;i++) line([[.066,.080+i*.008],[.153,.080+i*.008]],.0025,'#858478',false,.047);
            break;
        case 'cardigan':
        case 'stage':
            for (const s of [-1, 1]) {
                line([[s * .069, .465], [s * .049, .352], [0, .263]], kit === 'stage' ? .020 : .013, shade, false, .021);
                line([[s * .07, .159], [s * .143, .162]], .010, shade, false, .015);
            }
            if (kit === 'stage') {
                patch([[.315, .062, .115], [.339, .065, .106], [.349, .083, .089]], accent, false, .025);
                line([[0, .446], [.004, .389], [0, .348]], .020, accent, false, .025);
            } else for (const y of [.14, .19, .24])
                line([[.006, y], [.013, y + .002]], .008, accent, false, .016);
            break;
        case 'electric':
        case 'freight':
        case 'guard':
        case 'post':
        case 'station':
            for (const s of [-1, 1]) {
                patch([[.241, s * .045, s * .13], [.301, s * .042, s * .134]], shade, false, .015);
                line([[s * .042, .303], [s * .137, .299]], .012, accent, false, .022);
            }
            if (kit === 'post') {
                line([[-.131,.421],[-.072,.318],[.063,.167],[.145,.082]],.023,'#665748',false,.024);
                pouch(.143,.065,-.126,.122,.159,.055,'#7a6954');
                line([[.077,.302],[.106,.288],[.131,.302]],.007,accent,false,.024);
            } else if (kit === 'station' || kit === 'guard') {
                line([[-.06, .47], [.021, .278], [.071, .454]], .006, '#353a40', false, .022);
                patch([[.224, -.010, .057], [.274, -.011, .056]], '#d8d9c8', false, .027);
                line([[.005, .255], [.044, .255]], .005, accent, false, .032);
            } else {
                pouch(.118, .062, -.126, .066, .106, .038, shade);
                for (const x of [.097, .121, .144])
                    line([[x, .093], [x - .006, .157]], .010, accent, false, .036);
                if (kit === 'electric') {
                    pouch(-.137,.066,-.112,.059,.142,.036,'#615b48');
                    for (const x of [-.151,-.127])
                        line([[x,.112],[x+.004,.167]],.009,'#ba915c',false,.036);
                    for (const x of [.049,.073])
                        line([[x,.084],[x+.004,.078],[x+.014,.086],[x+.014,.098]],.005,'#797363',false,.025);
                }
            }
            break;
        case 'sport':
            for (const s of [-1, 1]) {
                line([[s * .17, .405], [s * .114, .349], [s * .063, .337]], .018, accent, false, .016);
                line([[s * .17, .375], [s * .114, .319], [s * .063, .307]], .009, shirt, false, .015);
            }
            break;
        case 'courier':
            patch([[.247, -.162, -.062], [.291, -.171, -.067], [.326, -.171, -.070], [.349, -.157, -.075]], (0, human_cloth_js_1.tint)(main, .76), true, .008, 1);
            patch([[.210, .021, .079], [.246, .046, .135], [.307, .066, .163], [.359, .077, .156], [.400, .075, .143]], '#626454', false, .018);
            patch([[.255, .061, .116], [.279, .077, .144], [.301, .084, .143]], '#596055', false, .027);
            line([[.063, .279], [.108, .289], [.140, .294]], .011, '#d1b483', false, .032);
            break;
        case 'messenger':
            surface.loft([[.462, .105, .099, .080, 0, .004], [.495, .097, .085, .077, 0, .005], [.524, .084, .075, .070, 0, .005], [.538, .074, .067, .062, 0, .006]], shirt, 0, 24, .82, (p, a) => { p[1] += .009 * Math.sin(2 * a + .43); p[2] += .004 * Math.sin(5 * a); }, false);
            for (const back of [false, true]) {
                line([[-.110, .417], [-.026, .336], [.053, .258], [.131, .177]], .024, '#635d48', back, .027);
                line([[-.114, .416], [-.030, .335], [.049, .257], [.128, .176]], .005, accent, back, .030);
            }
            pouch(.103, .147, .128, .073, .106, .043, '#736959');
            line([[.050, .155], [.098, .158], [.140, .166]], .012, accent, true, .046);
            break;
        case 'repair':
            patch([[.307,.032,.093],[.343,.033,.094]], '#d8cfaa', false, .034);
            line([[.045,.329],[.082,.329]], .004, '#496269', false, .040);
            patch([[.097, -.130, .133], [.127, -.142, .145], [.276, -.112, .104], [.316, -.082, .083]], '#3b4945', false, .013);
            line([[-.088, .291], [-.099, .355], [-.109, .428], [-.097, .468]], .022, '#aaa184', false, .016);
            line([[.075, .294], [.088, .365], [.103, .425], [.095, .463]], .020, '#aaa184', false, .016);
            pouch(.043, .185, -.137, .064, .086, .024, '#645b4c');
            line([[-.040, .244], [.024, .240], [.103, .237]], .013, accent, false, .037);
            line([[-.129, .390], [-.076, .292], [.004, .217], [.101, .172]], .012, '#675e50', true, .018);
            line([[.126, .391], [.077, .291], [-.006, .221], [-.099, .172]], .012, '#675e50', true, .018);
            break;
        case 'dispatch':
            pouch(-.107, .308, -.139, .040, .088, .022, '#2c353e');
            pouch(-.115, .370, -.141, .004, .060, .006, '#323638');
            patch([[.290, -.124, -.089], [.314, -.122, -.091]], '#c0aa83', false, .036);
            patch([[.316, -.124, -.092], [.328, -.124, -.092]], '#688b85', false, .034);
            line([[-.124, .389], [-.099, .415], [-.091, .456]], .016, '#6b6b62', false, .018);
            line([[.053, .355], [.082, .352], [.120, .348]], .018, accent, false, .018);
            break;
        case 'garage':
        case 'worksite':
            if (style.workJacket)
                break;
            for (const back of [false, true]) {
                const hi = kit === 'garage' ? '#a98872' : accent;
                patch([[.149, -.155, .155], [.169, -.157, .157]], shade, back, .012);
                patch([[.153, -.155, .155], [.165, -.155, .155]], hi, back, .016);
                if (kit === 'worksite') {
                    for (const s of [-1, 1])
                        patch([[.196, s * .123 - .014, s * .123 + .014], [.293, s * .113 - .016, s * .113 + .016], [.419, s * .129 - .013, s * .129 + .013]], accent, back, .016);
                }
            }
            pouch(.086, .119, -.144, .048, .079, .030, kit === 'garage' ? '#5d4c41' : pants);
            pouch(.099, .169, -.149, .011, .083, .013, '#82867c');
            pouch(.065, .172, -.151, .010, .060, .012, '#9f6451');
            if (kit === 'garage') {
                line([[-.150, .344], [-.081, .352], [-.016, .355], [.049, .346], [.150, .335]], .023, accent, true, .018);
                patch([[.273, -.071, .066], [.304, -.075, .071], [.323, -.060, .058]], shade, true, .019);
                for (let stroke = 0; stroke < 5; stroke++)
                    line([[-.047 + stroke * .022, .285], [-.045 + stroke * .022, .317]], .004, '#bc9b73', true, .024);
            }
            break;
        case 'commuter': {
            const rust = style.scarf ?? shirt;
            surface.loft([[.477, .092, .090, .080, 0, .006], [.502, .085, .082, .075, 0, .003], [.526, .076, .071, .069, 0, .002], [.543, .071, .066, .067, 0, .001]], (0, human_cloth_js_1.tint)(rust, .90), 0, 18, .96, (p, a) => { p[1] += .016 * Math.sin(a - .4); p[2] += .006 * Math.cos(a * 3); }, false);
            patch([[.187, -.042, .026], [.284, -.052, .030], [.377, -.055, .052], [.453, -.063, .067], [.488, -.071, .063]], rust, false, .033);
            if (style.scarf) {
                for (let i = 0; i < 6; i++) {
                    const y = .219 + i * .032;
                    line([[-.039, y], [.028, y+.006]], .007, shade, false, .039);
                    line([[-.039, y+.007], [.028, y+.013]], .0025, accent, false, .041);
                }
                for (const x of [-.025, .009])
                    line([[x,.208],[x-.002,.313],[x+.007,.39]],.004,accent,false,.040);
            }
            for (let n = 0; n < 4; n++) {
                const x = -.039 + n * .019;
                line([[x, .184], [x - .004, .200], [x + .001, .219]], .004, (0, human_cloth_js_1.tint)(accent, .84), false, .039);
            }
            break;
        }
        case 'rail':
            for (const back of [true, false]) {
                patch([[.278, -shoulder + .019, shoulder - .019], [.321, -shoulder + .016, shoulder - .016], [.361, -shoulder + .018, shoulder - .018]], shade, back, .008);
                patch([[.284, -shoulder + .023, shoulder - .023], [.298, -shoulder + .022, shoulder - .022]], accent, back, .011);
            }
            pouch(-.108, .210, -.120, .041, .078, .022, '#564d45');
            break;
        case 'polar':
            for (const side of [-1, 1]) {
                line([[side * .068, .099], [side * .097, .127], [side * .143, .172]], .017, shade, false, .010);
                line([[side * .078, .107], [side * .110, .142], [side * .145, .178]], .004, accent, false, .013);
            }
            if (style.scarf) {
                const edge = (0, human_cloth_js_1.tint)(style.scarf, .72);
                patch([[.235, .036, .088], [.253, .030, .093], [.342, .009, .076], [.414, -.005, .065], [.481, -.034, .062]], style.scarf, false, .014);
                patch([[.245, .032, .090], [.253, .030, .092]], edge, false, .018);
                for (let rib=0; rib<7; rib++) {
                    const dx = rib*.007;
                    line([[.038+dx,.255],[.022+dx,.337],[.004+dx,.403],[-.009+dx,.459]],.0018,
                        (0,human_cloth_js_1.tint)(style.scarf,rib%2?1.14:.88),false,.022);
                }
                const wrap = (p, a) => { p[1] += .019 * Math.cos(a) - .012 * Math.max(0, -Math.sin(a)); };
                surface.loft([[.453, .104, .096, .096], [.473, .119, .106, .102], [.496, .099, .095, .089],
                    [.512, .105, .092, .086], [.538, .084, .073, .076], [.543, .064, .056, .061]], style.scarf, 0, 22, .86, wrap);
            }
            else
                patch([[.302, -.123, -.081], [.327, -.122, -.082]], (0, human_cloth_js_1.tint)(accent, .83), false, .016);
            break;
        case 'transit':
            if (style.openKnit)
                break;
            for (const back of [false, true]) {
                patch([[.234, -.122, -.092], [.289, -.163, -.113], [.353, -.168, -.134], [.402, -.157, -.130]], shade, back, .007);
                patch([[.228, .090, .108], [.286, .097, .132], [.342, .120, .158], [.396, .131, .152]], accent, back, .012);
            }
            break;
        case 'canal':
            if (style.fishing) {
                for (const side of [-1,1]) {
                    line([[side*.112,.469],[side*.106,.351],[side*.098,.254]],.022,'#58604a',false,.028);
                    pouch(side*.117,.144,-.133,.043,.068,.027,'#747658');
                }
                line([[.086,.267],[.111,.267]],.009,'#aaa585',false,.036);
            }
            surface.loft([[.450, .128, .106, .093, 0, .008], [.481, .104, .092, .092, 0, .006], [.511, .091, .074, .081, 0, .006]], accent, 0, 20, .75, (p, a) => { p[1] -= .014 * Math.max(0, -Math.sin(a)); p[2] += .005 * Math.cos(a * 5); }, false);
            for (const side of [-1, 1]) {
                patch([[.105, side * .080 - .050, side * .080 + .050], [.121, side * .080 - .055, side * .080 + .055], [.204, side * .080 - .050, side * .080 + .050]], (0, human_cloth_js_1.tint)(main, .79), false, .010);
                line([[side * .036, .200], [side * .090, .200], [side * .128, .196]], .013, shade, false, .014);
            }
            break;
    }
}
