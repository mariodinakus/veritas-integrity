(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// tab button + section
const tb=document.createElement('button');tb.dataset.t='cross';tb.textContent='Διασταύρωση';$('.tabs').appendChild(tb);
const sec=document.createElement('section');sec.id='t-cross';sec.className='hide';
const AI=[['GPTZero','https://gptzero.me/'],['ZeroGPT','https://www.zerogpt.com/'],['Copyleaks AI','https://copyleaks.com/ai-content-detector'],['Scribbr AI','https://www.scribbr.com/ai-detector/'],['QuillBot AI','https://quillbot.com/ai-content-detector']];
const PL=[['Quetext','https://www.quetext.com/'],['Grammarly','https://www.grammarly.com/plagiarism-checker'],['DupliChecker','https://www.duplichecker.com/'],['Copyleaks','https://copyleaks.com/plagiarism-checker'],['Turnitin (μέσω πανεπιστημίου)','']];
sec.innerHTML=`
<div class="card"><h2>1. Αντιγραφή κειμένου</h2><p class="mute">Αντιγράφεται μόνο το κυρίως κείμενο, χωρίς τη βιβλιογραφία. Πολλά δωρεάν εργαλεία έχουν όριο λέξεων και θα χρειαστεί να το βάλεις σε κομμάτια.</p>
<button class="btn" id="cpAll">Αντιγραφή κειμένου</button> <span id="cpMsg" class="mute"></span>
<div id="chunks" style="margin-top:10px"></div></div>
<div class="row">
<div class="card"><h2>2α. Ανιχνευτές AI</h2><table id="aiT"><tr><th>Εργαλείο</th><th>% AI που έδωσε</th></tr>${AI.map(([n,u])=>`<tr><td><a href="${u}" target="_blank" rel="noopener">${n} ↗</a></td><td><input type="number" min="0" max="100" data-k="${n}" style="width:80px"></td></tr>`).join('')}</table></div>
<div class="card"><h2>2β. Έλεγχοι λογοκλοπής</h2><table id="plT"><tr><th>Εργαλείο</th><th>% ομοιότητας</th></tr>${PL.map(([n,u])=>`<tr><td>${u?`<a href="${u}" target="_blank" rel="noopener">${n} ↗</a>`:n}</td><td><input type="number" min="0" max="100" data-k="${n}" style="width:80px"></td></tr>`).join('')}</table></div>
</div>
<div class="card"><h2>3. Σύνοψη διασταύρωσης</h2><div id="crossSum" class="mute">Συμπλήρωσε τουλάχιστον δύο τιμές.</div></div>
<div class="card"><h2>4. Έλεγχος φράσεων στο διαδίκτυο</h2><p class="mute">Οι πιο χαρακτηριστικές προτάσεις του κειμένου σου. Κάθε κουμπί ψάχνει στο Google την ακριβή φράση σε εισαγωγικά. Αν βρεθεί αυτούσια σε κάποια σελίδα, είναι πραγματική ένδειξη αντιγραφής, πολύ πιο αξιόπιστη από οποιονδήποτε ανιχνευτή AI.</p>
<button class="btn ghost" id="mkPh">Εύρεση φράσεων</button><div id="phr" style="margin-top:10px"></div></div>`;
$('main').appendChild(sec);
// rewire tabs
const all=()=>[...document.querySelectorAll('.tabs button')];
all().forEach(b=>b.onclick=()=>{all().forEach(x=>x.classList.toggle('on',x===b));all().forEach(x=>{const s=$('#t-'+x.dataset.t);if(s)s.classList.toggle('hide',x!==b);});});

const body=()=>$('#doc').value.split(/\n\s*(references|reference list|bibliography|βιβλιογραφία)\s*\n/i)[0].trim();
$('#cpAll').onclick=async()=>{const t=body();if(!t)return alert('Βάλε πρώτα το κείμενό σου.');
  try{await navigator.clipboard.writeText(t);$('#cpMsg').textContent='Αντιγράφηκε ('+t.split(/\s+/).length+' λέξεις).';}catch(e){$('#cpMsg').textContent='Το πρόγραμμα περιήγησης δεν επέτρεψε την αντιγραφή.';}
  const w=t.split(/\s+/),parts=[];for(let i=0;i<w.length;i+=900)parts.push(w.slice(i,i+900).join(' '));
  $('#chunks').innerHTML=parts.length>1?'<span class="mute">Κομμάτια των ~900 λέξεων: </span>'+parts.map((p,i)=>`<button class="btn ghost" data-i="${i}" style="padding:5px 10px;margin:3px">${i+1}</button>`).join(''):'';
  $('#chunks').querySelectorAll('button').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(parts[b.dataset.i]).then(()=>{$('#cpMsg').textContent='Αντιγράφηκε το κομμάτι '+(+b.dataset.i+1)+'.';}));};

