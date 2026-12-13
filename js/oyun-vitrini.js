function setupFilters(group, filterData, cards, onChange) {
    const buttons = group.querySelectorAll(`[data-${filterData}]`);

    function selectFilter(button) {
        const category = button.getAttribute(`data-${filterData}`);
        let visibleCount = 0;
        for (const filter of buttons) {
            filter.setAttribute('aria-pressed', String(filter === button));
        }
        for (const card of cards) {
            card.hidden = category !== 'all' && card.dataset.category !== category && card.dataset.skill !== category;
            card.classList.remove('is-playing');
            visibleCount += Number(!card.hidden);
        }
        onChange?.(visibleCount);
    }

    group.addEventListener('click', event => {
        const button = event.target.closest(`[data-${filterData}]`);
        if (button) selectFilter(button);
    });

    selectFilter(group.querySelector('[aria-pressed="true"]'));
    group.hidden = false;
}

const gameFilters = document.querySelector('.filters');
setupFilters(gameFilters, 'filter', document.querySelectorAll('.grid .card'));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
for (const card of document.querySelectorAll('[data-preview-motion]')) {
    const link = card.querySelector('.card-foot a');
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
    const controls = featured.querySelector('.feature-controls');
    const picker = controls.querySelector('.feature-picker');
    const template = featured.querySelector('#feature-slide');
    const firstSlide = stage.querySelector('[data-slide]');
    const slides = [firstSlide];

    for (const card of document.querySelectorAll('.library .card')) {
        const link = card.querySelector('.card-foot a');
        if (link.href === firstSlide.href) continue;

        const slide = template.content.firstElementChild.cloneNode(true);
        const artwork = card.querySelector('.game-art').cloneNode(true);
        const title = card.querySelector('h3').textContent;
        slide.href = link.href;
        slide.setAttribute('aria-label', link.getAttribute('aria-label'));
        slide.classList.add(`category-${card.dataset.category}`);
        slide.querySelector('.pill').textContent = card.querySelector('.category').textContent;
        slide.querySelector('h2').textContent = title;
        slide.querySelector('.hero-copy > p').textContent = card.querySelector('.card-copy > p:not(.category)').textContent;
        slide.querySelector('strong').textContent = card.querySelector('.card-foot strong').textContent;
        artwork.classList.add('feature-art');
        slide.append(artwork);
        slides.push(slide);
    }

    stage.append(...slides.slice(1));
    for (const [index, slide] of slides.entries()) {
        const name = slide.querySelector('h2').textContent;
        picker.add(new Option(`${index + 1}. ${name}`, String(index)));
    }

    const playback = controls.querySelector('.feature-playback');
    const interval = 4500;
    let selected = 0;
    let timer;
    let playing = !reducedMotion.matches;
    let mouseOver = false;

    function show(index) {
        slides[selected].setAttribute('inert', '');
        selected = (index + slides.length) % slides.length;
        slides[selected].removeAttribute('inert');
        picker.value = String(selected);
    }

    function schedule() {
        window.clearTimeout(timer);
        if (!playing || document.hidden || mouseOver
            || stage.contains(document.activeElement) || document.activeElement === picker) return;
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

    function selectManually(index) {
        show(index);
        status.textContent = slides[selected].querySelector('h2').textContent;
        setPlaying(false);
    }

    picker.addEventListener('change', () => selectManually(Number(picker.value)));
    picker.addEventListener('focus', schedule);
    picker.addEventListener('blur', () => window.setTimeout(schedule, 0));
    controls.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button === playback) {
            setPlaying(!playing);
            return;
        }
        selectManually(selected + Number(button.dataset.step));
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
