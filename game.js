const weapons = {Knight:['Longsword','Spear'], Archer:['Longbow','Crossbow']};
const descriptions = {
 Longsword:'Riposte cards · Challenge the Red Knight in single combat.',
 Spear:'Reach cards · Hold a contested lane for less stamina.',
 Longbow:'Volley cards · Spend two arrows to contest a whole wave.',
 Crossbow:'Heavy bolt cards · Fire one loaded bolt, then find time to reload.'
};
function recruit(role, weapon) {
 return {role,weapon,turn:0,hp:3,stamina:3,ammo:weapon==='Longbow'?5:3,loaded:true,log:[],learning:[],grammar:[]};
}
function encounter(s) {
 const sword=s.weapon==='Longsword', bow=s.weapon==='Longbow';
 const card=(name,result,effects={},available=true)=>({name,result,effects,available});
 const scene=(title,report,reading,...cards)=>({title,report,reading,cards:cards.filter(Boolean)});
 if(s.role==='Knight') switch(s.turn){
 case 0:return scene('The broken stair','The red shields are giving ground, though their banner still flies above the stair. Sergeant Wren is holding the landing. Beyond him, the ram rolls towards the gate.','Although the shields yield ground, the banner tells you that the stair is still contested.',
 card(sword?'Guard Wren’s flank · 1 stamina':'Play Reach beside Wren','Your two blue shields remain together. Wren can lead a sortie at the next bell.',{ally:true,stamina:sword?-1:0}),
 card('Contest the red banner','You seize the landing and rally the watch. Wren takes the other stair and loses touch with you.',{rally:true}));
 case 1:return scene('The ram beneath the arch',s.ally?'Wren offers to lead a sortie, provided you hold the blue banner here. The gate crew could also delay the ram, though doing so would exhaust their guard.':'Wren is on the far stair. The gate crew can delay the ram if you take their watch. Your captured banner has bought a moment to recover instead.', 'Delay buys one extra passage through the side door later in the siege.',
 s.ally&&card('Give Wren the sortie','The ram stalls. Wren returns too tired to shield you in the duel.',{ram:true,tired:true}),
 card('Take the gate watch · 2 stamina','The crew wins a whole bell. The side passage will stay open for the retreat.',{ram:true,stamina:-2},s.stamina>=2),
 card('Recover behind the gate · +1 stamina','Your breath returns as the ram reaches the gate. Its frame blocks the side passage.',{stamina:1}));
 case 2:return scene('The Red Knight','A red gauntlet lands at your feet. The herald promises safe passage to Wren’s company only if its champion wins the bout. Beyond the ring, the enemy banner keeps moving.','Only if sets a condition. Accepting the challenge alone earns no concession.',
 card(sword?'Play Riposte · 1 stamina':'Play Reach · 1 stamina','Your weapon card wins the bout. The Red Knight leaves the field and his herald honours the pledge.',{champion:true,stamina:-1},s.stamina>=1),
 s.ally&&!s.tired&&card('Call Wren into the ring','Wren takes the champion’s token in your stead. He leaves the ring exhausted.',{champion:true,tired:true}),
 card('Break off and recover · +1 stamina','The Red Knight claims the ring and rides towards the final gate.',{stamina:1}));
 case 3:return scene('Under the portcullis', 'The last blue company is still outside. '+(s.champion?'The herald grants them passage, but someone must open the wicket. ':'The Red Knight disputes their passage. ')+(s.ram?'The delayed ram leaves the side door clear.':'The ram has sealed the side door.'),'Still outside means the company needs a route through the gate, even after a successful duel.',
 (s.ram||s.champion)&&card(s.ram?'Open the side passage':'Claim the herald’s pledge','The blue company forms up inside the yard. Its captain owes you a turn of aid.',{company:true}),
 card(sword?'Guard the crossing · 2 stamina':'Hold the crossing · 1 stamina','The company makes it through. You spend the last moments of the watch defending the arch.',{company:true,stamina:sword?-2:-1},s.stamina>=(sword?2:1)),
 card('Drop the iron grate','The grate holds for another bell. The company takes the mountain road and leaves the battle.',{bar:true}));
 case 4:return scene('The fifth bell',s.ram||s.bar?'The gate stands. The enemy calls up its last wave. You can contest the outer ward or give it up to prepare the keep.':'The gate splinters. The blue banner falls back to the inner yard. One bell remains to prepare a final stand.','To concede the outer ward is to give up that ground deliberately. The keep can still hold.',
 s.company&&card('Rally the blue company','The company takes up your standard. A fresh reserve will join the last contest.',{reserve:true}),
 card('Contest the banner · 1 health','You take a wound, but the watch holds the banner for the last contest.',{hp:-1,rally:true}),
 card('Fall back to the keep · recover','The outer ward is conceded. The keep doors are ready and you catch your breath.',{fallback:true,stamina:2}));
 case 5:return finale(s);
 }
 switch(s.turn){
 case 0:return scene('Under the red shields','A ladder company reaches the wall next bell unless challenged. Across the ravine a red marksman contests the gallery. You have time to challenge one banner.','Unless challenged sets a deadline. The threat you leave in play survives this bell.',
 card(bow?'Volley at the ladder wave · 2 arrows':'Contest the ladder with a heavy bolt','The ladder company loses its banner. Only the advance guard will reach the wall.',{ladder:true,ammo:bow?-2:-1,loaded:false}),
 card('Duel the gallery marksman','The red marksman withdraws. The gallery is yours, but a second ladder reaches the wall.',{clear:true,ammo:-1,loaded:false}));
 case 1:return scene('The shattered gallery',(s.clear?'The gallery is clear.':'The red marksman still contests the exposed gallery.')+' A shield bearer guards the stair. He can escort you, provided someone accepts the loss of his post.','Provided introduces the price of an escort. The same shield bearer cannot guard both places.',
 card('Claim the gallery alone'+(s.clear?'':' · 1 health'),'You reach the gallery overlooking the ram. The shield bearer stays at the stair.',{gallery:true,guard:true,hp:s.clear?0:-1,loaded:true}),
 card('Take the escort','The shield bearer gets you to the gallery unharmed. The stair is left unguarded.',{gallery:true,loaded:true}),
 card('Stay by the stair and recover','You prepare your weapon beside the shield bearer. The gallery remains out of reach.',{guard:true,loaded:true,stamina:1}));
 case 2:return scene('Boots on the wall',(s.ladder?'Only the advance guard clears the parapet.':'Two red banners rise above the ladders.')+' '+(s.guard?'Your shield bearer still holds the stair.':'The shield bearer is at the gallery, too far to intervene.'),'Only limits the size of the wave. A second banner commits a second company.',
 s.guard&&card('Rally the stair guard','Together you turn the ladder tokens back. The wall and its ammunition chest remain yours.',{wall:true}),
 card(bow?'Play Volley · 2 arrows':'Play Heavy Bolt · 1 bolt',bow||s.ladder?'The last red banner falls back. You retain the wall.':'One banner falls back. The second claims the parapet and you withdraw to the tower.',{wall:bow||!!s.ladder,ammo:bow?-2:-1,loaded:false},s.ammo>=(bow?2:1)&&(bow||s.loaded)),
 card('Yield the wall and ready your weapon','You bar the tower door. The red banner flies over the ammunition chest.',{loaded:true}));
 case 3:return scene('The ram resumes',(s.wall&&s.gallery?'From the gallery you can contest the ram directly.':'Your window shows the blue sortie banner. The ram itself is out of view.')+' The sortie will advance only on your signal. Signalling commits the stair reserve.', 'Only on your signal makes the sortie conditional. The crew is waiting for a decision.',
 s.wall&&s.gallery&&card(bow?'Contest the ram · 2 arrows':'Contest the ram · loaded bolt','The ram loses its turn. The outer gate holds into the final watch.',{ram:true,ammo:bow?-2:-1,loaded:false},s.ammo>=(bow?2:1)&&(bow||s.loaded)),
 s.guard&&card('Signal the sortie','The reserve delays the ram. The shield bearer leaves his post to join them.',{ram:true,guard:false}),
 card('Ready for the inner yard','Your weapon is ready when the gate gives way. The fight moves into the yard.',{loaded:true,stamina:1}));
 case 4:return scene('One errand',(s.ram?'The gate still holds.':'The ram has breached the gate.')+' Your runner can fetch help or warn the gate company before the final bell. '+(s.wall?'The ammunition chest is accessible.':'The ammunition chest is behind the red banner.'),'Before the bell sets a deadline. The runner has time to return from one errand.',
 s.wall&&card('Fetch ammunition','The runner returns with ammunition. You have time to ready your weapon.',{ammo:2,loaded:true}),
 card('Call for a shield bearer','A fresh shield bearer joins you. Your weapon is ready behind the blue shield.',{reserve:true,loaded:true}),
 card('Warn the gate company','The company reaches the keep door ahead of the red wave. Your retreat is secured.',{fallback:true}));
 case 5:return finale(s);
 }
}
function finale(s){
 const knight=s.role==='Knight',outer=!!(s.ram||s.bar)&&!s.fallback;
 const support=!!(s.reserve||s.rally||s.champion);
 const armed=knight?s.stamina>=1:s.weapon==='Longbow'?s.ammo>=2:s.loaded&&s.ammo>=1;
 const held=armed&&(support||(!knight&&s.wall));
 const line=outer?'outer gate':s.fallback?'keep door':'inner yard';
 return {title:'The last banner',report:'Relief horns sound beyond the '+line+'. '+(support?'A blue reserve or an earlier victory gives you the advantage. ':!knight&&s.wall?'Your company still controls the wall above the field. ':'The red company outnumbers your post. ')+(knight&&!s.champion?'The Red Knight rides with the last wave. ':'')+'One contest remains before relief arrives.',reading:'Until relief arrives sets a time limit. Both the ground held and the allies still present shape the outcome.',cards:[
 {name:'Play '+s.weapon+' at the '+line,result:held?'The red banner falls just as the relief horns reach you.':'The last wave overwhelms your post before relief can reach it.',effects:{ending:held?(outer?'The gate holds':'The keep stands'):'The breach'},available:armed},
 {name:s.fallback?'Secure the prepared keep door':'Withdraw to the keep door',result:s.fallback||s.company||s.guard||s.hp>=3?'The last defenders bar the keep. The outer ward falls, but the keep survives.':'Without an escort or a prepared retreat, the red banner reaches the door first.',effects:{ending:s.fallback||s.company||s.guard||s.hp>=3?'The keep stands':'The breach'},available:true}
 ]};
}
const play=document.getElementById('play');
let state;
function setup(){
 play.innerHTML='<h2>Choose your post</h2><p>Read six dispatches, interpret their meaning and choose your tactics. Form a grammatical order before each tactical choice. After the siege, practise the grammar in six new sentences. Hold the gate or save the keep until relief arrives.</p><label for="role">Company</label><select id="role"><option>Knight</option><option>Archer</option></select><label for="kit">Weapon</label><select id="kit"></select><aside id="brief"></aside><button class="gold" id="start">Enter the siege →</button>';
 const role=play.querySelector('#role'), kit=play.querySelector('#kit');
 function describe(){play.querySelector('#brief').textContent=descriptions[kit.value]}
 function equip(){kit.innerHTML=weapons[role.value].map(w=>'<option>'+w+'</option>').join('');describe()}
 equip();role.onchange=equip;kit.onchange=describe;
 play.querySelector('#start').onclick=()=>{state=recruit(role.value,kit.value);render()};
}
function apply(s,card){
 for(const [key,value] of Object.entries(card.effects)){
 if(['hp','stamina','ammo'].includes(key))s[key]=Math.max(0,Math.min(key==='ammo'?8:3,s[key]+value));
 else s[key]=value;
 }
 s.log.push(card.result);
}
function field(animated){
 const canvas=play.querySelector('canvas'),p=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function paint(t){
 p.clearRect(0,0,640,150);
 p.fillStyle='#263943';p.fillRect(0,98,640,52);
 for(let x=0;x<640;x+=27)p.fillRect(x,89,16,12);
 function pawn(x,y,color,weapon,flip){
 p.save();p.translate(x,y);p.scale(flip,1);p.fillStyle='#151f29';p.fillRect(-11,0,8,10);p.fillRect(3,0,8,10);
 p.fillStyle=color;p.beginPath();p.moveTo(-10,-23);p.lineTo(8,-23);p.lineTo(14,2);p.lineTo(-14,2);p.fill();
 p.fillStyle='#c6c9bc';p.fillRect(-8,-37,16,14);p.fillStyle='#212f38';p.fillRect(0,-32,9,4);p.strokeStyle='#eadab7';p.lineWidth=3;p.beginPath();
 if(weapon==='Longbow'){p.arc(12,-16,14,-1.5,1.5);p.closePath()}else{p.moveTo(6,-8);p.lineTo(weapon==='Spear'?55:30,-32);if(weapon==='Crossbow'){p.moveTo(14,-36);p.lineTo(31,-12)}}p.stroke();p.restore()}
 const surge=Math.sin(t*Math.PI);
 pawn(194+surge*38,90,'#488da9',state.weapon,1);
 if(state.ally||state.guard||state.reserve||state.company)pawn(135,93,'#50889a','Spear',1);
 pawn(395-surge*42,90,'#af5143','Longsword',-1);
 if(!state.champion&&!state.ladder)pawn(451,93,'#ae5443','Spear',-1);
 if(animated&&state.role==='Archer'&&t>.15&&t<.8){p.fillStyle='#f4dc9e';p.fillRect(225+t*190,63,18,3)}
 p.fillStyle='#f5ead6';p.font='16px Georgia';p.textAlign='center';p.fillText(state.fallback?'KEEP DOOR':state.ram?'GATEHOUSE':state.role==='Knight'?'LOWER WARD':'EAST WALL',320,132);
 }
 const start=performance.now();function frame(now){if(!canvas.isConnected)return;const t=Math.min(1,(now-start)/660);paint(t);if(t<1)requestAnimationFrame(frame)}
 if(animated&&!reduced)requestAnimationFrame(frame);else paint(0);
}
function render(resolved){
 const scene=encounter(state),s=state;
 const supply=s.role==='Archer'?' · Ammo '+s.ammo+(s.weapon==='Crossbow'?(s.loaded?' · Loaded':' · Unloaded'):''):'';
 play.innerHTML='<small>'+s.role+' · Bell '+(s.turn+1)+' / 6</small><h2>'+scene.title+'</h2><canvas width="640" height="150" aria-label="Blue garrison facing the red siege company"></canvas><div class="stats">'+s.weapon+' · Health '+s.hp+'/3 · Stamina '+s.stamina+'/3'+supply+'</div>';
 if(resolved){
 play.innerHTML+='<p>'+resolved.result+'</p><aside><strong>Reading the field</strong><br>'+scene.reading+'</aside><button class="gold" id="next">'+(s.ending?'Read the chronicle':'Next bell →')+'</button>';
 play.querySelector('#next').onclick=()=>{if(s.ending)finish();else{s.turn++;render()}};
 }else{
 play.innerHTML+='<p>'+scene.report+'</p>';
 showLanguageCheck(scene);
 }
 document.body.classList.add('battle');field(!!resolved);window.scrollTo(0,0);
}
function finish(){
 play.innerHTML='<small>Chronicle of Frostmere</small><h2>'+state.ending+'</h2><p>'+state.log.at(-1)+'</p><details><summary>Your six dispatches</summary><ol>'+state.log.map(x=>'<li>'+x+'</li>').join('')+'</ol></details><p>Dispatches understood on the first attempt · '+state.learning.filter(x=>x.firstTry).length+'/6</p><p>Grammar correct on the first attempt · '+state.grammar.filter(x=>x.firstTry).length+'/6</p><button class="gold">Practise the language →</button>';
 play.querySelector('button').onclick=startPractice;window.scrollTo(0,0)
}

