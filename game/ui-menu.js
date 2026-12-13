"use strict";
const groups = [
    ['city','notebook','Город и работа',['district-book','district-jobs','calendar','careers','contacts','property','achievements','shift-radio','reports','outer-tour']],
    ['motor','car','Транспорт',['garage','transport','garage-log','market-cars','bus-line','fleet','free-drive']],
    ['media','camera','Фото и повторы',['photo-mode','album','recordings','replay']]
];
function pauseMenu(row,help,offline) {
    return '<div class="k-list k-pause-main">'+row('close','play','Продолжить игру')+
        row('phone','phone','Телефон и смена')+row('map','map','Карта района')+
        groups.map(([id,icon,name])=>row(id,icon,name)).join('')+
        row('settings','settings','Настройки')+'</div>'+
        '<details class="k-help-section"><summary>Быстрая справка</summary>'+help()+'</details>'+
        '<div class="k-panel-status">'+offline+'</div>';
}
function section(id,row,external,atGarage) {
    const keys=groups.find(g=>g[0]===id)[3].slice();
    if(id==='motor')keys.push(...[...external.keys()].filter(k=>k.includes('ladoga')));
    const links=keys.map(k=>{
        if(k==='garage')return atGarage?row('garage','car','Открыть гараж'):'';
        const item=external.get(k);
        return item ? row(k,'chevron',item.title) : '';
    });
    return '<div class="k-list">'+links.join('')+row('pause','left','В меню паузы')+'</div>';
}
module.exports={groups,pauseMenu,section};
