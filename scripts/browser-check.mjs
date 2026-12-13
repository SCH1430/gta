// Smoke-test the built site under a project subpath in a fresh, disposable profile.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const { chromium }=require('playwright');
const release=require('../package.json').version;
const server=spawn(process.execPath,['scripts/serve.mjs','0','/k77/'],{stdio:['ignore','pipe','inherit']});
let browser;
try {
    const [line]=await once(server.stdout,'data');
    browser=await chromium.launch({channel:process.env.K77_BROWSER || undefined,args:['--enable-unsafe-swiftshader']});
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.setDefaultTimeout(60000);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('console',entry=>{
        if(entry.type()==='error'&&/Shader Error|VALIDATE_STATUS/.test(entry.text()))errors.push(entry.text());
    });
    const click=name=>page.getByRole('button',{name,exact:true}).click();
    await page.goto(line.toString().trim()+'?diagnostics');
    await page.locator('#boot').waitFor({state:'hidden'});
    await page.getByRole('button',{name:/Выйти на улицу/}).click();
    await page.locator('.k-nav-distance:not([hidden])').waitFor();
    await page.waitForFunction(()=>window.konturDiagnostics?.fps>0);
    const timing=await page.evaluate(()=>{
        const {fps,renderer,calls,triangles,release}=window.konturDiagnostics;
        return {fps,renderer,calls,triangles,release};
    });
    console.log('Кадры на улице',timing);
    assert.equal(timing.release,release);
    assert.ok(timing.fps>0 && Number.isFinite(timing.fps));
    await click('Пауза');
    await click('Транспорт');
    await click('Свободная поездка');
    await click('Ветер 350');
    await click('Начать поездку');
    await page.waitForFunction(()=>window.konturDiagnostics?.driven==='fleet-veter');
    const start=await page.evaluate(()=>window.konturDiagnostics.position.x);
    await page.keyboard.down('w');
    try {
        await page.waitForFunction(x=>Math.abs(window.konturDiagnostics.position.x-x)>1.8,start,{timeout:15000});
    } finally { await page.keyboard.up('w'); }
    await click('Пауза');
    await click('Транспорт');
    await click('Свободная поездка');
    await click('Вернуться к кампании');
    await page.waitForFunction(()=>window.konturDiagnostics && !window.konturDiagnostics.freeDrive);
    console.log('Мотоцикл проехал по кварталу, кампания восстановлена.');
    await click('Журнал');
    await click('Адрес текущего заказа');
    await page.locator('.k-big-map [data-zoom="3"]').waitFor();
    await page.getByLabel('Поиск по карте').fill('спектр');
    assert.ok(await page.locator('.k-atlas-index button').count()>0);
    await page.keyboard.press('Escape');
    await click('Пауза');
    await click('Город и работа');
    await click('Сезоны и развитие города');
    await click('Лето');
    await click('Закрыть');
    await page.getByText(/Лето · .*°C/).waitFor();
    await click('Пауза');
    await click('Фото и повторы');
    await click('Свободная камера');
    await click('Начать съёмку');
    await click('Снять');
    await page.getByText('Снимок в альбоме').waitFor();
    await click('Выйти');
    await click('Пауза');
    await click('Настройки');
    assert.equal(await page.locator('.k-dialog-scroll').evaluate(e=>e.scrollTop),0);
    await click('Сохранения и диагностика');
    await click('Проверить целостность файлов');
    await page.getByText(/Все файлы проверены/).waitFor();
    if(process.argv.includes('--benchmark')){
        await click('Проехать контрольный квартал');
        const result=page.getByText(/кадров\/с · .*медленнее всего/);
        await result.waitFor({timeout:140000});
        console.log('Контрольный квартал',await result.textContent());
        assert.ok(parseFloat(await result.textContent())>0);
    }
    await click('Закрыть');
    await click('Журнал');
    await click('Работа и просьбы');
    await page.locator('[data-action="life-start"][data-value="taxi"]').click();
    await page.getByText('Сядьте в «Маяк 21»',{exact:true}).first().waitFor();
    await page.waitForFunction(()=>window.konturDiagnostics?.offline==='ready');
    await page.context().setOffline(true);
    await page.reload();
    await page.locator('#boot').waitFor({state:'hidden'});
    await page.locator('.k-nav-distance:not([hidden])').waitFor();
    await page.getByText(/Лето · .*°C/).waitFor();
    await click('Журнал');
    await click('Мой фотоальбом');
    await page.getByAltText('Снимок города').waitFor();
    assert.equal(await page.evaluate(()=>window.konturDiagnostics.work?.id),'taxi');
    await click('Закрыть');
    await page.setViewportSize({width:390,height:844});
    await click('Пауза');
    await click('Город и работа');
    await click('Заказы района');
    const rect=await page.locator('.k-job-link').first().boundingBox();
    assert.ok(rect && rect.height>=40 && rect.x+rect.width<=390);
    if(process.argv.includes('--standalone')){
        await page.close();
        const local=await browser.newPage();
        local.setDefaultTimeout(90000);
        local.on('pageerror',err=>errors.push(err.message));
        await local.context().setOffline(true);
        const file='Kontur-77-'+release.split('.').slice(0,2).join('.')+'.html';
        await local.goto(pathToFileURL(file).href);
        await local.locator('#boot').waitFor({state:'hidden'});
        const choose=name=>local.getByRole('button',{name,exact:true}).click();
        await choose('Пауза');await choose('Настройки');await choose('Сохранения и диагностика');
        await choose('Проверить встроенные ресурсы');
        await local.getByText(/Все файлы проверены/).waitFor();
        console.log('Автономный файл запущен без сети, ресурсы проверены.');
    }
    assert.deepEqual(errors,[]);
    console.log('Запуск, адрес, поиск, настройки, офлайн и мобильные заказы проверены.');
} finally {
    await browser?.close();
    server.kill();
}