const lessons = {"Knight":[["The red shields are giving ground, though their banner still flies above the stair.","What can you safely infer?","The enemy is withdrawing locally while retaining a foothold.","The enemy has abandoned the entire stair.","The banner proves that reinforcements have arrived.","Though introduces a contrast. Giving ground describes a local retreat, while still signals continuing control. Neither total withdrawal nor reinforcements follows.","The scouts fell back, ___ they retained the ridge.","though","therefore","unless"],["Wren will lead a sortie provided you hold the landing.","Which order preserves the condition in this proposal?","Hold the landing while Wren leads the sortie.","Join Wren in the sortie and leave the landing.","Wait for Wren to return before taking the landing.","Provided means on condition that. Holding the landing is required during the sortie. Joining it or arriving afterwards fails to satisfy that condition.","You may cross the bridge ___ the sentry remains at his post.","provided","despite","whereas"],["The company receives safe passage only if its champion wins the bout.","What is the status of winning?","It is necessary for the promised passage.","It is optional if the challenge is accepted.","It is guaranteed once the company requests passage.","Only if introduces a necessary condition. Accepting a challenge does not establish victory. The company refers to the blue company here.","The messenger may enter only if he ___ the seal.","shows","would show","had shown"],["The last blue company is still outside, even if the herald has granted passage.","Which distinction matters?","Permission to enter does not mean entry has happened.","The company has refused the herald’s offer.","The company has already reached the inner yard.","Even if leaves the main statement true in either case. A pledge concerns permission, whereas still outside describes the current location.","Even if the captain agrees, the gate ___ closed until dawn.","remains","would have remained","had remained"],["To concede the outer ward is to give up that ground deliberately.","Which order has the closest meaning?","Yield the outer ward and establish a position further back.","Contest the outer ward until it is recaptured.","Send reinforcements to preserve the outer ward.","Concede means yield or acknowledge a loss. Here it describes a deliberate territorial withdrawal. Contest and preserve imply attempts to hold or regain the position.","Outnumbered, the guard chose to ___ the bridge and regroup.","concede","reinforce","reclaim"],["Hold your position until relief arrives.","When does this instruction allow the defence to end?","When reinforcements reach the position.","As soon as reinforcements are expected.","Whenever withdrawing becomes more comfortable.","Until marks the endpoint of an obligation. Relief means reinforcements in this military context. Expectation and arrival are different events.","Maintain the watch ___ the replacement unit arrives.","until","since","despite"]],"Archer":[["The ladder company reaches the wall unless challenged.","Which paraphrase preserves the warning?","If nobody intervenes, the ladder company will reach the wall.","The company can reach the wall only after being challenged.","Intervening guarantees that the entire assault ends.","Unless means if not. The warning predicts what happens without intervention. It makes no promise about the entire assault.","The beacon will remain dark ___ someone lights it.","unless","although","whereas"],["The shield bearer can escort you, provided you accept the loss of his post.","What follows from accepting the escort?","The stair will lose the protection of that shield bearer.","Another guard automatically replaces him at the stair.","The escort is available while he also guards the stair.","Provided introduces a condition. The same person must leave his post to escort you. No replacement is promised in this sentence.","The squad may advance, ___ its flank remains covered.","provided","despite","whereas"],["Only the advance guard clears the parapet.","What does only restrict?","The group that reaches the wall.","The time at which the entire army arrives.","The number of arrows carried by the defenders.","Only limits the subject to the advance guard. Clear the parapet means get over the top of the wall. It does not refer to removing defenders.","The report mentions ___ one company, so do not assume a second.","only","even","still"],["The sortie will advance only on your signal.","Which interpretation avoids an unsupported assumption?","The sortie waits for your signal before advancing.","The sortie has already advanced because it is ready.","The sortie advances unless you signal it to stop.","Only on makes your signal a prerequisite. Readiness is not evidence that the sortie has begun. A stop signal would reverse the stated instruction.","The patrol is ready but has ___ to receive permission.","yet","already","still"],["The runner can complete one errand before the final bell.","Which request fits the stated limit?","Choose the single errand most useful to the final defence.","Send the runner on two errands because both are urgent.","Assume the runner will finish a second errand after returning.","One restricts capacity, and before the final bell sets the deadline. Urgency does not add time or establish an extra journey.","The warning must reach them ___ the gate closes.","before","despite","during"],["Hold the wall until relief arrives, even if the outer yard falls.","Which event ends the stated obligation?","The arrival of reinforcements.","The loss of the outer yard.","The expectation that reinforcements may arrive.","Until sets the endpoint. Even if says the obligation continues despite the possible loss of the yard. Relief means reinforcements here.","Keep the beacon lit ___ the road becomes impassable.","even if","as soon as","until"]]};
function lessonFor(s){return lessons[s.role][s.turn]}
function showLanguageCheck(scene, grammarMode=false){
 const grammarItem=grammarLessons[state.role][state.turn];
 const lesson=grammarMode?grammarItem.lesson:lessonFor(state);
 const panel=document.createElement('aside');
 panel.className='language-check';
 panel.innerHTML='<small>Read the dispatch · '+(state.turn+1)+'/6</small><blockquote></blockquote><p></p><div class="answers"></div><p class="feedback" role="status"></p><div class="unlock"></div>';
 if(grammarMode)panel.querySelector('small').textContent='Grammar · '+grammarItem.topic;
 panel.querySelector('blockquote').textContent=lesson[0];
 panel.querySelector('p').textContent=lesson[1];
 const answerBox=panel.querySelector('.answers'),feedback=panel.querySelector('.feedback');
 let attempts=0, solved=false;
 for(let n=0;n<3;n++){
  const index=(n+state.turn+1)%3;
  const button=document.createElement('button');
  button.textContent=lesson[2+index];
  button.onclick=()=>{
   if(solved)return;
   attempts++;
   button.disabled=true;
   if(index!==0){
    feedback.textContent=(grammarMode?'Check the grammatical form. ':'Read the evidence again. ')+lesson[5];
    panel.classList.add('needs-review');
    return;
   }
   solved=true;
   (grammarMode?state.grammar:state.learning).push({firstTry:attempts===1,lesson:state.turn});
   answerBox.querySelectorAll('button').forEach(b=>b.disabled=true);
   feedback.textContent=(attempts===1?'Correct. ':'Meaning recovered. ')+lesson[5];
   const next=document.createElement('button');next.className='gold';next.textContent=grammarMode?'Choose your tactic →':'Form the order →';
   next.onclick=()=>{panel.remove();if(grammarMode)showTactics(scene);else showLanguageCheck(scene,true)};
   panel.querySelector('.unlock').append(next);
  };
  answerBox.append(button);
 }
 play.append(panel);
}
function showTactics(scene){
 const label=document.createElement('p');label.textContent='Choose your tactic. Consider your weapon, allies and remaining resources.';play.append(label);
 scene.cards.forEach(card=>{
  const button=document.createElement('button');button.textContent=card.name;button.disabled=!card.available;
  button.onclick=()=>{apply(state,card);render(card)};play.append(button)
 });
}
function startPractice(){
 let item=0,correct=0;
 function question(){
  const grammarItem=grammarLessons[state.role][item];
  const lesson=grammarItem.lesson;
  play.innerHTML='<small>After the siege · Grammar practice '+(item+1)+'/6</small><h2>Use the grammar in a new order</h2><p>Complete the new sentence. Each answer is recorded once.</p><blockquote></blockquote><div id="practice-options"></div><p id="practice-feedback" role="status"></p><div id="practice-next"></div>';
  play.querySelector('blockquote').textContent=grammarItem.topic+' — '+lesson[6];
  for(let n=0;n<3;n++){
   const index=(n+item+2)%3,button=document.createElement('button');
   button.textContent=lesson[7+index];
   button.onclick=()=>{
    play.querySelectorAll('#practice-options button').forEach(b=>b.disabled=true);
    if(index===0)correct++;
    play.querySelector('#practice-feedback').textContent=(index===0?'Correct. ':'The answer is “'+lesson[7]+'”. ')+grammarItem.practiceRule;
    const next=document.createElement('button');next.className='gold';next.textContent=item===5?'See your learning result':'Next sentence →';
    next.onclick=()=>{item++;if(item<6)question();else result()};
    play.querySelector('#practice-next').append(next);
   };
   play.querySelector('#practice-options').append(button);
  }
  window.scrollTo(0,0);
 }
 function result(){
  play.innerHTML='<small>English debrief</small><h2>'+correct+' / 6 in new contexts</h2><p>Dispatches understood on the first attempt · '+state.learning.filter(x=>x.firstTry).length+'/6</p><p>Grammar correct on the first attempt · '+state.grammar.filter(x=>x.firstTry).length+'/6</p><p>Review the meanings below, then try the other class for a different set of orders.</p><div id="review-notes"></div><button class="gold" id="restart">Choose another post →</button>';
  grammarLessons[state.role].forEach(item=>{const p=document.createElement('p');p.textContent=item.topic+' — '+item.lesson[5];play.querySelector('#review-notes').append(p)});
  play.querySelector('#restart').onclick=()=>{document.body.classList.remove('battle');setup()};
  window.scrollTo(0,0);
 }
 question();
}

