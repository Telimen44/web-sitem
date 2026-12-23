const NotebookTutor = (() => {
    const {plan, places, label, digit, address, correction} = NotebookSteps;
    const modes = {
        free:['Serbest Defter','Kareli deftere yaz, en alttaki cevabı kontrol et.'],
        hint:['İpucu Modu','Kendi sıranla çöz. İstersen ipucu al veya kontrol edip hatalı basamağa dön.'],
        step:['Adım Adım Öğretim','Her adımda bir rakam yaz. Doğru basamaklar yerinde kalır.'],
        model:['Birlikte Öğrenelim','Her yeni beceride önce örneği gör, sonra sen dene. Yardım giderek azalır.'],
        exam:['Değerlendirme','İpucu ve anlık düzeltme yok. Tamamlanan çalışmaların özeti öğretmene gösterilir.']
    };
    const button = (action,text,attr='') => '<button type="button" data-lesson="'+action+'" '+attr+'>'+text+'</button>';
    const choice = (key,name,items) => '<label>'+name+'<select name="'+key+'">'+
        Object.entries(items).map(([id,text]) => '<option value="'+id+'">'+text+'</option>').join('')+'</select></label>';
    const toggle = (name,text,checked=false) => '<label><input type="checkbox" name="'+name+'" '+(checked?'checked':'')+'>'+text+'</label>';
    const settings = [];
    function install() {
        const anchors = document.querySelectorAll('.entry-subtitle,.player-config-title');
        for (const anchor of anchors) {
            const form = document.createElement('section');
            form.className = 'tutor-options';
            form.innerHTML = choice('lesson','Öğretim desteği', Object.fromEntries(Object.entries(modes).map(([k,v])=>[k,v[0]]))) +
                '<p class="lesson-desc"></p><details><summary>Öğretmen ayarları</summary><div class="tutor-settings">'+
                '<fieldset class="help-options"><legend>İpuçları</legend>'+
                choice('when','Otomatik ipucu',{first:'İlk hatada',second:'İkinci hatada',wait:'20 saniye bekleyince',manual:'Sadece isteyince'})+
                choice('limit','En fazla',{model:'Çözümü göster',objects:'Somut örnek',ask:'Yönlendirici soru',tell:'Sözel ipucu',look:'Görsel işaret'})+
                toggle('voice','Sesli yönerge') + toggle('focus','İlgili rakamı işaretle',true)+
                toggle('material','Nesnelerle göster',true)+toggle('adapt','Zorluğu ve tekrarları performansa göre ayarla')+
                '</fieldset><fieldset><legend>Defter</legend>'+
                toggle('notes','Elde ve bozma alanları',true)+toggle('guides','Basamak başlıkları',true)+
                toggle('large','Büyük rakamlar')+toggle('left','Sol el düzeni')+
                toggle('quiet','Sade ekran · puanı ve efektleri gizle')+
                toggle('sound','Doğru sesi')+toggle('badSound','Tekrar deneme sesi')+toggle('party','Kutlama')+
                choice('pen','Kalem',{medium:'Orta',thin:'İnce',bold:'Kalın'})+
                '</fieldset><fieldset><legend>Öğrenci takibi</legend>'+
                toggle('track','Beceri özetini oluştur',true)+
                choice('slot','Özetleri sakla', {'':'Sadece bu oturum',...Object.fromEntries(Array.from({length:12},(_,i)=>[i+1,'Bu cihazda · Profil '+(i+1)]))})+
                '<small>Profil seçerseniz tamamlanan çalışmaların son 12 ders özeti bu tarayıcıda kalır. Cihazı kullananlar erişebilir. El yazısı saklanmaz.</small>'+
                '</fieldset></div></details><div class="past-lessons"></div>';
            anchor.after(form);
            settings.push(form);
            const field = key => form.querySelector('[name="'+key+'"]');
            // Numeric profile keys enumerate first in JS. Explicitly start with
            // the volatile choice, even on shared boards with existing profiles.
            field('slot').prepend(field('slot').querySelector('option[value=""]'));
            field('slot').value = '';
            const update = () => {
                const mode = field('lesson').value;
                form.querySelector('.lesson-desc').textContent = modes[mode][1];
                form.querySelector('details').hidden = mode === 'free';
                form.querySelector('.help-options').hidden = mode === 'exam';
                field('track').disabled = mode === 'exam';
                if (mode === 'exam') field('track').checked = true;
                field('slot').disabled = !field('track').checked;
                const slot = field('slot').value;
                const past = form.querySelector('.past-lessons');
                past.innerHTML = '';
                if (mode !== 'free' && slot && field('track').checked && history(slot).length) {
                    past.innerHTML = button('history','Profil '+slot+' · Geçmiş dersler');
                    past.firstChild.onclick = () => report(null,slot);
                }
            };
            const key = settings.length===1 ? 'destek' : 'p'+(settings.length-1)+'_destek';
            const requested = new URLSearchParams(location.search).get(key);
            const preset = {adim:'step',ipucu:'hint',birlikte:'model',degerlendirme:'exam'};
            if (Object.prototype.hasOwnProperty.call(preset,requested)) field('lesson').value=preset[requested];
            form.onchange = update;
            update();
        }
        document.getElementById('singleConfigBlock').prepend(settings[0]);
    }
    function options(index, count) {
        const data = {};
        settings[count===1 ? 0 : index+1].querySelectorAll('[name]').forEach(input=>{
            data[input.name] = input.type==='checkbox' ? input.checked : input.value;
        });
        if (data.lesson==='free') return null;
        if (!data.track) data.slot = '';
        if (data.lesson==='exam') data.voice=false;
        if (!data.material && data.limit==='objects') data.limit='ask';
        return data;
    }

    function history(slot) {
        if (!slot) return [];
        try {
            const data = JSON.parse(localStorage.getItem('matematik.ders.v1.'+slot));
            return Array.isArray(data) ? data.filter(e => e && e.skills && typeof e.skills==='object' &&
                Object.values(e.skills).every(counts=>Array.isArray(counts) && counts.length===4 && counts.every(Number.isFinite))).slice(-12) : [];
        } catch { return []; }
    }
    function save(session) {
        const slot = session.opt.slot;
        if (!slot || !session.records.length) return;
        const entries = history(slot).filter(e=>e.id!==session.id);
        const totals = summarise(session.records);
        entries.push({id:session.id, date:Date.now(), count:session.records.length, ...totals});
        try {
            localStorage.setItem('matematik.ders.v1.'+slot,JSON.stringify(entries.slice(-12)));
        } catch { session.storageError = true; }
    }
    function summarise(records) {
        const skills = {};
        let correct = 0, independent = 0, total = 0;
        for (const record of records) {
            if (record.ok) correct++;
            for (const item of record.items) {
                const key = item.skill;
                const row = skills[key] || (skills[key]=[0,0,0,0]);
                if (item.skip) { row[3]++; continue; }
                const type = !item.ok ? 2 : item.help ? 1 : 0;
                row[type]++;
                if (type===0) independent++;
                total++;
            }
        }
        return {correct,skills,independent,total};
    }
    function report(session,slot) {
        const dialog = document.createElement('dialog');
        dialog.className = 'lesson-report';
        const past = history(slot);
        const records = session ? session.records : [];
        const totals = session ? summarise(records) : past[past.length-1];
        if (!totals) return;
        const rows = Object.entries(totals.skills || {}).filter(([name])=>Object.values(NotebookSteps.skill).includes(name));
        const weak = rows.filter(([,v])=>v[2]+v[1]>0).sort((a,b)=>(b[1][2]*2+b[1][1])-(a[1][2]*2+a[1][1]))[0];
        const number = n=>Number(n)||0;
        dialog.innerHTML = '<header><h2>'+(session?'Ders özeti':'Profil '+slot+' · Son ders')+'</h2>'+button('close','Kapat')+'</header>'+
            (session && session.storageError ? '<p>Tarayıcı kayda izin vermedi. Özet bu oturumda açık.</p>' : '')+
            '<p>'+(session?records.length:number(totals.count))+' tamamlanan soru · '+number(totals.correct)+' doğru sonuç</p>'+
            (rows.length ? '<table><thead><tr><th>Beceri</th><th>İlk denemede bağımsız</th><th>Destekle / tekrarla</th><th>Hatalı</th><th>Gözlenmedi</th></tr></thead><tbody>'+
             rows.map(([name,counts])=>'<tr><th>'+name+'</th>'+counts.map(n=>'<td>'+number(n)+'</td>').join('')+'</tr>').join('')+
             '</tbody></table><p>Her basamak bir kez sayılır. Boş bırakılan isteğe bağlı notlar ve ara işlemler başarı oranına katılmaz.</p>' :
             '<p>İlk soru tamamlandığında beceriler burada görünecek.</p>')+
            (weak?'<p><strong>Önerilen çalışma</strong> · '+weak[0]+' için 3 benzer örnek çözün. Son örneği yardımsız deneyin.</p>':'')+
            (records.length ? '<h3>Adım kayıtları</h3>'+records.map((r,i)=>'<details><summary>'+(i+1)+'. '+r.question+' · '+(r.ok?'Doğru':'Tekrar çalış')+'</summary>'+
                r.items.map(s=>'<p>'+s.title+' · '+(s.skip?'Gözlenmedi':s.entries.join(' → ')+(s.ok?' ✓':' (beklenen '+s.value+')')+
                (s.level?' · '+s.level:'') )+'</p>').join('')+'</details>').join(''):'')+
            (past.length?'<h3>Profil '+slot+' · Bağımsız adımlar</h3>'+past.map(e=>{
                const ratio = e.total ? Math.round(100*number(e.independent)/number(e.total)) : 0;
                return '<div class="lesson-history">'+new Date(number(e.date)).toLocaleDateString('tr-TR')+
                    '<progress max="100" value="'+ratio+'"></progress> %'+ratio+'</div>';
            }).join('')+button('delete','Bu profilin geçmişini sil'):'')+
            '<footer>'+button('print','Yazdır / PDF olarak kaydet')+'</footer>';
        document.body.append(dialog);
        dialog.onclose = () => dialog.remove();
        dialog.onclick = e => {
            const action=e.target.dataset.lesson;
            if (action==='close') dialog.close();
            if (action==='print') {
                dialog.querySelectorAll('details').forEach(d=>d.open=true);
                window.print();
            }
            if (action==='delete' && confirm('Profil '+slot+' için bu cihazdaki tüm ders özetleri silinsin mi?')) {
                try { localStorage.removeItem('matematik.ders.v1.'+slot); }
                catch { e.target.textContent='Tarayıcı silme izni vermedi'; return; }
                for (const form of settings) {
                    const selector=form.querySelector('[name=slot]');
                    if (selector.value===slot) selector.value='';
                }
                if (session) session.opt.slot='';
                dialog.close();
                settings.forEach(s=>s.onchange());
            }
        };
        dialog.showModal();
    }

    const levels = ['','Görsel işaret','Sözel ipucu','Yönlendirici soru','Nesne modeli','Adımın çözümü'];
    function material(m) {
        const dots = (n,style='') => '<span class="dot-group '+style+'">'+
            Array.from({length:n},()=>'<i></i>').join('')+'</span>';
        if (m.op==='exchange') return '<b>1 '+m.unit+' → 10 '+m.small+'</b>'+dots(10);
        if (m.op==='shift') return '<b>'+m.u+' onluk</b>'+dots(m.u,'rods');
        if (m.op==='-') return '<b>'+m.u+' içinden '+m.v+' çıkar.</b>'+dots(m.u-m.v)+dots(m.v,'taken');
        if (m.op==='x' && !m.v) return '<b>Hiç grup yok. Nesne sayısı sıfır.</b>';
        const base = m.op==='+' ? dots(m.u)+dots(m.v,'others') :
            Array.from({length:m.v},()=>dots(m.u)).join('');
        return '<b>'+(m.op==='+' ? m.u+' + '+m.v : m.v+' grup × '+m.u)+(m.carry ? ' + '+m.carry+' elde':'')+'</b>'+
            base+(m.carry?dots(m.carry,'extra'):'');
    }

    class Lesson {
        constructor(player,q,opt,panel,actions) {
            this.player = player;
            this.q = q;
            this.opt = opt;
            this.actions = actions;
            this.mode = opt.lesson;
            this.guided = ['step','model'].includes(this.mode);
            this.exam = this.mode==='exam';
            this.cap = {look:1,tell:2,ask:3,objects:4,model:5}[opt.limit];
            this.id = Date.now()+'-'+player.index;
            this.records = [];
            this.practised = new Map();
            this.panel = panel;
            panel.classList.add('teaching');
            this.root = document.createElement('section');
            this.root.className = 'lesson'+(opt.left?' lefty':'')+(opt.large?' large':'');
            panel.append(this.root);
            // Browsers may omit the synthetic click after a drawn gesture or
            // for the second student on a touch board. Handle physical taps
            // per pointer and leave keyboard / assistive clicks intact.
            this.root.onclick = e => {
                if (e.detail && (e.pointerType==='touch' || e.sourceCapabilities?.firesTouchEvents)) return;
                this.click(e.target);
            };
            this.root.onpointerdown = e=>{
                const chooseShift=this.guided && this.step?.kind==='shift';
                const command=e.target.closest(chooseShift ? 'button' : 'button[data-lesson]');
                if (e.pointerType==='touch' && command && !command.disabled && !this.tap && this.pointer==null) {
                    this.tap={id:e.pointerId,command};
                } else if (!this.tap) this.down(e);
            };
            this.root.onpointermove = e=>this.move(e);
            this.root.onpointerup = e=>{
                if (this.tap?.id!==e.pointerId) return this.up(e);
                const {command}=this.tap;
                this.tap=null;
                if (command.contains(document.elementFromPoint(e.clientX,e.clientY))) this.click(command);
            };
            this.root.onpointercancel = e => {
                if (this.tap?.id===e.pointerId) this.tap=null;
                if (e.pointerId!==this.pointer) return;
                this.pointer=null;
                this.render();
                this.armTimer();
            };
            this.root.onkeydown = e=>{
                if (e.altKey || e.ctrlKey || e.metaKey) return;
                if (e.key==='Enter' && e.target===this.root) {
                    e.preventDefault();
                    this.root.querySelector('[data-lesson=check]:enabled')?.click();
                } else if (/^[0-9]$/.test(e.key) && !(this.guided && this.step?.kind==='shift')) this.enter(Number(e.key));
                else if (e.key==='Backspace') { e.preventDefault(); this.erase(); }
            };
            this.root.tabIndex = 0;
        }

        nextQuestion() {
            const {q} = this;
            let problem = generateQuestion(q);
            if (!this.opt.adapt || this.exam || !this.last) return problem;
            // Stay within the teacher's operation, digit range and carrying rules.
            const target = this.last.items.find(item=>!item.skip && (!item.ok || item.help));
            const difficulty = p => {
                const steps = plan(q.op,p.num1,p.num2).steps;
                return steps.length + (target && !steps.some(s=>s.kind===target.kind) ? 50 : 0);
            };
            for (let i=0; i<6; i++) {
                const other = generateQuestion(q);
                if (target ? difficulty(other)<difficulty(problem) : difficulty(other)>difficulty(problem)) problem=other;
            }
            return problem;
        }

        start() {
            this.clearInk();
            this.sheet = plan(this.q.op,this.player.num1,this.player.num2);
            this.steps = this.sheet.steps.filter(s=>this.opt.notes || !s.note);
            this.cells = new Map(this.steps.map(s=>[s.key,s]));
            this.values = new Map();
            this.log = new Map();
            this.done = false;
            this.lastCorrect = null;
            this.showInputTip=true;
            this.pos = 0;
            this.startStep(this.guided ? this.steps[0].key : 'result:0');
        }
        get step() { return this.cells.get(this.key); }
        entry(step) {
            if (!this.log.has(step.key)) this.log.set(step.key,{entries:[],level:0,errors:0});
            return this.log.get(step.key);
        }
        startStep(key) {
            this.key=key;
            this.message='';
            this.mistake=false;
            this.level=this.step ? this.entry(this.step).level : 0;
            if (this.mode==='model') {
                const times=this.practised.get(this.step.kind)||0;
                this.level=Math.max(this.level,Math.min(this.cap,times===0?5:times===1?2:0));
                this.entry(this.step).level=this.level;
            }
            this.render();
            this.armTimer();
            if (this.guided && this.opt.voice) this.speak();
        }
        armTimer() {
            clearTimeout(this.timer);
            if (this.step && !this.done && !this.exam && this.opt.when==='wait' && this.level<this.cap) {
                this.timer=setTimeout(()=>{
                    if (!this.ink.length && !document.hidden && !document.querySelector('dialog[open]')) this.hint();
                    else this.armTimer();
                },20000);
            }
        }
        speak(text=this.root.querySelector('.lesson-message').innerText) {
            if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
            const u = new SpeechSynthesisUtterance(text.replaceAll('×',' çarpı ').replaceAll('−',' eksi ').replaceAll('+',' artı ').replaceAll('=',' eşittir '));
            u.lang='tr-TR';
            u.rate=0.87;
            speechSynthesis.cancel();
            speechSynthesis.speak(u);
        }
        hint() {
            if (this.exam || this.done || this.ink.length) return;
            if (!this.step) {
                const missing = this.steps.find(s=>s.row==='result' && this.values.get(s.key)!==s.value);
                if (!missing) {
                    this.message='Yazdıklarını kontrol edebilirsin.';
                    this.render();
                    return;
                }
                this.key=missing.key;
                this.level=this.entry(missing).level;
            }
            this.level=Math.min(this.cap,this.level+1);
            if (this.level===4 && !this.opt.material) this.level=this.cap===5 ? 5 : 3;
            this.entry(this.step).level=this.level;
            this.message='';
            this.render();
            this.armTimer();
            if (this.opt.voice) this.speak();
        }
        wrong(step) {
            const entry=this.entry(step);
            entry.errors++;
            this.key=step.key;
            this.level=entry.level;
            this.mistake=true;
            const show = this.opt.when==='first' || (this.opt.when==='second' && entry.errors>=2);
            if (show && this.level<this.cap) {
                this.level=Math.min(this.cap,Math.max(2,this.level+1));
                if (!this.opt.material && this.level===4) this.level=this.cap===5 ? 5 : 3;
                entry.level=this.level;
            }
            this.message=show && this.level>=2 && this.level<=3 ?
                correction(step,this.values.get(step.key)) : 'Bu basamağı tekrar dene.';
            if (this.opt.badSound && !this.opt.quiet) this.actions.bad();
            this.render();
            this.armTimer();
            if (this.opt.voice) this.speak();
        }
        enter(n) {
            if (this.done || this.pointer!=null) return;
            const key=this.key;
            const retry=this.mistake;
            this.clearInk();
            this.showInputTip=false;
            this.values.set(key,n);
            this.message='';
            this.mistake=false;
            if (!this.guided && !retry) {
                const [row,col]=key.split(':');
                if (+col+1<this.sheet.columns) this.key=address(row,+col+1);
                this.level=this.step ? this.entry(this.step).level : 0;
            }
            this.render();
            this.armTimer();
        }
        erase() {
            if (this.done) return;
            if (this.ink.length) this.clearInk();
            else {
                if (!this.guided && !this.values.has(this.key)) {
                    const [row,col]=this.key.split(':');
                    if (+col>0 && this.values.has(address(row,+col-1))) this.key=address(row,+col-1);
                }
                this.values.delete(this.key);
            }
            this.message='';
            this.level=this.step ? this.entry(this.step).level : 0;
            this.mistake=false;
            this.render();
            this.armTimer();
        }
        advance(skip=false) {
            const s=this.step;
            if (skip && !s.note) return;
            if (skip) this.values.delete(s.key);
            else {
                const value=this.values.get(s.key);
                if (value==null) return;
                this.entry(s).entries.push(s.kind==='shift' ? (value ? 'Birler' : 'Onlar') : value);
                if (value!==s.value) return this.wrong(s);
                this.practised.set(s.kind,(this.practised.get(s.kind)||0)+1);
            }
            this.lastCorrect = skip || s.kind==='shift' ? null : s.key;
            if (++this.pos===this.steps.length) this.finish();
            else this.startStep(this.steps[this.pos].key);
        }
        participating(row) {
            return Array.from(this.values.keys()).some(key=>key.startsWith(row+':'));
        }
        // Optional working is assessed only when supplied. Missing notes are
        // not evidence of a mistake, and a shifted blank means a trailing zero.
        observed(s) {
            if (s.note) return this.values.has(s.key);
            return s.row==='result' || this.participating(s.row);
        }
        actual(s) {
            if (s.kind==='shift' && !this.values.has(s.key)) return 0;
            return this.values.get(s.key);
        }
        checkSheet() {
            if (!this.participating('result')) {
                this.message='Önce sonucunu yaz.';
                this.render();
                return;
            }
            // Catch a right-aligned second product even if it ends in zero.
            if (this.sheet.long && this.participating('second')) {
                const partial=this.sheet.a*Math.floor(this.sheet.b/10);
                if (this.number('second')===partial && !this.exam) {
                    const s=this.cells.get('second:0');
                    this.entry(s).entries.push('Sağa hizalı');
                    return this.wrong(s);
                }
            }
            for (const row of ['first','second','result']) {
                for (let i=0; i<this.sheet.columns; i++) {
                    const key=address(row,i);
                    if (!this.exam && !this.cells.has(key) && this.values.get(key)) {
                        this.key=key;
                        this.mistake=true;
                        this.level=0;
                        this.message=label[row]+' satırında '+places[i]+' basamağına tekrar bak.';
                        this.render();
                        return;
                    }
                }
            }
            // In assessment, a correct partial product written one place
            // too far right is one alignment error, not several failed facts.
            const unshifted=this.exam && this.sheet.long &&
                this.number('second')===this.sheet.a*Math.floor(this.sheet.b/10);
            for (const s of this.steps) {
                if (!this.observed(s)) continue;
                const input=unshifted && s.row==='second' ?
                    (s.kind==='shift' ? 'Birler' : this.values.get(address('second',s.col-1))) : this.actual(s);
                const entry=this.entry(s);
                const mark=input==null?'Boş':input;
                if (entry.entries[entry.entries.length-1]!==mark) entry.entries.push(mark);
                if (!this.exam && input!==s.value) return this.wrong(s);
            }
            this.finish();
        }
        number(row) {
            let n=0;
            for (let col=0; col<this.sheet.columns; col++) {
                n+=(this.values.get(address(row,col))||0)*10**col;
            }
            return n;
        }
        finish() {
            clearTimeout(this.timer);
            this.done=true;
            const items=this.steps.map(s=>{
                const e=this.entry(s);
                const shiftError=s.kind==='shift' && this.number('second')===this.sheet.a*Math.floor(this.sheet.b/10);
                const answer=this.exam ? e.entries[e.entries.length-1] : this.actual(s);
                return {title:s.title,kind:s.kind,skill:s.skill,value:s.kind==='shift'?'Onlar':s.value,entries:e.entries,
                    ok:!shiftError && answer===s.value,skip:!this.observed(s),
                    help:e.errors>0 || e.level>0,level:levels[e.level]};
            });
            const ok=this.sheet.result===this.number('result') && items.every((item,i)=>this.steps[i].row!=='result'||item.ok);
            for (const [key,value] of this.values) {
                const [row,col]=key.split(':');
                if (!this.cells.has(key) && value && ['result','first','second'].includes(row)) {
                    items.push({title:label[row]+' · '+places[col],skill:'Basamak hizalama',entries:[value],value:'boş',ok:false});
                }
            }
            this.last={items,ok,question:this.sheet.a+' '+({x:'×','-':'−','+':'+'}[this.sheet.op])+' '+this.sheet.b+' = '+this.number('result')};
            if (this.opt.track) {
                this.records.push(this.last);
                save(this);
            }
            if (ok) this.player.cntOk++;
            else this.player.cntBad++;
            if (ok && !this.exam && !this.opt.quiet) {
                if (this.opt.sound) this.actions.good();
                if (this.opt.party) this.actions.celebrate();
            }
            this.mistake=false;
            this.message=this.exam ? 'Çalışman kaydedildi.' :
                items.some(i=>i.help&&!i.skip) ? 'Başardın! Şimdi benzer bir soruyu kendin dene.' : 'Tebrikler, doğru çözdün!';
            this.render();
        }

        instruction() {
            if (this.done) return this.message;
            if (this.ink.length) return this.choices.length ? 'Yazdığın rakamı seçerek onayla.' : 'Rakamı tuşlardan seç veya tekrar yaz.';
            const s=this.step;
            if (!s) return this.message || 'Rakamı yaz veya aşağıdan seç.';
            if (this.level===5) return s.model;
            if (this.level>=3) return s.hint;
            if (this.message) return this.message;
            if (this.level===1) return s.kind==='shift' ? 'İkinci çarpanın soldaki rakamına bak.' : 'Önce '+places[s.col]+' basamağına bak.';
            if (this.level===2) return s.kind==='shift' ? 'Çarptığın rakam birlik mi, onluk mu?' : s.prompt;
            if (this.guided) return s.prompt;
            return 'Basamağa dokun. Rakamını yaz veya tuşlardan seç.';
        }
        grid() {
            const {op,a,b,rows,columns}=this.sheet;
            const parts=[];
            const focus=(!this.done && this.opt.focus && !this.exam && (this.guided || this.level)) ? this.step?.focus : [];
            const activeShift=this.guided && this.step?.kind==='shift' && !this.done;
            const headings=['B','O','Y','Bİ','OB','YB'];
            if (this.opt.guides) {
                parts.push('<div class="digit-line headings"><span></span>');
                for (let col=columns-1; col>=0; col--) {
                    parts.push('<span title="'+places[col]+'">'+headings[col]+'</span>');
                }
                parts.push('</div>');
            }
            for (const row of rows) {
                const note=row.startsWith('carry')||row==='regroup'||row==='sumCarry';
                if (note && (!this.opt.notes || (this.guided && !this.steps.some(s=>s.row===row)))) continue;
                const operand=row==='a' || row==='b';
                const sign=row==='b' ? {x:'×','-':'−','+':'+'}[op] : row==='second' ? '+' :
                    ({carry1:'E1',carry2:'E2',sumCarry:'E+',regroup:'Bz',carry:'E'}[row]||'');
                parts.push('<div class="digit-line row-'+row+(note?' notes':'')+'"><span class="sign">'+sign+'</span>');
                for (let col=columns-1; col>=0; col--) {
                    const key=address(row,col);
                    if (operand) {
                        const n=row==='a'?a:b;
                        const value=col<String(n).length?digit(n,col):'';
                        const highlighted=focus && focus.includes(key);
                        const points=op==='+' && !this.exam && this.q.touchPoints && this.q.touchPoints!=='off' &&
                            (this.q.touchPoints!=='bottom' || (row==='a'?a<b:b<=a));
                        const marks = points && value ? this.actions.points[value].map(pt=>
                            '<i class="digit-dot'+(pt.d?' double':'')+'" style="top:'+pt.y*100+'%;left:'+pt.x*100+'%"></i>').join('') : '';
                        parts.push('<span class="operand'+(highlighted?' indicated':'')+'">'+value+marks+'</span>');
                        continue;
                    }
                    const chosen=!this.done && (this.key===key || activeShift && row==='second' && col===1);
                    const visible=!this.guided || this.cells.has(key) || chosen;
                    if (!visible || (note && col===0)) { parts.push('<span></span>'); continue; }
                    const value=this.values.get(key);
                    const name=label[row]+' '+places[col];
                    const contents=chosen && this.ink.length && this.key===key ? '' : (value??'');
                    parts.push('<button type="button" aria-label="'+name+' '+contents+'" class="digit-cell'+
                        (chosen?' current':'')+(chosen && this.mistake?' retry':'')+
                        (this.lastCorrect===key && !this.opt.quiet?' passed':'')+
                        (focus && focus.includes(key) && value!=null?' indicated':'')+
                        (value!=null?' written':'')+'" data-cell="'+key+'" '+
                        (this.done || this.guided && !chosen ? 'disabled':'')+'>'+contents+'</button>');
                }
                parts.push('</div>');
            }
            return '<div class="sum-grid" style="--columns:'+columns+'">'+parts.join('')+'</div>';
        }

        controls() {
            if (this.done) return button('next','Sonraki soru →','class="primary"');
            const shift=this.guided && this.step?.kind==='shift';
            if (shift) return '<div class="shift-choices">'+button('units','Birler')+
                button('tens','Onlar')+button('zero','Birliğe 0 yazıp kaydır')+'</div>';
            const keys=Array.from({length:10},(_,i)=>{
                const n=(i+1)%10;
                return button('num',String(n),'data-n="'+n+'"');
            }).join('');
            const approval=this.ink.length ? '<div class="ink-choices">Okunan'+
                this.choices.map(n=>button('num',n,'data-n="'+n+'"')).join('')+'</div>' : '';
            const submit=this.exam?'Teslim et':this.guided?'Kontrol':'Kontrol et';
            const align=this.mode==='hint' && this.mistake && this.step?.kind==='shift' &&
                !this.values.get(address('second',this.sheet.columns-1)) ?
                button('align','Bir basamak sola taşı'):'';
            return align+approval+'<div class="num-keys">'+keys+'</div><div class="lesson-actions">'+
                button('erase','⌫ Sil','aria-label="Seçili rakamı sil"')+
                (this.guided && this.step.note ? button('skip','Aklımda'):'')+
                button('check',submit,'class="primary" '+(this.ink.length || this.guided && !this.values.has(this.key)?'disabled':''))+
                '</div>';
        }
        render() {
            const title = this.done ? (this.exam ? 'Teslim edildi':'İşlem tamam') :
                this.ink.length ? 'El yazısı' : this.guided && this.step ? this.step.title :
                label[this.key.split(':')[0]]+' · '+places[this.key.split(':')[1]];
            const progress=this.guided && !this.done ? 'Adım '+(this.pos+1)+' / '+this.steps.length : '';
            const split=this.panel.parentElement.classList.contains('split');
            const player=split ? this.player.name+' · ' : '';
            const score=!this.opt.quiet&&!this.exam ? '<span class="lesson-score">✓ '+this.player.cntOk+'</span>' : '';
            const help = !this.exam&&!this.done&&!this.ink.length;
            const nextHint = ['İpucu','Yönlendir','Soru sor',this.opt.material?'Nesneler':'Çözümü gör','Çözümü gör'][this.level];
            const helpLabel=this.level>=this.cap ? 'İpucu sınırı' : nextHint;
            const controls = (this.opt.track && (!this.exam || this.done) ? button('report','Özet','aria-label="Ders özeti"'):'')+
                (document.fullscreenEnabled && !this.player.index ? button('full','⛶','aria-label="Tam ekran" title="Tam ekran"'):'');
            const illustrate=help && this.level>=4 && this.opt.material && this.step?.material;
            const tip=help && this.guided && this.showInputTip && !this.level && !this.mistake
                ? '<small class="write-tip">Okun gösterdiği yere yaz veya tuşlardan seç.</small>' : '';
            const hadFocus = this.root.contains(document.activeElement);
            this.root.innerHTML =
                '<header class="lesson-top"><strong>'+player+modes[this.mode][0]+'</strong>'+score+controls+'</header>'+
                '<div class="lesson-body"><div class="lesson-paper">'+this.grid()+'</div>'+
                '<div class="coach">'+
                '<div class="coach-copy'+(this.mistake?' fix':'')+(this.done?' success':'')+'">'+
                '<div class="lesson-tag"><strong>'+title+'</strong><span>'+progress+'</span></div>'+
                (progress?'<progress max="'+this.steps.length+'" value="'+this.pos+'"></progress>':'')+
                '<div class="lesson-message" role="status">'+this.instruction()+'</div>'+tip+
                (illustrate?'<div class="counters">'+material(illustrate)+
                    button('count',illustrate.op==='shift'?'Onar say':'Say','aria-live="polite"')+'</div>':'')+
                '<div class="help-links">'+(help ? button('hint',helpLabel,
                    this.level>=this.cap?'disabled':''):'')+
                (!this.exam && window.speechSynthesis && !this.ink.length ? button('listen','Dinle'):'')+
                (!this.done && !this.ink.length ? button('pass','Soruyu geç'):'')+'</div></div>'+
                '<div class="lesson-input">'+this.controls()+'</div></div></div>';
            if (this.ink.length) this.paint();
            if (hadFocus) this.root.focus({preventScroll:true});
        }
        click(node) {
            const target=node.closest('button');
            if (!target || target.disabled || this.pointer!=null) return;
            const action=target.dataset.lesson;
            if (action==='count') {
                const dots=Array.from(this.root.querySelectorAll('.dot-group:not(.taken) i'));
                const index=dots.findIndex(dot=>!dot.classList.contains('counted'));
                if (index<0 && dots.length) {
                    dots.forEach(dot=>dot.classList.remove('counted'));
                    target.textContent='Tekrar say';
                } else {
                    if (dots[index]) dots[index].classList.add('counted');
                    const value=String((index+1)*(this.step.material.op==='shift'?10:1));
                    target.textContent=value;
                    if (this.opt.voice) this.speak(value);
                }
                return;
            }
            if (action==='report') { report(this,this.opt.slot); return; }
            if (action==='full') {
                const p=document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
                if (p) p.catch(()=>{});
                return;
            }
            if (action==='listen') { this.speak(); return; }
            if (action==='next' && this.done) { this.actions.next(); return; }
            if (this.done) return;
            if (action==='pass') {
                if ((!this.values.size && !this.pos) || confirm('Bu soruyu kaydetmeden geçmek istiyor musun?')) this.actions.next();
            } else if (action==='align') {
                for (let i=this.sheet.columns-1;i>0;i--) {
                    const value=this.values.get(address('second',i-1));
                    if (value!=null) this.values.set(address('second',i),value);
                    else this.values.delete(address('second',i));
                }
                this.values.delete('second:0');
                this.startStep('result:0');
            } else if (action==='hint') this.hint();
            else if (action==='erase') this.erase();
            else if (action==='num') this.enter(Number(target.dataset.n));
            else if (action==='check') {
                if (this.guided) this.advance();
                else this.checkSheet();
            } else if (action==='skip') this.advance(true);
            else if (this.guided && this.step.kind==='shift') {
                const units=action==='units'||target.dataset.cell==='second:0';
                if (!units && !['tens','zero'].includes(action) && target.dataset.cell!=='second:1') return;
                this.values.set(this.key,units?1:0);
                this.advance();
                if (action!=='zero') {
                    this.values.delete('second:0');
                    this.render();
                }
            } else if (target.dataset.cell && !this.guided && !this.ink.length) this.startStep(target.dataset.cell);
        }

        clearInk() {
            this.pointer=null;
            this.ink=[];
            this.choices=[];
        }
        down(e) {
            const cell=e.target.closest('[data-cell]');
            if (!cell || cell.disabled || this.done || this.pointer!=null ||
                e.button!==0 || (this.guided && this.step.kind==='shift')) return;
            if (this.ink.length && cell.dataset.cell!==this.key) return;
            e.preventDefault();
            this.pointer=e.pointerId;
            this.rect=cell.getBoundingClientRect();
            this.cell=cell.dataset.cell;
            this.path=[];
            if (e.isTrusted) this.root.setPointerCapture?.(e.pointerId);
            this.move(e);
            clearTimeout(this.timer);
        }
        move(e) {
            if (this.pointer!==e.pointerId) return;
            const r=this.rect;
            const clamp=t=>Math.max(0,Math.min(100,t));
            this.path.push([clamp(100*(e.clientX-r.left)/r.width),clamp(100*(e.clientY-r.top)/r.height)]);
            if (this.path.length>1) this.paint(this.path);
        }
        paint(pending) {
            const cell=this.root.querySelector('[data-cell="'+(pending?this.cell:this.key)+'"]');
            if (!cell) return;
            const lines=pending ? this.ink.concat([pending]) : this.ink;
            const weight={thin:4,medium:6,bold:9}[this.opt.pen];
            cell.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
                lines.map(points=>'<polyline stroke-width="'+weight+'" points="'+points.map(p=>p.join(',')).join(' ')+'"/>').join('')+'</svg>';
        }
        up(e) {
            if (this.pointer!==e.pointerId) return;
            this.move(e);
            this.pointer=null;
            const [x,y]=this.path[0];
            if (!this.path.some(([u,v])=>Math.hypot(x-u,y-v)>9)) {
                if (!this.guided && !this.ink.length) this.startStep(this.cell);
                else this.render();
                return;
            }
            this.key=this.cell;
            this.ink.push(this.path);
            this.choices=NotebookPen.candidates(this.ink);
            this.render();
        }
        destroy() {
            clearTimeout(this.timer);
            this.panel.classList.remove('teaching');
            this.root.remove();
            settings.forEach(s=>s.onchange());
        }
    }

    return {install, options, Lesson};
})();
