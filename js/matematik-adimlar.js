// An address is a row plus a decimal place, counted from the right.
// Answer checking never uses the expected digit to rank handwriting candidates.
const NotebookSteps = (() => {
    const places = ['birler', 'onlar', 'yüzler', 'binler', 'on binler', 'yüz binler'];
    const units = ['birlik', 'onluk', 'yüzlük', 'binlik', 'on binlik'];
    const digit = (number, column) => Math.floor(number / 10 ** column) % 10;
    const length = n => String(n).length;
    const titleCase = word => word[0].toLocaleUpperCase('tr-TR') + word.slice(1);
    const address = (row, col) => row + ':' + col;
    const label = {result:'Sonuç', first:'İlk çarpım', second:'İkinci çarpım', carry:'Elde',
        regroup:'Onluk bozma', carry1:'İlk elde', carry2:'İkinci elde', sumCarry:'Toplama eldesi'};
    const skill = {
        align:'Basamak hizalama',
        add:'Toplama', addCarry:'Eldeyi toplama', take:'Çıkarma', borrow:'Onluk bozma',
        adjust:'Bozduktan sonra çıkarma', multiply:'Çarpım bilgisi', mulCarry:'Eldeli çarpma',
        carry:'Elde oluşturma', shift:'Basamak kaydırma', sum:'Ara çarpımları toplama', leading:'Yeni basamağa geçme'
    };

    function plan(op, a, b) {
        if (!['+', '-', 'x'].includes(op) || !Number.isInteger(a) || !Number.isInteger(b) ||
            a < 0 || b < 0 || (op === '-' && b>a)) throw new RangeError('Geçersiz işlem');
        const steps = [];
        const long = op === 'x' && b >= 10;
        const columns = op === 'x' ? length(a) + length(b) : Math.max(length(a),length(b)) + Number(op === '+');
        const result = op === 'x' ? a * b : op === '+' ? a + b : a - b;
        const rows = long ? ['carry1','carry2','a','b','sumCarry','first','second','result']
            : [op === '-' ? 'regroup' : 'carry','a','b','result'];

        function push(row, col, value, kind, fields) {
            const step = {key:address(row,col), row, col, value, kind, skill:skill[kind],
                title:label[row] + ' · ' + places[col], ...fields};
            steps.push(step);
            return step;
        }

        // Break a two-digit calculation into an output digit and a carry.
        // The very last carry is already a digit of the answer.
        function write(row, col, total, kind, last, carryRow, carryCol, info) {
            const ones = total % 10, tens = Math.floor(total / 10);
            const model = info.expression + ' = ' + total + '. ' +
                (tens ? 'Sağdaki ' + ones + ' rakamını yaz. ' + tens + ' soldaki basamağa geçer.' : ones + ' yaz.');
            push(row, col, ones, kind, {...info, model});
            if (tens) {
                if (last) {
                    push(row, col + 1, tens, 'leading', {
                        focus:info.focus, prompt:'Kalan rakamı bir sola yaz.',
                        hint:info.expression + ' işleminin onlar basamağını düşün.',
                        model:info.expression + ' = ' + total + '. Solda ' + tens + ' kalır.',
                        material:info.material
                    });
                } else {
                    push(carryRow, carryCol, tens, 'carry', {
                        note:true, focus:info.focus, prompt:'Elde kaç kaldı?',
                        hint:info.expression + ' işleminin sonucunda kaç onluk var?',
                        model:info.expression + ' = ' + total + '. ' + tens + ' elde var.',
                        material:info.material
                    });
                }
            }
            return tens;
        }

        function add(x,y,partials) {
            const n = Math.max(length(x), length(y));
            let carry = 0;
            for (let i=0; i<n; i++) {
                const u = digit(x,i), v = digit(y,i);
                const expression = u + ' + ' + v + (carry ? ' + ' + carry : '');
                const total = u + v + carry;
                carry = write('result',i,total,partials ? 'sum' : carry ? 'addCarry' : 'add',
                    i === n-1, partials ? 'sumCarry' : 'carry', i+1, {
                        focus:[address(partials?'first':'a',i),address(partials?'second':'b',i),
                            carry ? address(partials?'sumCarry':'carry',i) : ''],
                        prompt:titleCase(places[i]) + ' basamağını topla.' + (carry?' Eldeyi unutma.':''),
                        hint:carry ? u + ' ile ' + v + ' toplamına eldeyi ekle.' :
                            u + ' üzerine ' + v + ' ekle. Sağdaki rakam hangisi?',
                        expression, incoming:carry, withoutCarry:(u+v)%10,
                        material:{op:'+',u,v,carry}
                    });
            }
        }

        if (op === '+') add(a,b,false);
        if (op === '-') {
            const upper = Array.from({length:length(a)}, (_,i) => digit(a,i));
            for (let i=0; i<upper.length; i++) {
                const v = digit(b,i);
                const adjusted = upper[i] !== digit(a,i);
                const old = upper[i];
                if (old < v) {
                    let source = i+1;
                    while (upper[source] === 0) source++;
                    // 402 - 175, for example, leaves 3 hundreds, 9 tens and 12 units.
                    for (let j=source; j>i; j--) {
                        const before = upper[j];
                        upper[j]--;
                        upper[j-1] += 10;
                        push('regroup',j,upper[j],'borrow',{
                            note:true, focus:[address('a',j),address('a',j-1)],
                            title:titleCase(units[j]) + ' bozma',
                            prompt:'Bir ' + units[j] + ' verince kaç ' + units[j] + ' kalır?',
                            hint:before + ' ' + units[j] + ' var. Birini 10 ' + units[j-1] + ' yap.',
                            model:before + ' − 1 = ' + upper[j] + '. Sağdaki basamağa 10 ekle.',
                            material:{op:'exchange',u:before,v:1,unit:units[j],small:units[j-1]}
                        });
                    }
                }
                const u = upper[i];
                if (i >= length(result)) continue;
                const expression = u + ' − ' + v;
                push('result', i, u-v, adjusted || u !== old ? 'adjust' : 'take', {
                    focus:[address('a',i), address('b',i)],
                    prompt:titleCase(places[i]) + ' basamağında çıkar.'+(u>old ? ' Bir '+units[i+1]+' aldın.' : ''),
                    hint: u > old ? old + ' sayısına 10 ekledik. Şimdi ' + u + ' içinden ' + v + ' çıkar.' :
                        (adjusted ? 'Bir önceki adımda bu basamak azaldı. ' : '') + expression + ' kaç eder?',
                    model:expression + ' = ' + (u-v) + '. ' + (u-v) + ' yaz.',
                    material:{op:'-',u,v}, reversed:v-old, unadjusted:digit(a,i)-v, adjusted
                });
            }
        }
        if (op === 'x') {
            for (let j=0; j<length(b); j++) {
                const row = !long ? 'result' : j ? 'second' : 'first';
                const v = digit(b,j);
                const carryRow = long ? (j ? 'carry2' : 'carry1') : 'carry';
                if (j) push(row,0,0,'shift',{
                    title:'İkinci çarpım · başlangıç', focus:['b:1'],
                    prompt:'İkinci çarpıma hangi basamaktan başlarsın?',
                    hint:v + ' rakamı ' + (v*10) + ' değerinde. Bir basamak sola geç.',
                    model:'Onlardan başla. Birler boş kalabilir veya oraya 0 yazabilirsin.',
                    material:{op:'shift',u:v,v:10}
                });
                let carry = 0;
                const n = v ? length(a) : 1;
                for (let i=0; i<n; i++) {
                    const u = digit(a,i);
                    const expression = v + ' × ' + u + (carry ? ' + ' + carry : '');
                    const total = v*u + carry;
                    carry = write(row,i+j,total,carry ? 'mulCarry' : 'multiply',i === n-1,
                        carryRow, i+1, {
                            focus:[address('a',i),address('b',j),carry ? address(carryRow,i) : ''],
                            prompt: v ? v + ' × ' + u + ' işlemini yap.' + (carry?' Eldeyi de ekle.':'') : 'Sıfırla çarpınca ne olur?',
                            hint:carry ? 'Çarpımdan sonra ' + carry + ' eldeyi ekle.' :
                                v + ' grup düşün. Her grupta ' + u + ' nesne var.',
                            expression, incoming:carry, withoutCarry:(v*u)%10,
                            material:{op:'x',u,v,carry}
                        });
                }
            }
            if (long) add(a*(b%10),a*Math.floor(b/10)*10,true);
        }
        return {op,a,b,long,columns,result,steps,rows};
    }

    function correction(step, value) {
        if (step.kind === 'shift') return 'İkinci çarpımın başladığı basamağa tekrar bak.';
        if (step.incoming && value === step.withoutCarry) return 'Eldeyi de ekledin mi?';
        if (step.adjusted && value === step.unadjusted) return 'Bu basamakta bir eksilme olmuştu. Tekrar bak.';
        if (step.reversed > 0 && value === step.reversed) return 'Üstteki sayı yetmiyorsa soldan bir onluk al.';
        if (step.kind === 'carry') return 'Sonucun onlar basamağını kontrol et.';
        if (step.kind === 'borrow') return 'Birini sağdaki basamağa verdin. Kaç kaldı?';
        return step.title + ' için tekrar dene.';
    }

    return {plan, correction, places, digit, address, label, skill};
})();
