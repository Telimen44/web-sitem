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
            <div id="level-name"></div>
            <div id="task">${game.task}</div>
            <div class="timer" role="timer">${icon('time')}<span></span></div>
            <div class="score"><span>0</span> puan</div>
        </header>
        <section id="board" aria-label="Oyun alanı"></section>
        <button id="pause" aria-label="Duraklat">${icon('pause')}</button>
    </div>
    <div id="shade">
        <section id="panel" role="dialog" aria-modal="true" aria-labelledby="heading">
            <div id="menu">
                <nav>
                    <a href="/#oyunlar" class="close-link" aria-label="Oyunlara dön">${icon('back')}</a>
                    <button id="volume"></button>
                    <button id="fullscreen" aria-label="Tam ekran">${icon('full')}</button>
                </nav>
                <div class="sheet">
                    <h1 id="heading">${name}</h1>
                    <p class="skills">${game.task}</p>
                    <div id="segments" role="group" aria-label="Seviye seç"></div>
                </div>
                <div class="menu-actions">
                    <button id="help">Nasıl oynanır?</button>
                    <button id="start" class="go" aria-label="Oyna">${icon('play')} Oyna <small></small></button>
                    <button id="options">${icon('options')} Ayarlar</button>
                </div>
            </div>
            <div id="dialog" hidden></div>
        </section>
    </div>`;

const shade = $('#shade');
const scene = $('#scene');
const panel = $('#panel');
const dialog = $('#dialog');
const board = $('#board');

const score = $('.score span');
const timer = $('.timer');
let level, state, round, elapsed, remaining, demo, mistakes, points, paused, bonus;
let lastTime = 0, frameId;
let sound = saved.sound !== false;
const fullscreen = $('#fullscreen');
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.onclick = async () => {
    try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
    } catch { fullscreen.hidden = true; }
};
document.addEventListener('fullscreenchange', () => {
    const active = !!document.fullscreenElement;
    fullscreen.innerHTML = icon(active ? 'shrink' : 'full');
    fullscreen.setAttribute('aria-label', active ? 'Tam ekrandan çık' : 'Tam ekran');
});

function updateSound() {
    $('#volume').innerHTML = icon(sound ? 'sound' : 'mute');
    $('#volume').setAttribute('aria-label', sound ? 'Sesi kapat' : 'Sesi aç');
}
function toggleSound() {
    sound = saved.sound = !sound;
    save();
    audio.enable(sound);
    audio.pop();
    updateSound();
}
updateSound();
$('#volume').onclick = toggleSound;

const tiles = Array.from({length:total}, (_, index) => {
    const tile = document.createElement('button');
    tile.textContent = index + 1;
    tile.onclick = () => {
        level = index + 1;
        updateLevel();
        audio.enable(sound);
        audio.pop(400 + level * 14);
    };
    $('#segments').append(tile);
    return tile;
});

function updateLevel() {
    $('#start small').textContent = level + '. seviye';
    tiles.forEach((tile, i) => {
        const complete = Boolean(saved['level' + (i + 1)]);
        tile.classList.toggle('passed', complete);
        tile.setAttribute('aria-label', (i+1) + '. seviye' + (complete ? ', tamamlandı' : ''));
        tile.setAttribute('aria-pressed', level === i + 1);
    });
    main.classList.toggle('symbols', !!saved.symbols);
    main.classList.toggle('timed', !!saved.timed);
}

function overlay(kind) {
    panel.className = kind;
    shade.hidden = !kind;
    scene.inert = !!kind;
    scene.hidden = Boolean(kind) && state === 'menu';
    $('#menu').hidden = kind !== 'menu';
    dialog.hidden = kind === 'menu' || !kind;
    panel.setAttribute('aria-labelledby', kind === 'menu' ? 'heading' : 'dialog-title');
    if (kind) panel.scrollTop = 0;
    if (kind && kind !== 'menu') panel.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], {duration:180});
}

function menu() {
    state = 'menu';
    paused = false;
    round = null;
    board.replaceChildren();
    board.className = '';
    scene.className = '';
    level = Math.min(total, Math.max(1, level || saved.next || 1));
    updateLevel();
    overlay('menu');
}

$('#options').onclick = () => {
    overlay('options');
    dialog.innerHTML = `<h2 id="dialog-title">Oyun ayarları</h2>
        <label><input type="checkbox" id="timed"> Süre ve puan</label>
        ${sorting ? '<label><input type="checkbox" id="symbols"> Toplarda simgeler</label>' : ''}
        <label><input type="checkbox" id="tutorial"> İlk seviyede örnek göster</label>
        <button class="go" id="back">Tamam</button>`;
    $('#timed').checked = !!saved.timed;
    if (sorting) $('#symbols').checked = !!saved.symbols;
    $('#tutorial').checked = !saved.tutorial;
    $('#back').onclick = () => {
        saved.timed = $('#timed').checked;
        if (sorting) saved.symbols = $('#symbols').checked;
        saved.tutorial = !$('#tutorial').checked;
        save();
        menu();
    };
};

$('#help').onclick = () => {
    overlay('help');
    dialog.innerHTML = `<h2 id="dialog-title">Nasıl oynanır?</h2>
        <p>${game.help}</p><button id="example">Örneği göster</button>
        <button id="back" class="go">Tamam</button>`;
    $('#back').onclick = menu;
    $('#example').onclick = () => start(true);
};

function start(example = false) {
    overlay('');
    audio.enable(sound);
    points = mistakes = elapsed = 0;
    score.textContent = 0;
    paused = false;
    demo = example || (level === 1 && !saved.tutorial);
    remaining = game.duration(level);
    updateClock();
    audio.pop(480);
    beginRound();
    lastTime = performance.now();
    frameId = requestAnimationFrame(frame);
}
$('#start').onclick = () => start();

function beginRound() {
    scene.className = demo ? 'demo' : '';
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
    $('#restart').onclick = () => start();
    $('#home').onclick = menu;
    const soundControl = $('#sound');
    soundControl.textContent = $('#volume').getAttribute('aria-label');
    soundControl.onclick = () => {
        toggleSound();
        soundControl.textContent = $('#volume').getAttribute('aria-label');
    };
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
    const seconds = Math.ceil(remaining);
    timer.querySelector('span').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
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
    for (let i = 0; i < 40; i++) {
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
        <div class="stats"><span>${level}. seviye</span>${saved.timed ? '<span>' + points + ' puan</span>' : ''}</div>
        <h2 id="dialog-title">Seviye tamamlandı!</h2>
        <button id="again" aria-label="Tekrar oyna">${icon('reset')} Tekrar</button>
        <button id="exit" aria-label="Seviye seç">Seviye seç</button>
        <button id="next" class="go">${level < total ? 'Sonraki seviye' : 'Seviye seç'} ${icon('next')}</button>`;
    [...dialog.querySelectorAll('.star')].slice(0,stars).forEach((star, i) => {
        star.style.animationDelay = (0.2 + i * 0.39) + 's';
        star.classList.add('earned');
    });
    $('#exit').hidden = level === total;
    $('#again').onclick = () => start();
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
        if (!demo && saved.timed) {
            remaining = Math.max(0, remaining - dt);
            if (Math.ceil(remaining + dt) !== Math.ceil(remaining)) updateClock();
            if (!remaining) return pause(true);
        }
        audio.music(elapsed, sorting);
        round.tick?.(elapsed);
    } else if (state === 'won') {
        const fraction = Math.max(0, Math.min(1, (elapsed - 0.6) / 0.78));
        points = Math.round(bonus * fraction);
        score.textContent = points;
        if (sorting && !demo && saved.timed) round.countdown(bonus - points);
        if (demo && elapsed > (sorting ? 1 : 0.45)) {
            demo = false;
            beginRound();
        } else if (!demo && elapsed > 1.8) return result();
    }
    if (!paused) frameId = requestAnimationFrame(frame);
}
menu();
