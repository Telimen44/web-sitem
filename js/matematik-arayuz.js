// Common touch controls. SVG symbols have a text equivalent on the button.
const NotebookUI = (() => {
    const paths = {
        back:'M15 5l-7 7 7 7', next:'M4 12h16m-7-7 7 7-7 7',
        pass:'M5 5l10 7-10 7zM19 5v14',
        play:'M6 4l14 8-14 8z', check:'M4 12l5 5L20 6',
        erase:'M9 5h12v14H9l-7-7zM11 9l6 6m0-6-6 6',
        keys:'M2 5h20v14H2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8',
        write:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
        hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
        listen:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
        report:'M4 3h16v18H4zM8 16v-3m4 3V8m4 8v-6',
        more:'M5 12h.1M12 12h.1M19 12h.1',
        full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
        skip:'M18 6L6 18m0-8v8h8', align:'M4 12h16M11 5l-7 7 7 7',
        one:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
        two:'M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M2 20a6.5 6 0 0 1 13 0M16 5a3 3 0 0 1 0 6m1 3q5 0 5 6',
        settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
        star:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4L7 14.5l-5-5 7-1z',
        undo:'M9 5l-6 6 6 6M4 11h10a6 6 0 0 1 6 6v2',
        bin:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
        eraser:'M3 13l10-10 8 8-10 10H9l-6-6zM7 9l8 8m-4 4h10'
    };
    function icon(key) {
        return '<svg aria-hidden="true" class="book-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+
            (key==='more'?4:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
    }
    function setup() {
        const entry=document.getElementById('entryScreen');
        entry.querySelector('.home-link').setAttribute('aria-label','Ana sayfa');
        const mode=document.getElementById('modeCards');
        mode.previousElementSibling.remove();
        entry.querySelector('.entry-title').after(mode);
        entry.querySelector('.entry-title').previousElementSibling.remove();
        entry.querySelector('.entry-subtitle').hidden=true;
        entry.querySelector('.entry-title').insertAdjacentHTML('afterbegin',icon('write'));
        const start=document.getElementById('startBtn');
        start.innerHTML=icon('play')+'Başla';
        for (const item of mode.children) {
            const one=item.dataset.players==='1';
            item.innerHTML=icon(one?'one':'two')+(one?'Tek kişi':'İki kişi');
        }
        for (const card of entry.querySelectorAll('[data-op]')) {
            const op=card.dataset.op;
            card.querySelector('.icon').textContent={'+':'+','-':'−','x':'×'}[op];
            card.closest('.cards-row').classList.add('op-row');
        }
        for (const card of entry.querySelectorAll('.digit-card[data-val]')) {
            card.querySelector('.icon').textContent=['','5','24','136'][+card.dataset.val];
            card.querySelector('.label').textContent=card.dataset.val+' basamak';
            card.closest('.cards-row').classList.add('digit-row');
        }
        for (const item of entry.querySelectorAll('.sel-card')) {
            item.setAttribute('role','button');
            item.tabIndex=0;
            item.addEventListener('keydown',e=>{
                if (e.key===' ' || e.key==='Enter') { e.preventDefault(); if (!e.repeat) item.click(); }
            });
        }
        for (const el of document.querySelectorAll('.controls button')) {
            const key=el.dataset.action;
            const text=el.title||'Kontrol et';
            el.setAttribute('aria-label',text);
            el.innerHTML=icon({tool:'eraser',clear:'bin',next:'next',undo:'undo',check:'check'}[key]);
        }
        const back=document.getElementById('gameBackBtn');
        back.innerHTML=icon('back');
        back.setAttribute('aria-label','Seçim ekranına dön');
        // Do not let board gestures become browser commands. Keep single-finger
        // scrolling on the entry page and inside teacher reports.
        for (const type of ['contextmenu','dblclick','dragstart','gesturestart','gesturechange']) {
            document.addEventListener(type,e=>e.preventDefault(),{capture:true,passive:false});
        }
        document.addEventListener('touchmove',e=>{
            if (e.touches.length>1 && e.cancelable) e.preventDefault();
        },{passive:false});
        document.addEventListener('wheel',e=>{
            if (e.ctrlKey || e.metaKey) e.preventDefault();
        },{passive:false});
        // A board may suppress the native click after a pen stroke or two
        // simultaneous touches. Use pointerup for touch, preserving scrolling.
        const touches=new Map();
        const target=event=>event.target.closest('button,.sel-card,summary');
        let lastButton=null, lastTime=0, backTime=-1000;
        // Changing screens under the release point must not activate the
        // home link (or a number key) via a delayed synthetic click.
        document.addEventListener('touchend',e=>{
            if (target(e) && e.cancelable) e.preventDefault();
        },{capture:true,passive:false});
        function repeated(item) {
            const time=performance.now();
            const repeat=item===lastButton && time-lastTime<340;
            lastButton=item;
            lastTime=time;
            return repeat;
        }
        document.addEventListener('pointerdown',e=>{
            const item=target(e);
            if (!item) lastButton=null;
            if (e.pointerType==='touch' && item && !item.closest('.lesson') && !item.disabled) {
                touches.set(e.pointerId,{item,x:e.clientX,y:e.clientY});
            }
        },true);
        document.addEventListener('pointercancel',e=>touches.delete(e.pointerId),true);
        document.addEventListener('pointerup',e=>{
            const tap=touches.get(e.pointerId);
            if (!tap) return;
            touches.delete(e.pointerId);
            if (Math.hypot(tap.x-e.clientX,tap.y-e.clientY)>14 ||
                !tap.item.contains(document.elementFromPoint(e.clientX,e.clientY))) return;
            if (!repeated(tap.item)) tap.item.click();
        },true);
        document.addEventListener('click',e=>{
            const item=target(e);
            if (item===back) backTime=performance.now();
            if (e.target.closest('.home-link') && performance.now()-backTime<700) {
                e.preventDefault();
                return;
            }
            if (!item || item.closest('.lesson')) return;
            if (item.getAttribute('aria-disabled')==='true' ||
                (e.detail && (e.pointerType==='touch' || e.sourceCapabilities?.firesTouchEvents || repeated(item)))) {
                e.preventDefault();
                e.stopImmediatePropagation();
            }
        },true);
    }
    return {icon,setup};
})();