const grammarLessons = {
  "Knight": [
    {
      "topic": "First conditional",
      "lesson": [
        "Complete Wren’s proposed plan: “If we ___ the landing, the enemy will have to regroup.”",
        "Choose the grammatically correct completion or rewrite.",
        "hold",
        "will hold",
        "would hold",
        "Use present simple in the if-clause and will + base verb for the predicted result. Will hold belongs in the result clause, while would hold normally signals a different conditional pattern.",
        "If the sentries ___ the bridge, the convoy will cross safely.",
        "secure",
        "will secure",
        "would secure"
      ],
      "practiceRule": "In this real future condition, use present simple after if: secure. The main clause already expresses the future result with will."
    },
    {
      "topic": "Third conditional",
      "lesson": [
        "In a hypothetical review of a failed sortie: “If we had blocked the arch, the ram ___ the gate.”",
        "Choose the grammatically correct completion or rewrite.",
        "would not have reached",
        "would not reach",
        "will not have reached",
        "An unreal past condition uses if + past perfect and would have + past participle for its imagined past result. Would not reach describes a different time relationship.",
        "If the crew had repaired the hinge, the gate ___ open.",
        "would not have swung",
        "would not swing",
        "will not swing"
      ],
      "practiceRule": "The hinge was not repaired in this hypothetical past account. Pair had repaired with would not have swung."
    },
    {
      "topic": "Inversion after only if",
      "lesson": [
        "Complete the herald’s formal pledge: “Only if our champion wins ___ safe passage.”",
        "Choose the grammatically correct completion or rewrite.",
        "will we receive",
        "we will receive",
        "we receive",
        "When only if begins the sentence, invert the subject and auxiliary in the main clause: will we receive. Keep normal word order inside the if-clause.",
        "Only if the captain agrees ___ the drawbridge.",
        "may we lower",
        "we may lower",
        "we lower"
      ],
      "practiceRule": "A fronted only if clause triggers main-clause inversion: may + subject + base verb."
    },
    {
      "topic": "Modal passive",
      "lesson": [
        "Complete the instruction: “The wicket must ___ before the company can enter.”",
        "Choose the grammatically correct completion or rewrite.",
        "be opened",
        "have opened",
        "be opening",
        "The wicket receives the action, so use modal + be + past participle. Have opened would be active, and be opening would describe an ongoing active process.",
        "The portcullis must ___ before the riders pass beneath it.",
        "be raised",
        "have raised",
        "be raising"
      ],
      "practiceRule": "Use must be raised because the portcullis receives the action. The modal is followed by be and the past participle."
    },
    {
      "topic": "Past deduction with modals",
      "lesson": [
        "You see fresh enemy footprints inside a locked ward. Express a strong deduction: “Someone ___ the side door.”",
        "Choose the grammatically correct completion or rewrite.",
        "must have opened",
        "should open",
        "must open",
        "Must have + past participle expresses a strong deduction about the past. Should open is advice, while must open usually states a present obligation.",
        "The beacon is burning although nobody was on watch. Someone ___ it earlier.",
        "must have lit",
        "should light",
        "must light"
      ],
      "practiceRule": "Must have lit infers a completed past action from present evidence. The other choices express advice or obligation."
    },
    {
      "topic": "Future time clauses",
      "lesson": [
        "Complete the captain’s order: “Hold the gate until relief ___.”",
        "Choose the grammatically correct completion or rewrite.",
        "arrives",
        "will arrive",
        "would arrive",
        "In a future time clause introduced by until, use present simple. The instruction refers to the future, but will is not needed in this subordinate clause.",
        "We will withdraw as soon as the last rider ___.",
        "returns",
        "will return",
        "would return"
      ],
      "practiceRule": "Use present simple after as soon as when it introduces the future event that triggers the withdrawal."
    }
  ],
  "Archer": [
    {
      "topic": "Reduced passive clauses",
      "lesson": [
        "Expand “The ladders will reach the wall unless challenged” without changing its grammar or meaning.",
        "Choose the grammatically correct completion or rewrite.",
        "unless they are challenged",
        "unless they challenge",
        "unless they will challenge",
        "Unless challenged is a reduced passive clause: unless they are challenged. The ladders are the target of intervention, not the people taking action.",
        "The gate will remain sealed unless ___.",
        "it is opened",
        "it opens the guards",
        "it will open the guards"
      ],
      "practiceRule": "The gate receives the action. Restore the passive clause as unless it is opened."
    },
    {
      "topic": "Second conditional",
      "lesson": [
        "Imagine a different deployment: “If the shield bearer stayed at the stair, he ___ the landing.”",
        "Choose the grammatically correct completion or rewrite.",
        "could defend",
        "can defended",
        "could have defended",
        "Use if + past simple with could + base verb for an imagined present or future ability. Could have defended instead points to an unreal past result.",
        "If we had a clear view, we ___ the approaching riders.",
        "could identify",
        "could identified",
        "could have identified"
      ],
      "practiceRule": "Here had means possessed in a hypothetical present condition. Could identify expresses the resulting present ability."
    },
    {
      "topic": "Non-defining relative clauses",
      "lesson": [
        "Complete the report: “The advance guard, ___ has reached the parapet, is isolated.”",
        "Choose the grammatically correct completion or rewrite.",
        "which",
        "that",
        "what",
        "The advance guard is treated here as a single military unit, so which agrees with has. A non-defining clause set off by commas cannot use that. What cannot refer back to this stated noun.",
        "The eastern tower, ___ overlooks the ravine, is still ours.",
        "which",
        "that",
        "what"
      ],
      "practiceRule": "Use which in this non-defining relative clause. That is excluded after the comma, and what does not modify a preceding noun."
    },
    {
      "topic": "Reported speech",
      "lesson": [
        "Report this earlier message using normal backshift: Wren said, “The sortie will advance on your signal.”",
        "Choose the grammatically correct completion or rewrite.",
        "Wren said that the sortie would advance on my signal.",
        "Wren said that the sortie will advanced on my signal.",
        "Wren said that the sortie would have advance on my signal.",
        "With a past reporting verb and normal backshift, will becomes would, followed by the base verb advance. The original your refers to the person now reporting, so it becomes my.",
        "Report with normal backshift: The scout said, “I can see the gate.” The scout said that he ___ the gate.",
        "could see",
        "could saw",
        "can seen"
      ],
      "practiceRule": "Can becomes could under normal backshift, and a modal takes the base verb see."
    },
    {
      "topic": "Perfect passive with modals",
      "lesson": [
        "Choose the completed-action deadline form: “By the final bell, the warning must ___.”",
        "Choose the grammatically correct completion or rewrite.",
        "have been delivered",
        "have delivered",
        "be delivering",
        "Use must have been + past participle when an obligation requires a passive action to be completed by a deadline. The warning receives the action. Have delivered is active, while be delivering is an active progressive.",
        "By dawn, the orders must ___.",
        "have been received",
        "have received",
        "be receiving"
      ],
      "practiceRule": "Must have been received requires completion by dawn and keeps the orders as the recipient of the action."
    },
    {
      "topic": "Inversion after not until",
      "lesson": [
        "Choose the formal rewrite: “We will leave the wall only when relief arrives.”",
        "Choose the grammatically correct completion or rewrite.",
        "Not until relief arrives will we leave the wall.",
        "Not until relief arrives we will leave the wall.",
        "Not until will relief arrive we leave the wall.",
        "A fronted not until clause triggers inversion in the main clause: will we leave. Keep normal subject–verb order in the time clause: relief arrives.",
        "Not until the horn sounds ___ our position.",
        "will we reveal",
        "we will reveal",
        "will reveal we"
      ],
      "practiceRule": "Invert the auxiliary and subject in the main clause after a fronted not until clause: will we reveal."
    }
  ]
};
setup();
