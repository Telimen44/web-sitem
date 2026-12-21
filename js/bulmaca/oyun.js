import { icon } from './simgeler.js';
import * as audio from './ses.js';
import * as tubes from './tupler.js';
import * as tracing from './cizgi.js';

const slug = document.body.dataset.game;
const sorting = slug === 'deney-topu';
const game = sorting ? tubes : tracing;
const $ = selector => document.querySelector(selector);
const main = $('main');
const name = main.getAttribute('aria-label');
const total = game.levels.length;
const key = 'telimen.' + slug;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
function save() {
    try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
}

main.innerHTML = `
    <div id="scene">
        <header>
            <button id="pause" class="circle" aria-label="Duraklat">${icon('pause')}</button>
            <div class="timer pill" role="timer">${icon('time')}<div><i></i></div></div>
            <div class="score pill"><span>0</span> puan</div>
        </header>
        <div id="level-name"></div><div id="task">${game.task}</div>

        <section id="board" aria-label="Oyun alanı"></section>
    </div>
    <div id="shade">
        <section id="panel" role="dialog" aria-modal="true" aria-labelledby="heading">
            <div id="menu">
                <a href="/#oyunlar" class="close-link" aria-label="Oyunlara dön">${icon('close')}</a>
                <div class="cover"><img src="/assets/bulmaca/${sorting ? 'tupler' : 'tekne'}.svg" alt=""></div>
                <div id="segments">${'<i></i>'.repeat(total)}</div>
                <h1 id="heading">${name}</h1>
                <p class="skills">${game.task}</p>
                <label class="slider"><input type="range" min="1" max="${total}" aria-label="Seviye">
                    <span>Seviye <output></output> / ${total}</span>
                </label>
                <div class="menu-actions"><button id="start" class="go">Oyna ${icon('play')}</button>
                <button id="help">Nasıl oynanır?</button></div>
            </div>
            <div id="dialog" hidden></div>
        </section>
    </div>`;

const shade = $('#shade');
const scene = $('#scene');
const panel = $('#panel');
const dialog = $('#dialog');
const board = $('#board');
const range = $('input');
const score = $('.score span');
const timer = $('.timer');
let level, state, round, elapsed, remaining, demo, mistakes, points, paused, bonus;
let lastTime = 0, frameId;
let sound = saved.sound !== false;
function updateLevel() {
    level = Number(range.value);
    $('output').textContent = level;
    Array.from($('#segments').children).forEach((item, i) => {
        item.className = saved['level' + (i + 1)] ? 'passed' : '';
        item.classList.toggle('current', i === level - 1);
    });
}

range.oninput = updateLevel;

function overlay(kind) {
    panel.className = kind;
    shade.hidden = !kind;
    scene.inert = !!kind;
    scene.hidden = kind === 'menu' || kind === 'help';
    $('#menu').hidden = kind !== 'menu';
    dialog.hidden = kind === 'menu' || !kind;
    panel.setAttribute('aria-labelledby', kind === 'menu' ? 'heading' : 'dialog-title');
    if (kind) panel.scrollTop = 0;
    if (kind) panel.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], {duration:180});
}

function menu() {
    state = 'menu';
    paused = false;
    round = null;
    board.replaceChildren();
    board.className = '';
    scene.className = '';
    range.value = level || saved.next || 1;
    updateLevel();
    overlay('menu');
}

function soundButton() {
    const button = $('#sound');
    button.textContent = sound ? 'Sesi kapat' : 'Sesi aç';
    button.onclick = () => {
        sound = saved.sound = !sound;
        save();
        audio.enable(sound);
        audio.pop();
        soundButton();
    };
}

$('#help').onclick = () => {
    overlay('help');
    dialog.innerHTML = `<h2 id="dialog-title">Nasıl oynanır?</h2>
        <img class="example" src="/assets/bulmaca/${sorting ? 'tupler' : 'tekne'}.svg" alt="">
        <p>${game.help}</p><button id="sound"></button><button id="back">Tamam</button>`;
    $('#back').onclick = menu;
    soundButton();
};

function start() {
    overlay('');
    audio.enable(sound);
    points = mistakes = elapsed = 0;
    score.textContent = 0;
    paused = false;
    demo = level === 1 && !saved.tutorial;
    remaining = game.duration(level);
    updateClock();
    audio.pop(480);
    beginRound();
    lastTime = performance.now();
    frameId = requestAnimationFrame(frame);
}
$('#start').onclick = start;

function beginRound() {
    scene.className = '';
    state = 'play';
    $('#level-name').textContent = demo ? 'Alıştırma' : level + '. seviye';
    board.inert = false;
    board.replaceChildren();
    elapsed = 0;
    round = game.mount({
        board, level, demo, win, error: () => { mistakes++; audio.pop(170); },
        skip: () => {
            saved.tutorial = true;
            save();
            demo = false;
            beginRound();
        }
    });
}

