import { mkdir, readFile, writeFile } from 'node:fs/promises';
import layout from '../game/world-layout.js';
import school from '../game/school-site.js';
import delivery from '../game/warm-route.js';
import clock from '../game/city-clock.js';

const { warmRoute } = delivery;
const { schoolOutside: origin, schoolLobby: lobby, schoolCentre: wing } = school;
const { districtCalendarMinutes: minutes } = clock;
// Build both the playable level and its objective markers from the same street layout.
const point = ({x,z}) => [Math.round((z-origin.z)*100),Math.round((origin.x-x)*100)];
const lots = layout.streetscape.filter(p => p.x>=-262 && p.x<=-210 && p.z>16 && p.z<46);
const data = {
    title: warmRoute.title, pay: warmRoute.pay, bonus: warmRoute.bonus,
    range: Math.round(warmRoute.radius*100), start: minutes(0),
    seconds: 60*warmRoute.hotMinutes/(minutes(60)-minutes(0)),
    tasks: warmRoute.route.map((p,i) => ({ label:p.label, action:warmRoute.steps[i], xy:point(p) })),
    lobby: { xy:point(lobby), width:lobby.w*100, depth:lobby.d*100 },
    schoolWidth: wing.w*100,
    lots: lots.map(p => ({ type:p.kind, xy:point(p), style:p.style, scale:+p.scale.toFixed(3), width:Math.round(p.w*100), depth:Math.round(p.d*100) }))
};
const dir = new URL('../unreal/Kontur77/Content/Data/',import.meta.url);
const file = new URL('Kanalnaya.json',dir);
const content = JSON.stringify(data,null,2)+'\n';
if(process.argv.includes('--check')){
    if(await readFile(file,'utf8')!==content)throw Error('Обновите карту через node scripts/export-kontur.mjs');
}else{
    await mkdir(dir,{recursive:true});
    await writeFile(file,content);
}
