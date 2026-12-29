// One college start, independent of June's weekly promise.
const Room77=(()=>{
 function cue(s){
  const c=s.career;
  if(c.level!=='college'||!c.recruit?.signed||s.live||s.week<4||s.week>5)return false;
  const b=serial(c),p=b.room77;
  function scene(k,page,stat){
   if(b.seen.includes(k))return false;
   runEpisode(k,page,stat);return true
  }
  if(s.week===4){
   if(!p){
    if(b.seen.includes('C4')||b.task?.week===4)return false;
    return scene('Room77',['Carbon paper','Saturday five · After practice',2,
     'MICAH|My mother still keeps a carbon copy of every depth chart. Four years of my name on the second line.',
     'YOU|She coming Saturday?',
     'MICAH|First time she got the shift covered. Last home game she can make.',
     'YOU|'+(c.recruit.pencil?'You still have my red pencil?':'You still have that pencil?')+' The one you used to show me how to check out of that blitz?',
     'MICAH|In my sock. Coach said I could take the first two snaps if you sign off. I know who’s coming to scout you.',
     'YOU|He left the depth chart on my chair.',
     ['Put Micah first','He opens with two handoffs. +4 trust. Complete 3 passes for the captain’s C and +2 draft points.'],
     ['Take every snap','65 passing yards with zero turnovers earns +5 draft points. Miss and lose 2 points and 3 trust.']
    ],'WEEK FIVE')
   }
   if(p.graded)return false;
   return p.share?scene('Room77Share',['Top line','After practice · West gate',2,
    'MICAH|You wrote it hard enough to go through both sheets.',
    'YOU|Keep the bottom one for her.',
    'MICAH|I’ll get you the safety’s first step. Watch my hands when I come off.'
   ],'TWO SNAPS'):scene('Room77Solo',['Second line','After practice · West gate',2,
    'MICAH|Right. I’ll tell her to come after work.',
    'YOU|Micah. I need the tape.',
    'MICAH|I know. You can keep the pencil.'
   ],'QB ONE')
  }
  if(!p?.graded)return false;
  return scene('Coach77Film',['The second sheet','Conference week · Film review',2,
   'COACH|'+(p.share?'Micah brought me the other copy. His mom made me sign it.':'Micah got here at five. Cut your tape for the scouts himself.'),
   'YOU|'+(p.share?'Did you see him pointing out the safety?':'I didn’t even ask him to.'),
   'COACH|'+(p.share?p.ok?'I saw you finish with '+p.cmp+' completions. The room voted last night. You’re walking out for the toss.':'You gave him his shot. With '+p.cmp+' completions, I still need you to earn that C.':
    p.ok?p.pass+' yards. Clean sheet. Scouts asked for the whole reel. Make sure he hears a thank you.':p.pass+' yards, '+p.lost+' turnovers. You asked for every snap. Own the bad ones, too.'),
   'YOU|'+(p.share?'Tell June to read both names on the air. His first.':'I’ll take the early shift with him tomorrow.')
  ],summary(p))
 }
 function choose(s,i){
  const c=s.career,b=serial(c);
  if(b.room77||s.week!==4||c.level!=='college')return;
  b.room77={share:i===0};
  if(i===0)c.trust=clamp(c.trust+4,0,100)
 }
 function result(s,g){
  const c=s.career,b=c.serial,p=b?.room77;
  if(!p||p.graded||c.level!=='college'||g.week!==4)return;
  const {cmp,pass,lost}=g,ok=p.share?cmp>=3:pass>=65&&!lost;
  const delta=p.share?(ok?2:0):(ok?5:-2);
  Object.assign(p,{graded:true,cmp,pass,lost,ok,delta});
  b.stock+=delta;
  if(p.share&&ok)c.recruit.starter=true;
  if(!p.share&&!ok)c.trust=clamp(c.trust-3,0,100)
 }
 function summary(p){
  return (p.share?p.cmp+' completions'+(p.ok?' · Voted captain':''):p.pass+' pass yd · '+p.lost+' turnovers'+(p.ok?'':' · −3 trust'))+' · Draft '+(p.delta>=0?'+':'')+p.delta
 }
 function role(s){
  const c=s.career,p=c.serial?.room77;
  if(c.level!=='college'||!p)return '';
  return !p.graded?(p.share?'Micah opens · QB rotation':'Starter'):p.share&&p.ok?'Captain':''
 }
 function card(s){
  const c=s.career,p=c.serial?.room77;
  if(c.level!=='college'||!p)return '';
  return '<p>Carbon paper · '+(p.graded?summary(p):p.share?'Micah opens · +4 trust · 3 completions for captain and +2 draft':'Your start · 65 passing yards without a turnover for +5 draft, otherwise −2 draft and −3 trust')+'</p>'
 }
 return {cue,choose,result,role,card}
})();
