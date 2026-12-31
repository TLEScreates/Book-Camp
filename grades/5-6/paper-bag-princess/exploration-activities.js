/* Touch-first paper theatre. Each lane owns its pointers and state. */
(function(root){'use strict';
const D=root.ExploreActivities, A='../../../assets/dragon-dungeon/', escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),bi=(en,ko)=>escape(en)+'<small>'+escape(ko)+'</small>';
const artMap={book:'castle-1',letter:'forest-3',leaf:'forest-7',shield:'cavern-4'};
const color={red:'#b84340',blue:'#4174b0',green:'#479465',yellow:'#d9a63a',purple:'#8b61a5'};
function picture(art){if(!art)return '';const [kind,val]=art.split(':');if(kind==='monster'||kind==='hero')return '<img alt="" draggable="false" src="'+A+'paper/'+(kind==='monster'?'enemy-':'')+escape(val)+'.webp">';
 if(kind==='scene'){const d=D.byId[val];return d?'<img alt="" draggable="false" src="'+A+'explore/activities/'+d.art+'.webp">':'';}
 const exact=kind==='object'?{key:'key',note:'note',campfire:'campfire',castle:'exploration-preview',forest:'forest-vista',cavern:'cavern-vista',mountain:'mountain-volcano-wall'}[val]:null;
 if(exact)return '<img alt="" draggable="false" src="'+A+'explore/'+exact+'.webp">';
 if(['mushroom','tree','crystal','potion','color','dir','shape','plant','animal','tool','object'].includes(kind)){
 const symbols={dir:{left:'←',right:'→',up:'↑',down:'↓'},shape:{circle:'●',star:'★',square:'■'},animal:{rabbit:'rabbit',bird:'bird',deer:'deer',fish:'fish',frog:'frog',owl:'owl'},tool:{hammer:'hammer',gear:'gear',key:'key',rope:'rope',wood:'wood',stone:'stone'},plant:{rose:'rose',grass:'grass',mushroom:'mushroom',leaf:'leaf',fern:'fern',berry:'berry'},object:{moon:'moon',sun:'sun',tree:'tree',crown:'crown',sword:'sword',ice:'ice',fire:'fire',fish:'fish',rabbit:'rabbit',bird:'bird',stone:'stone',hammer:'hammer',rope:'rope'}};
 if(symbols[kind]?.[val]&&['dir','shape'].includes(kind))return '<span class="paper-symbol">'+symbols[kind][val]+'</span>';
 if(kind==='object'&&val==='fire')return '<span class="paper-token crystal" style="--token:#d26f2b"></span>';if(symbols[kind]?.[val])return '<img alt="" draggable="false" src="'+A+'explore/activities/token-'+symbols[kind][val]+'.webp" onerror="this.hidden=true">';
 return '<span aria-hidden="true" class="paper-token '+kind+'" style="--token:'+ (color[val]||'#b68d53')+'"><i></i></span>';
 }
 if(artMap[kind])return '<span class="paper-token '+kind+'"><i></i></span>';
 return '';
}
const labels={order:['Drag or tap each piece into its place.','조각을 끌거나 눌러 자리에 놓아요.'],sort:['Move each item to its matching place.','물건을 알맞은 곳으로 옮겨요.'],route:['Touch a safe stone to move.','안전한 돌을 눌러 이동해요.'],direction:['Move in the correct direction.','알맞은 방향으로 움직여요.'],connect:['Touch the crystals in order.','수정을 순서대로 눌러요.'],memory:['Watch, then repeat the pattern.','보고 기억한 뒤 순서대로 눌러요.'],echo:['Listen, then repeat the words.','듣고 단어를 순서대로 눌러요.'],hold:['Press and hold until the seal fills.','봉인이 가득 찰 때까지 길게 눌러요.'],lever:['Pull the correct lever.','맞는 레버를 눌러요.'],break:['Break the correct rock.','맞는 돌을 부숴요.'],cut:['Touch the matching leaf or crystal.','맞는 잎이나 수정을 눌러요.'],pick:['Touch the matching object.','알맞은 물건을 눌러요.'],tap:['Touch the matching word.','맞는 단어를 눌러요.']};
function start(container,trial,onFinish){
 const d=trial.def, states=trial.lanes.map(l=>({hero:l.hero,steps:l.steps,index:0,pos:0,correct:0,miss:0,total:l.steps.reduce((a,q)=>a+(q.mode==='sort'&&!q.one?q.items.length:q.answers.length),0),done:false,placed:[],selected:null,locked:false,elapsed:0,previewUntil:0,holdStart:null,started:false,beginElapsed:0,connections:[],mistake:false}));let active=0,ended=false,paused=false,started=performance.now(),last=started,elapsed=0,raf=0,handoff=trial.secret,teacherOpen=false;
 const drag=new Map(),qFor=l=>l.steps[l.index],laneEl=i=>container.querySelector('[data-lane="'+i+'"]');
 const button=(html,attrs='',cls='')=>'<button type="button" class="'+cls+'" '+attrs+'>'+html+'</button>';
 const imagePath=A+'explore/activities/'+d.art+'.webp?v=20261230-10';
 container.innerHTML='<div class="activity-surface '+d.style+' floor-'+d.floor+'"><div class="activity-heading"><div><span class="activity-kind">'+bi(d.risk?'Hazard':'Puzzle',d.risk?'위험':'퍼즐')+'</span><h2>'+bi(d.name,d.ko)+'</h2></div><div class="activity-clock" data-clock>—</div></div><div class="activity-world"><div class="activity-set"><img class="activity-prop" src="'+imagePath+'" alt="" draggable="false"><div class="activity-fx"></div></div><div class="activity-lanes" data-lanes></div></div><footer><span data-instruction>'+bi(d.desc,d.descKo)+'</span><button type="button" data-teacher>'+bi('Teacher','선생님')+'</button><button type="button" data-end>'+bi('Finish now','종료')+'</button></footer><div class="activity-pause" hidden></div></div>';
 const all=container.querySelector('[data-lanes]'),clock=container.querySelector('[data-clock]'),pauseLayer=container.querySelector('.activity-pause');
 function showHandoff(){all.innerHTML='<div class="secret-handoff"><img src="'+A+'paper/'+states[active].hero.id+'.webp" alt=""><h2>'+bi('Player '+states[active].hero.owner+' — your turn!','학생 '+states[active].hero.owner+'번 차례!')+'</h2><p>'+bi('Everyone else, look away. No answers will be revealed.','다른 학생은 화면을 보지 마세요. 정답은 공개되지 않아요.')+'</p>'+button(bi('Ready','준비 완료'),'data-ready-secret','activity-primary')+'</div>';}
 function renderAll(){if(trial.secret&&handoff){showHandoff();return;}all.innerHTML=(trial.secret?[active]:states.map((_,i)=>i)).map(i=>'<section class="activity-lane" data-lane="'+i+'"></section>').join('');all.dataset.count=trial.secret?1:states.length;for(let i=0;i<states.length;i++)if(laneEl(i))render(i);}
 function showPreview(i,q){const l=states[i];if(l.previewUntil||l.started)return;l.previewUntil=performance.now()+Math.max(2300,q.preview.length*900);if(q.mode==='echo'&&root.speechSynthesis&&root.SpeechSynthesisUtterance){try{const u=new SpeechSynthesisUtterance(q.preview.join('. '));u.lang='en-US';u.rate=.78;root.speechSynthesis.speak(u);}catch{}}}
 function render(i){const l=states[i],el=laneEl(i);if(!el)return;if(l.done){el.innerHTML='<div class="lane-done"><img src="'+A+'paper/'+l.hero.id+'.webp" alt=""><h3>'+bi(trial.secret?'Answer saved':'Ready!',trial.secret?'응답 저장':'완료!')+'</h3></div>';return;}
 const q=qFor(l);if(!q)return;const progress=l.steps.map((_,k)=>'<i class="'+(k<l.index?'past':k===l.index?'current':'')+'"></i>').join('');
 const header='<div class="lane-header"><img src="'+A+'paper/'+l.hero.id+'.webp" alt=""><b>'+bi(trial.party?'Whole party':'Player '+l.hero.owner,trial.party?'파티 전체':'학생 '+l.hero.owner+'번')+'</b><div class="lane-progress">'+progress+'</div></div>';
 if(q.preview&&!l.started){showPreview(i,q);el.innerHTML=header+'<h3>'+bi(q.en,q.ko)+'</h3><div class="preview-sequence">'+q.preview.map(id=>{let x=q.items.find(t=>t.id===id);return '<span>'+picture(x?.art)+escape(x?.label||id)+'</span>';}).join('')+'</div><div class="memory-label">'+bi('Remember…','기억해요…')+'</div>';return;}
 const selected=l.selected,placed=l.placed;
 let body='';
 if(q.mode==='order'){
 let sockets=q.answers.map((_,k)=>'<button type="button" data-target="'+k+'" class="socket '+(k===l.pos?'next':'')+'">'+(placed[k]?picture(placed[k].art)+escape(placed[k].label):'<span>'+(k+1)+'</span>')+'</button>').join('');
 body='<div class="sockets '+(d.style==='memories'?'story-sockets':'')+'">'+sockets+'</div>';
 }
 if(q.mode==='sort'){body='<div class="destinations">'+q.targets.map(t=>'<button type="button" class="destination" data-target="'+escape(t)+'"><b>'+escape(t)+'</b><span>'+placed.filter(p=>p.target===t).map(p=>picture(p.art)||'<span>'+escape(p.label)+'</span>').join('')+'</span></button>').join('')+'</div>';}
 if(q.mode==='route'||q.mode==='direction')body+='<div class="route-track"><div class="route-puppet" style="--pos:'+Math.min(90,8+82*l.index/l.steps.length)+'%"><img src="'+A+'explore/back-'+l.hero.id+'.webp" alt=""></div>'+Array.from({length:l.steps.length+1},(_,k)=>'<i class="'+(k<=l.index?'crossed':'')+'"></i>').join('')+'</div>';
 if(q.mode==='connect')body+='<div class="connection-chain">'+l.connections.map(it=>'<span>'+picture(it.art)+escape(it.label)+'</span>').join('<i></i>')+'</div>';
 if(q.mode==='hold')body+='<div class="hold-gauge"><i></i></div>';
 const isDrag=['order','sort'].includes(q.mode);
 body+='<div class="pieces '+q.mode+'">'+q.items.map(it=>{const done=placed.some(p=>p.id===it.id);return button(picture(it.art)+(it.art?.startsWith('animal:')&&d.id==='inscription'?'':escape(it.label)), 'data-piece="'+escape(it.id)+'" '+(done?'disabled':''),'piece '+(selected===it.id?'selected ':'')+(done?'used':'')+(isDrag?'drag-piece':'')+(q.mode==='hold'?' hold-piece':''));}).join('')+'</div>';
 el.innerHTML=header+'<h3>'+bi(q.en,q.ko)+'</h3><div class="activity-playfield">'+body+'</div><div class="lane-help">'+bi(...labels[q.mode])+'</div>';
 }
 function mark(i,good){const el=laneEl(i);if(!el||trial.secret)return;el.classList.remove('good','bad');void el.offsetWidth;el.classList.add(good?'good':'bad');}
 function finishStep(i){let l=states[i];l.index++;l.pos=0;l.placed=[];l.connections=[];l.selected=null;l.started=false;l.previewUntil=0;l.holdStart=null;l.locked=false;if(l.index>=l.steps.length){l.done=true;l.elapsed=Math.max(0.1,elapsed-l.beginElapsed);if(trial.secret){active++;if(active>=states.length){finish(true);return;}handoff=true;states[active].beginElapsed=elapsed;renderAll();return;}if(states.every(x=>x.done)){finish(true);return;}}render(i);}
 function accept(i,id,target){if(ended||paused||handoff)return;const l=states[i],q=qFor(l);if(l.done||l.locked||!q||q.preview&&!l.started)return;const it=q.items.find(x=>x.id===id);if(!it)return;let good=false,advance=false;
 if(q.mode==='order'){if(l.placed.some(x=>x.id===id))return;let expected=q.answers[l.pos];const targetIndex=Number(target);good=targetIndex===l.pos&&(expected.includes(id)||(q.equivalent&&expected.some(e=>q.items.find(x=>x.id===e)?.label===it.label)));if(good){l.placed.push(it);l.pos++;advance=l.pos===q.answers.length;}}
 else if(q.mode==='sort'){if(l.placed.some(x=>x.id===id))return;if(q.one){good=q.answers[0].includes(id);advance=true;}else{const at=q.items.findIndex(x=>x.id===id); // answers keyed by original unshuffled item IDs
 good=(q.mapping?.[id]||q.answers[at]||[]).includes(target);if(good){l.placed.push({...it,target});advance=l.placed.length===q.items.length;}}}
 else {good=q.answers[l.pos]?.includes(id);if(good){l.pos++;if(q.mode==='connect')l.connections.push(it);advance=l.pos===q.answers.length;}else if(q.mode==='route'||q.mode==='direction'){advance=true;}}
 if(good)l.correct++;else l.miss++;
 if(trial.secret&&q.mode!=='order')advance=true; if(trial.secret&&q.mode==='order'&&!good){l.placed.push(it);l.pos++;advance=l.pos===q.answers.length;}
 // Failed stepping stones stop a crossing early; preserve earned partial credit.
 if(!good&&['bridge','river','stones'].includes(d.id)){l.done=true;l.elapsed=elapsed;mark(i,false);setTimeout(()=>{if(ended)return;if(states.every(x=>x.done))finish(true);else render(i);},380);return;}
 l.selected=null;mark(i,good);
 if(advance){l.locked=true;setTimeout(()=>{if(!ended)finishStep(i);},trial.secret?80:300);}
 else render(i);
 }
 function endDrag(e,cancel=false){const info=drag.get(e.pointerId);if(!info)return;drag.delete(e.pointerId);info.ghost?.remove();const l=states[info.i];if(cancel||ended||paused||l.done){l.holdStart=null;return;}if(info.mode==='hold'){l.holdStart=null;return;}if(!info.moved)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');if(target&&target.closest('[data-lane]')===laneEl(info.i))accept(info.i,info.id,target.dataset.target);l.selected=null;}
 container.addEventListener('pointerdown',down);container.addEventListener('pointermove',move);container.addEventListener('pointerup',up);container.addEventListener('pointercancel',cancel);container.addEventListener('click',click);
 function down(e){const b=e.target.closest('[data-piece]'),el=b?.closest('[data-lane]');if(!b||!el||b.disabled||paused||ended||handoff)return;const i=+el.dataset.lane,l=states[i],q=qFor(l);if(l.locked||l.done||[...drag.values()].some(x=>x.i===i))return;if(q.mode==='hold'){e.preventDefault();l.holdStart=performance.now();drag.set(e.pointerId,{i,id:b.dataset.piece,mode:'hold'});try{b.setPointerCapture(e.pointerId);}catch{};return;}if(!['order','sort'].includes(q.mode))return;drag.set(e.pointerId,{i,id:b.dataset.piece,x:e.clientX,y:e.clientY,moved:false,html:b.innerHTML});try{b.setPointerCapture(e.pointerId);}catch{}}
 function move(e){const info=drag.get(e.pointerId);if(!info||info.mode==='hold'||ended)return;if(!info.moved&&Math.hypot(e.clientX-info.x,e.clientY-info.y)>10){info.moved=true;const g=document.createElement('div');g.className='drag-ghost';g.innerHTML=info.html;document.body.append(g);info.ghost=g;}if(info.ghost){info.ghost.style.left=e.clientX+'px';info.ghost.style.top=e.clientY+'px';}}
 function up(e){endDrag(e);}function cancel(e){endDrag(e,true);}
 function click(e){if(ended)return;const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-ready-secret')){handoff=false;renderAll();return;}if(b.hasAttribute('data-teacher')){teacher();return;}if(b.hasAttribute('data-end')){finish(false);return;}if(b.hasAttribute('data-resume')){paused=false;teacherOpen=false;pauseLayer.hidden=true;last=performance.now();return;}if(b.hasAttribute('data-skip')){finish(false,true);return;}
 if(paused||handoff)return;const el=b.closest('[data-lane]');if(!el)return;const i=+el.dataset.lane,l=states[i],q=qFor(l);if(l.done||l.locked||!q)return;
 if(b.hasAttribute('data-piece')){const id=b.dataset.piece;if(q.mode==='hold')return;if(['sort','order'].includes(q.mode)){l.selected=l.selected===id?null:id;render(i);}else accept(i,id,null);}else if(b.hasAttribute('data-target')&&l.selected)accept(i,l.selected,b.dataset.target);
 }
 function teacher(){if(ended||teacherOpen)return;paused=true;teacherOpen=true;for(const x of drag.values())x.ghost?.remove();drag.clear();for(const l of states)l.holdStart=null;pauseLayer.hidden=false;pauseLayer.innerHTML='<div><h2>'+bi('Activity paused','활동 일시 정지')+'</h2>'+button(bi('Resume','계속'),'data-resume','activity-primary')+button(bi('Skip activity — no HP lost','활동 건너뛰기 · 피해 없음'),'data-skip')+'</div>';}
 function tick(now){if(ended)return;raf=requestAnimationFrame(tick);if(paused||handoff){last=now;return;}const dt=Math.min(250,Math.max(0,now-last));last=now;elapsed+=dt/1000;
 if(trial.duration&&elapsed>=trial.duration){finish(false);return;}
 const displayed=trial.duration?Math.ceil(trial.duration-elapsed):Math.floor(elapsed);if(clock.dataset.last!==String(displayed)){clock.dataset.last=String(displayed);clock.innerHTML=bi(displayed+'s','초');}
 for(let i=0;i<states.length;i++){const l=states[i],q=qFor(l);if(l.done||!q)continue;if(trial.secret&&i!==active)continue;
 if(q.preview&&!l.started&&l.previewUntil&&now>=l.previewUntil){l.started=true;render(i);}
 if(l.holdStart){let value=(now-l.holdStart)/(q.seconds*1000);const g=laneEl(i)?.querySelector('.hold-gauge i');if(g)g.style.width=Math.min(100,value*100)+'%';if(value>=1){l.holdStart=null;for(const [p,x] of drag)if(x.i===i){drag.delete(p);x.ghost?.remove();}accept(i,q.items[0].id,null);}}
 }
 }
 function destroy(){ended=true;cancelAnimationFrame(raf);for(const x of drag.values())x.ghost?.remove();drag.clear();container.removeEventListener('pointerdown',down);container.removeEventListener('pointermove',move);container.removeEventListener('pointerup',up);container.removeEventListener('pointercancel',cancel);container.removeEventListener('click',click);try{root.speechSynthesis?.cancel()}catch{};}
 function finish(finished,skip=false){if(ended)return;const r=D.result(trial,states.map(l=>({owner:l.hero.owner,correct:l.correct,total:l.total,miss:l.miss,elapsed:l.elapsed||elapsed})),elapsed,finished);destroy();onFinish(r,skip);}
 renderAll();raf=requestAnimationFrame(tick);return {destroy,teacher,finish,timed:!!trial.duration,extend(seconds){if(trial.duration)trial.duration+=seconds;}};
}
root.PaperActivity={start,picture};
})(globalThis);