function pause(expired = false) {
    if (paused || state === 'menu' || state === 'result') return;
    paused = true;
    cancelAnimationFrame(frameId);
    audio.pause();
    round?.release?.();
    overlay('pause');
    dialog.innerHTML = `<h2 id="dialog-title">${expired ? 'Süre doldu' : 'Mola'}</h2>
        <p>${name} · ${level}. seviye</p>
        ${expired ? '' : '<button id="resume">Devam et</button>'}
        <button id="restart">Yeniden başla</button><button id="sound"></button>
        <button id="home">Seviye seç</button>`;
    if (!expired) $('#resume').onclick = resume;
    $('#restart').onclick = start;
    $('#home').onclick = menu;
    soundButton();
}
function resume() {
    overlay('');
    paused = false;
    audio.enable(sound);
    lastTime = performance.now();
    frameId = requestAnimationFrame(frame);
}
$('#pause').onclick = () => pause();
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (state === 'menu' || state === 'result') menu();
    else if (paused) $('#resume')?.click();
    else pause();
});

function updateClock() {
    timer.querySelector('i').style.transform = 'scaleX(' + (remaining / game.duration(level)) + ')';
    timer.classList.toggle('urgent', remaining < 10);
    const time = Math.ceil(remaining) + ' saniye';
    if (timer.getAttribute('aria-label') !== time) timer.setAttribute('aria-label', time);
}

function win() {
    if (state !== 'play') return;
    bonus = demo ? 0 : sorting ? round.bonus() : Math.max(50, 150 - 10 * mistakes);
    if (demo) {
        saved.tutorial = true;
        save();
    }
    state = 'won';
    elapsed = 0;
    board.inert = true;
    scene.className = 'won';
    if (!demo || sorting) celebrate();
}

function celebrate() {
    [523, 659, 784, 1046].forEach((f, i) => audio.pop(f, i * 0.09, 0.19, 0.4));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 85; i++) {
        const bit = document.createElement('i');
        bit.className = 'confetti';
        bit.style.background = 'hsl(' + Math.random()*360 + ',95%,65%)';
        board.append(bit);
        const x = (Math.random() - 0.5) * 92;
        const y = -8 - Math.random() * 23;
        bit.animate([
            { transform: 'translate(0,0)' },
            { transform: 'translate('+ x*0.7 +'cqw,' + y + 'cqh) rotate(190deg)', offset: 0.36 },
            { transform: 'translate('+ x +'cqw,32cqh) rotate(550deg)', opacity: 0 }
        ], {duration: 950 + Math.random() * 530, easing: 'ease-out'}).onfinish = () => bit.remove();
    }
}

function result() {
    state = 'result';
    const stars = Math.max(1, 3 - Math.floor(mistakes / 2) - Number(remaining < 10));
    const id = 'level' + level;
    saved[id] = Math.max(saved[id] || 0, stars);
    saved.next = Math.max(saved.next || 1, Math.min(total, level + 1));
    save();
    overlay('result');
    dialog.innerHTML = `
        <div class="stars" aria-label="${stars} yıldız">${icon('star').repeat(3)}</div>
        <div class="stats"><span>${level}. seviye</span><span>${points} puan</span></div>
        <h2 id="dialog-title">Seviye tamamlandı!</h2>
        <button id="again" aria-label="Tekrar oyna">${icon('reset')} Tekrar</button>
        <button id="exit" aria-label="Seviye seç">Seviye seç</button>
        <button id="next" class="go">${level < total ? 'Sonraki seviye' : 'Seviye seç'} ${icon('next')}</button>`;
    [...dialog.querySelectorAll('.star')].slice(0,stars).forEach((star, i) => {
        star.style.animationDelay = (0.2 + i * 0.39) + 's';
        star.classList.add('earned');
    });
    $('#exit').hidden = level === total;
    $('#again').onclick = start;
    $('#exit').onclick = menu;
    $('#next').onclick = () => {
        if (level === total) return menu();
        level++;
        start();
    };
}

function frame(now) {
    if (paused || state === 'result' || state === 'menu') return;
    const dt = Math.max(0, Math.min(0.15, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;
    if (state === 'play') {
        if (!demo) {
            remaining = Math.max(0, remaining - dt);
            updateClock();
            if (!remaining) return pause(true);
        }
        audio.music(elapsed, sorting);
        round.tick?.(elapsed);
    } else if (state === 'won') {
        const fraction = Math.max(0, Math.min(1, (elapsed - 0.6) / 0.78));
        points = Math.round(bonus * fraction);
        score.textContent = points;
        if (sorting && !demo) round.countdown(bonus - points);
        if (demo && elapsed > (sorting ? 1 : 0.45)) {
            demo = false;
            beginRound();
        } else if (!demo && elapsed > 1.8) return result();
    }
    if (!paused) frameId = requestAnimationFrame(frame);
}
menu();
