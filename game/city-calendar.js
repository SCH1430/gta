"use strict";
const seasons={winter:'Зима',spring:'Весна',summer:'Лето',autumn:'Осень'};
const thresholds=[1,4,8];
const projects=['Новые указатели остановок у рынка и депо','Навесы над остановками и освещение','Озеленение остановок и льготный проезд за 20 ₽'];
function seasonAt(choice,minutes){
    return Object.hasOwn(seasons,choice)?choice:Object.keys(seasons)[Math.floor(Math.max(0,minutes)/10080)%4];
}
function development(sim,jobs,life){
    const completed=sim.mission+jobs.receipts.length+life.total;
    return {completed,stage:thresholds.filter(n=>n<=completed).length};
}
function panel(sim,jobs,life,minutes){
    const {completed,stage}=development(sim,jobs,life);
    const choice=life.season,season=seasonAt(choice,minutes);
    return '<div class="k-tour k-career"><h3>День '+(Math.floor(minutes/1440)+1)+' · '+seasons[season]+'</h3>'+
        '<p>Автоматический календарь меняет сезон каждые семь игровых дней. Для зимних поручений можно в любой момент вернуть зиму.</p>'+
        '<div class="k-job-choices">'+Object.entries({auto:'По календарю',...seasons}).map(([id,name])=>
            '<button class="k-job-btn '+(choice===id?'is-main':'')+'" aria-pressed="'+(choice===id)+'" data-action="choose-season" data-value="'+id+'">'+name+'</button>').join('')+'</div>'+
        '<h3>Благоустройство · '+stage+' / 3</h3><p>Завершённые главы, районные заказы и подработки · '+completed+'</p>'+
        projects.map((p,i)=>'<section class="k-job-card"><b>'+(stage>i?'✓ Готово':'Нужно ещё '+(thresholds[i]-completed))+'</b><p>'+p+'</p></section>').join('')+'</div>';
}
module.exports={seasons,seasonAt,development,panel,projects};
