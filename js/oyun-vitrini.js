function setupFilters(group, filterData, cards) {
    const buttons = group.querySelectorAll(`[data-${filterData}]`);

    group.addEventListener('click', event => {
        const button = event.target.closest(`[data-${filterData}]`);
        if (!button) return;

        const category = button.getAttribute(`data-${filterData}`);
        for (const filter of buttons) {
            filter.setAttribute('aria-pressed', String(filter === button));
        }
        for (const card of cards) {
            card.hidden = category !== 'all' && card.dataset.category !== category;
            card.classList.remove('is-playing');
        }
    });

    group.hidden = false;
}

const gameFilters = document.querySelector('.filters');
setupFilters(gameFilters, 'filter', document.querySelectorAll('.grid .card'));
setupFilters(
    document.querySelector('.materials-categories'),
    'material-filter',
    document.querySelectorAll('.material-card')
);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
for (const card of document.querySelectorAll('[data-preview-motion]')) {
    const link = card.querySelector('a');
    const play = () => {
        if (!reducedMotion.matches) card.classList.add('is-playing');
    };
    const reset = () => {
        if (!card.matches(':hover') && !link.matches(':focus-visible')) {
            card.classList.remove('is-playing');
        }
    };

    card.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') play();
    });
    card.addEventListener('pointerleave', reset);
    link.addEventListener('focus', () => {
        if (link.matches(':focus-visible')) play();
    });
    link.addEventListener('blur', reset);
}

for (const menu of document.querySelectorAll('.top details')) {
    menu.addEventListener('click', event => {
        if (event.target.closest('a')) menu.open = false;
    });
    menu.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.open) {
            menu.open = false;
            menu.querySelector('summary').focus();
        }
    });
}

function updateCurrentPage() {
    const hash = window.location.hash;
    for (const link of document.querySelectorAll('.top nav a[href^="#"]')) {
        if (link.hash === (hash || '#oyunlar')) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    }
}

window.addEventListener('hashchange', updateCurrentPage);
updateCurrentPage();

function setupFeaturedGames(featured) {
    const stage = featured.querySelector('.feature-stage');
    const status = featured.querySelector('.feature-status');
    const slides = [...stage.querySelectorAll('[data-slide]')];
    const controls = featured.querySelector('.feature-controls');
    const dots = [...controls.querySelectorAll('[data-slide-index]')];
    const playback = controls.querySelector('.feature-playback');
    const interval = 4500;
    let selected = 0;
    let timer;
    let playing = !reducedMotion.matches;
    let mouseOver = false;

    function show(index) {
        slides[selected].setAttribute('inert', '');
        dots[selected].removeAttribute('aria-current');
        selected = (index + slides.length) % slides.length;
        slides[selected].removeAttribute('inert');
        dots[selected].setAttribute('aria-current', 'true');
    }

    function schedule() {
        window.clearTimeout(timer);
        if (!playing || document.hidden || mouseOver || stage.contains(document.activeElement)) return;
        timer = window.setTimeout(() => {
            show(selected + 1);
            schedule();
        }, interval);
    }

    function setPlaying(enabled) {
        playing = enabled;
        playback.toggleAttribute('data-paused', !playing);
        playback.setAttribute('aria-label', playing ? 'Otomatik geçişi duraklat' : 'Otomatik geçişi başlat');
        schedule();
    }

    controls.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button === playback) {
            setPlaying(!playing);
            return;
        }
        show(button.hasAttribute('data-step')
            ? selected + Number(button.dataset.step)
            : Number(button.dataset.slideIndex));
        status.textContent = slides[selected].querySelector('h2').textContent;
        setPlaying(false);
    });

    stage.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse') return;
        mouseOver = true;
        schedule();
    });
    stage.addEventListener('pointerleave', () => {
        mouseOver = false;
        schedule();
    });
    stage.addEventListener('focusin', schedule);
    stage.addEventListener('focusout', event => {
        if (!stage.contains(event.relatedTarget)) window.setTimeout(schedule, 0);
    });
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener('change', event => {
        if (event.matches) setPlaying(false);
    });

    controls.hidden = false;
    setPlaying(playing);
}

setupFeaturedGames(document.querySelector('.featured'));

const solarIcon = document.querySelector('.solar-icon');
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        solarIcon.classList.add('is-visible');
        observer.disconnect();
    });
    observer.observe(solarIcon);
} else {
    solarIcon.classList.add('is-visible');
}
