const dialog = document.querySelector('.activity-dialog');

if (dialog && typeof dialog.showModal === 'function') {
    const title = dialog.querySelector('h2');
    const preview = document.createElement('img');
    const pdfDownload = dialog.querySelector('[data-download="pdf"]');
    const imageDownload = dialog.querySelector('[data-download="image"]');
    dialog.querySelector('.activity-preview').append(preview);

    document.querySelector('.activity-grid').addEventListener('click', event => {
        const page = event.target.closest('.activity-page');
        if (!page || event.defaultPrevented || event.button !== 0
            || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        const thumbnail = page.querySelector('img');
        title.textContent = page.querySelector('span').textContent;
        preview.alt = thumbnail.alt;
        preview.width = Number(thumbnail.getAttribute('width'));
        preview.height = Number(thumbnail.getAttribute('height'));
        preview.src = page.dataset.preview;
        pdfDownload.href = page.dataset.pdf;
        imageDownload.href = page.href;
        dialog.showModal();
        dialog.scrollTop = 0;
    });

    dialog.addEventListener('close', () => {
        preview.removeAttribute('src');
    });
}
