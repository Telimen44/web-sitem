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
