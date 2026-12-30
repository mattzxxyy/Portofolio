"use strict";

const el = (selector) => document.querySelector(selector);
const view = el("#view");
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const E = escapeHTML;
const seed = () => ({
  posts: [
    {id:1, person:"Demo Alex", color:"blue", time:"Just now", topic:"Web Development", text:"Anyone interested in reviewing PHP prepared statements together before our next assignment? I have a small example we can work through.", likes:8, liked:false, comments:[{name:"Demo Mira",text:"Count me in! Let’s use the study room."}]},
    {id:2, person:"Demo Mira", color:"green", time:"20 min ago", topic:"Campus Life", text:"I started a study room for our programming fundamentals. Feel free to join and share what you’re learning.", likes:5, liked:false, comments:[]}
  ],
  friends:[{name:"Demo Alex",focus:"Backend development",color:"blue",status:"friend"},{name:"Demo Mira",focus:"C programming",color:"green",status:"pending"},{name:"Demo Kai",focus:"Web design",color:"gold",status:"none"}],
  messages:{"Demo Alex":[{mine:false,body:"Hi! Want to practise the database exercises together?",time:"10:20"},{mine:true,body:"Sure! Let's use the study room.",time:"10:21"},{mine:false,body:"Great, see you there.",time:"10:22"}],"Demo Mira":[],"Demo Kai":[]},
  rooms:[{id:1,name:"Web Development",description:"PHP, databases and responsive websites",members:12,joined:false,discussion:[{name:"Demo Alex",text:"What is the difference between a prepared statement and a normal SQL query?"}]},{id:2,name:"Programming Fundamentals",description:"C, problem solving and algorithms",members:9,joined:true,discussion:[{name:"Demo Mira",text:"Let's practise loops and input validation."}]}],
  notices:[{text:"Demo Mira sent you a friend request.",time:"2 minutes ago",read:false},{text:"New discussion in Programming Fundamentals.",time:"10 minutes ago",read:false}],
  pending:1, reports:1
});
let state=seed(), current="feed", selectedRoom=null, selectedContact="Demo Alex", openComments=new Set(), toastTimer;
const meta={feed:["Community feed","See what classmates are discussing."],friends:["Friends","Connect with your cohort."],messages:["Messages","Try a one-to-one conversation with a demo account."],rooms:["Study rooms","Explore group learning and discussion."],notifications:["Notifications","Keep track of interactions."],admin:["Admin preview","Explore account approval and content moderation."]};
const avatar=(name,color="blue")=>'<div class="avatar '+E(color)+'" aria-hidden="true">'+E(name.split(" ").at(-1)[0]||"D")+'</div>';
function toast(message){const n=el("#toast"); n.textContent=message;n.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.classList.remove("visible"),2400)}
function notify(text){state.notices.unshift({text,time:"Just now",read:false})}
function setView(name){if(!meta[name])return;current=name;selectedRoom=null;render()}
function render(){
  el("#heading").textContent=meta[current][0];el("#subheading").textContent=meta[current][1];
  document.querySelectorAll("#navigation button").forEach(b=>{b.removeAttribute("aria-current");if(b.dataset.view===current)b.setAttribute("aria-current","page")});
  const unseen=state.notices.filter(n=>!n.read).length;el("#badge").textContent=unseen;el("#badge").hidden=unseen===0;
  const renderers={feed:renderFeed,friends:renderFriends,messages:renderMessages,rooms:renderRooms,notifications:renderNotifications,admin:renderAdmin};
  view.innerHTML=renderers[current]();
}
function renderFeed(){
  const composer='<section class="card composer" aria-label="Create post">'+avatar("Demo Student")+'<form data-form="post"><label class="muted" for="post">Share an update with your cohort</label><textarea id="post" name="text" placeholder="What are you learning today?" maxlength="500" required></textarea><div class="toolbar"><small>Demo only · No real data</small><button class="primary" type="submit">Publish post</button></div></form></section>';
  return composer+state.posts.map(p=>'<article class="card post"><div class="post-head">'+avatar(p.person,p.color)+'<div><div class="name">'+E(p.person)+'</div><small>'+E(p.time)+'</small></div><span class="pill">'+E(p.topic)+'</span></div><p class="post-body">'+E(p.text)+'</p><div class="post-actions"><button class="action '+(p.liked?'is-active':'')+'" data-action="like" data-id="'+p.id+'" aria-pressed="'+p.liked+'">♡ '+(p.liked?'Liked':'Like')+' · '+p.likes+'</button><button class="action" data-action="comments" data-id="'+p.id+'" aria-expanded="'+openComments.has(p.id)+'">◇ Comment · '+p.comments.length+'</button><button class="action" data-action="report" data-id="'+p.id+'">Report</button></div>'+(openComments.has(p.id)?'<div class="comment-list">'+p.comments.map(c=>'<div class="comment"><strong>'+E(c.name)+'</strong><br>'+E(c.text)+'</div>').join("")+'<form class="inline-form" data-form="comment" data-id="'+p.id+'"><input class="input" name="text" placeholder="Write a reply…" aria-label="Write a comment" maxlength="300" required><button class="primary" type="submit">Reply</button></form></div>':"")+'</article>').join("");
}
function renderFriends(){
  return '<section class="card"><h2>People in your cohort</h2><p class="muted">Example profiles, not real students.</p></section>'+state.friends.map((f,i)=>'<article class="card row-card">'+avatar(f.name,f.color)+'<div class="grow"><h3>'+E(f.name)+'</h3><p class="muted">'+E(f.focus)+'</p></div>'+(f.status==="friend"?'<button class="outline" data-action="open-message" data-id="'+i+'">Message</button>':f.status==="pending"?'<button class="primary" data-action="friend" data-id="'+i+'">Accept request</button>':f.status==="sent"?'<span class="pill gray">Request sent</span>':'<button class="primary" data-action="friend" data-id="'+i+'">Add friend</button>')+'</article>').join("");
}
function renderMessages(){
  return '<section class="card"><div class="post-head">'+avatar(selectedContact)+'<div><h3>'+E(selectedContact)+'</h3><small>Demo conversation</small></div></div><hr><div class="chat" aria-label="Conversation">'+(state.messages[selectedContact]??[]).map(m=>'<div class="bubble '+(m.mine?'mine':'')+'">'+E(m.body)+'<small>'+E(m.time)+'</small></div>').join("")+'</div><form class="inline-form" data-form="message"><input class="input" name="text" placeholder="Write a message…" aria-label="Message" maxlength="300" required><button class="primary" type="submit">Send</button></form><p class="muted" style="margin-top:12px">Messages are simulated locally; no message is sent to a real person.</p></section>';
}
function renderRooms(){
  if(selectedRoom!==null){const r=state.rooms.find(x=>x.id===selectedRoom);return '<section class="card"><button class="outline" data-action="back-rooms">← All study rooms</button><h2 style="margin-top:14px">'+E(r.name)+'</h2><p class="muted">'+E(r.description)+'</p>'+(!r.joined?'<button class="primary" data-action="join" data-id="'+r.id+'">Join room</button>':'<span class="pill">Joined</span>')+'<hr><h3>Discussion</h3>'+r.discussion.map(c=>'<div class="comment"><strong>'+E(c.name)+'</strong><br>'+E(c.text)+'</div>').join("")+(r.joined?'<form class="inline-form" data-form="room" data-id="'+r.id+'"><input class="input" name="text" aria-label="Room reply" placeholder="Join the conversation…" maxlength="300" required><button class="primary" type="submit">Reply</button></form>':'<p class="muted">Join this room to write a reply.</p>')+'</section>'}
  return '<div class="room-grid">'+state.rooms.map(r=>'<article class="card"><span class="pill">'+(r.joined?'Joined':'Open room')+'</span><h2 style="margin-top:12px">'+E(r.name)+'</h2><p class="tagline">'+E(r.description)+'</p><p class="muted">'+r.members+' demo members · '+r.discussion.length+' responses</p><button class="'+(r.joined?'outline':'primary')+'" data-action="'+(r.joined?'room':'join')+'" data-id="'+r.id+'">'+(r.joined?'Open discussion':'Join room')+'</button><button class="outline" data-action="room" data-id="'+r.id+'">View room</button></article>').join("")+'</div>';
}
function renderNotifications(){return '<section class="card"><div class="toolbar"><h2>Recent activity</h2><button class="outline" data-action="read">Mark all read</button></div>'+state.notices.map(n=>'<div class="notice '+(n.read?'read':'')+'"><span class="dot" aria-hidden="true"></span><div>'+E(n.text)+'<small>'+E(n.time)+'</small></div></div>').join("")+'</section>'}
function renderAdmin(){return '<div class="stats"><div class="stat"><strong>24</strong><span>Demo users</span></div><div class="stat"><strong>'+state.pending+'</strong><span>Pending registrations</span></div><div class="stat"><strong>'+state.reports+'</strong><span>Open reports</span></div></div><section class="card"><h2>Registration review</h2>'+(state.pending?'<div class="row-card" style="margin-top:15px">'+avatar("Demo Student B","gold")+'<div class="grow"><h3>Demo Student B</h3><p class="muted">Awaiting approval · Fictitious account</p></div><button class="primary" data-action="approve">Approve</button></div>':'<p class="muted">Example registration approved.</p>')+'</section><section class="card"><h2>Content moderation</h2>'+(state.reports?'<p class="muted">An example report is queued for review.</p><div class="toolbar"><span class="pill gray">Reported content</span><button class="primary" data-action="resolve">Mark resolved</button></div>':'<p class="muted">No pending reports.</p>')+'</section>'}
el(".brand").addEventListener("click",()=>setView("feed"));
el("#navigation").addEventListener("click",event=>{const b=event.target.closest("[data-view]");if(b)setView(b.dataset.view)});
el("#reset").addEventListener("click",()=>{state=seed();selectedContact="Demo Alex";openComments.clear();setView("feed");toast("Demo reset.")});
view.addEventListener("click",event=>{
  const b=event.target.closest("[data-action]");if(!b)return;const id=Number(b.dataset.id);const type=b.dataset.action;const p=state.posts.find(x=>x.id===id);
  if(type==="like"&&p){p.liked=!p.liked;p.likes+=p.liked?1:-1}
  else if(type==="comments"&&p){openComments.has(id)?openComments.delete(id):openComments.add(id)}
  else if(type==="report"&&p){state.reports++;notify("Your example report was recorded.");toast("Report sent to the demo admin queue.")}
  else if(type==="friend"){const f=state.friends[id];if(f&&f.status==="pending"){f.status="friend";notify("You and "+f.name+" are now friends.");toast("Friend request accepted.")}else if(f&&f.status==="none"){f.status="sent";notify("Friend request sent to "+f.name+".");toast("Friend request sent.")}}
  else if(type==="open-message"){if(state.friends[id]?.status==="friend") selectedContact=state.friends[id].name;setView("messages");return}
  else if(type==="room"){selectedRoom=id}
  else if(type==="back-rooms"){selectedRoom=null}
  else if(type==="join"){const r=state.rooms.find(x=>x.id===id);if(r&&!r.joined){r.joined=true;r.members++;notify("You joined "+r.name+".");toast("Room joined.")}selectedRoom=id}
  else if(type==="read"){state.notices.forEach(n=>n.read=true);toast("All notifications marked read.")}
  else if(type==="approve"){state.pending=0;toast("Demo registration approved.")}
  else if(type==="resolve"){state.reports=Math.max(0,state.reports-1);toast("Example report resolved.")}
  render();
});
view.addEventListener("submit",event=>{
  const f=event.target;if(!f.matches("form[data-form]"))return;event.preventDefault();
  const text=String(new FormData(f).get("text")??"").trim();if(!text)return;
  const type=f.dataset.form,id=Number(f.dataset.id);
  if(type==="post"){state.posts.unshift({id:Date.now(),person:"Demo Student",color:"blue",time:"Just now",topic:"Community",text,likes:0,liked:false,comments:[]});toast("Demo post published.")}
  else if(type==="comment"){const p=state.posts.find(x=>x.id===id);if(p){p.comments.push({name:"Demo Student",text});toast("Reply added.")}}
  else if(type==="message"){(state.messages[selectedContact]??=[]).push({mine:true,body:text,time:"Just now"});toast("Demo message added.")}
  else if(type==="room"){const r=state.rooms.find(x=>x.id===id);if(r?.joined){r.discussion.push({name:"Demo Student",text});toast("Discussion reply added.")}}
  render();
});
render();
