"use strict";
const {districtJob}=require('./story-catalog.js');
const chapters=[95,94].map(id=>districtJob(id));
function nextChapter(sim,jobs){
    return sim.mission>=3 ? chapters.find(j=>!jobs.receipt(j.id)) : undefined;
}
function chapterInfo(sim,jobs,life){
    const next=nextChapter(sim,jobs);
    const ready=sim.mission>=3&&!next;
    return {ready,closed:!!life.closed,next:next?.id,chapters:chapters.map(j=>({
        id:j.id,title:j.title,client:j.client,pay:jobs.receipt(j.id)?.paid??j.pay,
        done:!!jobs.receipt(j.id),current:next?.id===j.id,running:jobs.active?.id===j.id,
        goal:jobs.active?.id===j.id?jobs.current().goal:j.steps[0]
    }))};
}
function chapterCards(story,row,escape){
    if(!story)return '';
    return story.chapters.map((j,i)=>{
        const active=j.running||j.current;
        const status=j.done?'Исполнено':j.running?'В работе':j.current?'Доступно':'В очереди';
        const control=active&&!j.done?row('chapter-'+j.id,'phone',j.running?'Продолжить':'Открыть главу'):'';
        return '<section class="k-order '+(j.done?'done':active?'active':'')+'"><div><small>Глава '+(4+i)+' · '+status+' · '+escape(j.client)+'</small><strong>'+escape(j.title)+'</strong><p>'+j.pay+' ₽'+(active?' · '+escape(j.goal):'')+'</p>'+control+'</div></section>';
    }).join('')+(story.ready?row('shift-result','notebook',story.closed?'Итог завершённой смены':'Подвести итоги смены'):'');
}
function reaction(jobs){
    const decision=jobs.receipt(94)?.outcome;
    if(decision==='dock')return 'Тоня · Бригада задержала отправку. Утром сверим журнал.';
    if(decision==='archive')return 'Инна · Номер ушёл в эфир. Теперь журнал открыт для жителей.';
    if(decision==='solo')return 'Семён · Резерв выдержал. Нас услышали на обоих берегах.';
    return jobs.receipt(95)?'Инна · Свет у рынка снова горит. Спасибо за помощь!':'Семён · Осталось проверить, почему пропал свет у рынка.';
}
function advanceStory(sim,jobs,life,journal,time){
    if(sim.mission<3)return false;
    const next=nextChapter(sim,jobs),phase=next?.id??100;
    if(life.announcement===phase)return false;
    life.announcement=phase;
    journal.add('Дежурная смена',reaction(jobs),time);
    if(next)journal.add(next.client,'Глава '+(phase===95?4:5)+' · '+next.title+'. '+next.steps[0]+'. Откройте заказы смены в телефоне.',time,true);
    else journal.add('Депо','Все пять глав завершены. В телефоне можно сдать смену и остаться в городе.',time,true);
    life.bulletin=reaction(jobs);
    return true;
}
function shiftSummary(life){
    return {income:life.income,cost:life.cost,metres:Math.round(life.metres),work:life.total,trips:life.trips,photos:life.shots};
}
function report(sim,jobs,life,escape){
    if(sim.mission<3||nextChapter(sim,jobs))return '<p>Закройте все пять глав.</p>';
    const data=life.closed??shiftSummary(life);
    return '<div class="k-tour"><h3>Пять глав · '+(life.closed?'Смена сдана':'Последний рейс завершён')+'</h3>'+
        '<p>Доход '+data.income+' ₽ · Расходы '+data.cost+' ₽ · Итого '+(data.income-data.cost)+' ₽</p>'+
        '<p>Пройдено и проехано '+(data.metres/1000).toFixed(2)+' км · Подработок '+data.work+' · Поездок на автобусе '+data.trips+' · Снимков '+data.photos+'</p>'+
        '<h3>Что изменилось</h3><p>Трамвай на линии, фургон возвращён. Жители узнали, куда ушёл вагон. У рынка восстановлено электричество.</p>'+
        '<p>'+escape(reaction(jobs))+'</p><p>'+escape(jobs.receipt(94)?.detail??'')+'</p>'+
        (life.closed?'<p>Город открыт. Заказы, транспорт, гаражи и контакты по-прежнему доступны.</p>':'<button class="k-job-btn" data-action="shift-finish">Сдать смену · перейти к следующему утру</button>')+'</div>';
}
module.exports={nextChapter,chapterInfo,chapterCards,advanceStory,shiftSummary,report};