function summ(){
  const read=id=>[...document.querySelectorAll(id+' input')].filter(i=>i.value!=='').map(i=>({k:i.dataset.k,v:+i.value}));
  const ai=read('#aiT'),pl=read('#plT');
  const stat=a=>{if(a.length<2)return null;const v=a.map(x=>x.v),m=v.reduce((p,c)=>p+c,0)/v.length;return{m,min:Math.min(...v),max:Math.max(...v),r:Math.max(...v)-Math.min(...v)};};
  const sa=stat(ai),sp=stat(pl);let h='';
  if(sa){const agree=sa.r<=25;
    h+=`<p><b>Ανιχνευτές AI (${ai.length}):</b> μέσος όρος ${sa.m.toFixed(0)}%, εύρος ${sa.min}–${sa.max}%. `+
    (agree?(sa.m>=60?'<span class="pill p-bad">συμφωνούν: υψηλό</span>':sa.m<=25?'<span class="pill p-ok">συμφωνούν: χαμηλό</span>':'<span class="pill p-warn">συμφωνούν: ενδιάμεσο</span>'):'<span class="pill p-warn">διαφωνούν μεταξύ τους</span>')+
    `</p><p class="mute">${agree?'Η συμφωνία δεν είναι απόδειξη: τα εργαλεία εκπαιδεύονται σε παρόμοια δεδομένα και κάνουν τα ίδια λάθη.':'Διαφορά πάνω από 25 μονάδες σημαίνει ότι οι αριθμοί δεν λένε πολλά για αυτό το κείμενο. Μην τους εμπιστευτείς.'}</p>`;}
  if(sp)h+=`<p><b>Λογοκλοπή (${pl.length}):</b> μέσος όρος ${sp.m.toFixed(0)}%, εύρος ${sp.min}–${sp.max}%. ${sp.max>15?'<span class="pill p-bad">έλεγξε τα σημεία που επισημαίνονται</span>':'<span class="pill p-ok">χαμηλό</span>'}</p><p class="mute">Στη λογοκλοπή μετράνε τα συγκεκριμένα αποσπάσματα που βρέθηκαν, όχι το ποσοστό. Η βιβλιογραφία και τα σωστά παρατεθειμένα αποσπάσματα ανεβάζουν το νούμερο χωρίς να είναι πρόβλημα.</p>`;
  $('#crossSum').innerHTML=h||'Συμπλήρωσε τουλάχιστον δύο τιμές σε μία κατηγορία.';$('#crossSum').classList.toggle('mute',!h);
}
sec.addEventListener('input',summ);

$('#mkPh').onclick=()=>{const t=body();if(!t)return alert('Βάλε πρώτα το κείμενό σου.');
  const sents=(t.replace(/\s+/g,' ').match(/[^.!?]+[.!?]/g)||[]).map(s=>s.trim().replace(/\([^)]*\d{4}[^)]*\)/g,'').trim()).filter(s=>{const n=s.split(' ').length;return n>=10&&n<=32&&!/^\d/.test(s);});
  const score=s=>s.split(' ').filter(w=>w.length>6).length;
  const pick=sents.sort((a,b)=>score(b)-score(a)).slice(0,12);
  $('#phr').innerHTML='<table>'+pick.map(s=>{const q=s.split(' ').slice(0,14).join(' ').replace(/[“”"]/g,'');return `<tr><td>${esc(q)}…</td><td style="white-space:nowrap"><a class="btn ghost" style="padding:5px 10px;text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent('"'+q+'"')}">Google ↗</a> <a class="btn ghost" style="padding:5px 10px;text-decoration:none" target="_blank" rel="noopener" href="https://scholar.google.com/scholar?q=${encodeURIComponent('"'+q+'"')}">Scholar ↗</a></td></tr>`;}).join('')+'</table><p class="mute">Αν μια αναζήτηση δεν βγάλει αποτέλεσμα, η φράση δεν υπάρχει αυτούσια σε ευρετηριασμένη σελίδα.</p>';};
})();
