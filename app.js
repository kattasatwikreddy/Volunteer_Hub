// app.js — VolunteerHub demo (localStorage)
const events = [
  { id:'e1', title:'Park Cleanup', category:'Environment', location:'Lakdi-ka-pul', date:'2025-12-20T09:00', hours:3, organizer:'GreenCity' },
  { id:'e2', title:'Food Drive', category:'Social', location:'KPHB', date:'2025-12-22T10:00', hours:4, organizer:'HelpHands' },
  { id:'e3', title:'Tree Plantation', category:'Environment', location:'Gachibowli', date:'2025-12-27T07:30', hours:2, organizer:'TreeNow' },
  { id:'e4', title:'Senior Home Visit', category:'Community', location:'Banjara Hills', date:'2025-12-25T14:00', hours:2, organizer:'CarePlus' }
];

const el = id => document.getElementById(id);
const eventListEl = el('eventList');
const categoryFilter = el('categoryFilter');
const searchBox = el('searchBox');
const clearBtn = el('clearBtn');
const modal = el('modal');
const modalBody = el('modalBody');
const closeModal = el('closeModal');
const openCreate = el('openCreate');
const hoursEl = el('hours');
const eventsCountEl = el('eventsCount');
const registrationListEl = el('registrationList');

function init(){
  populateFilters();
  renderEvents(events);
  loadRegistrations();
  attachEvents();
}

function populateFilters(){
  const cats = [...new Set(events.map(e=>e.category))];
  cats.forEach(c=> {
    const opt = document.createElement('option'); opt.value=c; opt.textContent=c;
    categoryFilter.appendChild(opt);
  });
}

function renderEvents(list){
  eventListEl.innerHTML = '';
  if(!list.length){ eventListEl.innerHTML='<p class="muted">No events found.</p>'; return;}
  list.forEach(ev=>{
    const card = document.createElement('div'); card.className='card';
    const d = new Date(ev.date);
    card.innerHTML = `<div>
      <h4>${ev.title}</h4>
      <div class="muted">${ev.category} · ${ev.location} · ${d.toLocaleString()}</div>
      <div class="chips"><div class="chip">${ev.hours} hrs</div><div class="chip">By ${ev.organizer}</div></div>
    </div>
    <div style="text-align:right">
      <button class="btn small" data-id="${ev.id}">View</button>
      <button class="btn small" data-id="${ev.id}" style="margin-top:6px;background:#ddd;color:#000" onclick="event.stopPropagation()">Register</button>
    </div>`;
    card.querySelector('button').addEventListener('click', ()=> showDetails(ev.id));
    eventListEl.appendChild(card);
  });
}

function attachEvents(){
  [categoryFilter, searchBox].forEach(i=> i.addEventListener('input', applyFilters));
  clearBtn.addEventListener('click', ()=> { searchBox.value=''; categoryFilter.value=''; renderEvents(events); });
  closeModal.addEventListener('click', ()=> modal.classList.add('hidden'));
  openCreate.addEventListener('click', ()=> showCreateForm());
}

function applyFilters(){
  const q = searchBox.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  const filtered = events.filter(e=>{
    if(q && !(e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q) || e.organizer.toLowerCase().includes(q))) return false;
    if(cat && e.category !== cat) return false;
    return true;
  });
  renderEvents(filtered);
}

function showDetails(id){
  const ev = events.find(x=>x.id===id);
  modalBody.innerHTML = `<h2>${ev.title}</h2>
    <p class="muted">${ev.category} · ${ev.location} · ${new Date(ev.date).toLocaleString()}</p>
    <p><strong>Organizer:</strong> ${ev.organizer}</p>
    <p><strong>Duration:</strong> ${ev.hours} hours</p>
    <hr>
    <button id="regBtn" class="btn">Register for this event</button>`;
  modal.classList.remove('hidden');
  document.getElementById('regBtn').addEventListener('click', ()=> {
    registerForEvent(ev.id);
    modal.classList.add('hidden');
    alert('Registered — check your dashboard.');
  }, {once:true});
}

function showCreateForm(){
  modalBody.innerHTML = `<h2>Create Event</h2>
    <form id="createForm">
      <label>Title<br><input name="title" required></label><br><br>
      <label>Category<br><input name="category" required></label><br><br>
      <label>Location<br><input name="location" required></label><br><br>
      <label>Date & time<br><input type="datetime-local" name="date" required></label><br><br>
      <label>Hours<br><input type="number" name="hours" min="1" value="2" required></label><br><br>
      <label>Organizer<br><input name="organizer" required></label><br><br>
      <button class="btn" type="submit">Create</button>
    </form>`;
  modal.classList.remove('hidden');
  const form = modalBody.querySelector('#createForm');
  form.addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const fd = new FormData(form);
    const newEv = {
      id: 'e'+Date.now(),
      title: fd.get('title'),
      category: fd.get('category'),
      location: fd.get('location'),
      date: fd.get('date'),
      hours: Number(fd.get('hours')),
      organizer: fd.get('organizer')
    };
    events.push(newEv);
    populateFilters();
    renderEvents(events);
    modal.classList.add('hidden');
    alert('Event created.');
  }, {once:true});
}

function registerForEvent(eventId){
  const regs = JSON.parse(localStorage.getItem('vh_regs')||'[]');
  const ev = events.find(e=>e.id===eventId);
  // prevent duplicate
  if(regs.find(r=>r.eventId === eventId)){ alert('Already registered'); return; }
  const reg = { id:'r'+Date.now(), eventId, title:ev.title, date:ev.date, hours:ev.hours };
  regs.push(reg);
  localStorage.setItem('vh_regs', JSON.stringify(regs));
  renderRegistrations();
  updateStats();
}

function loadRegistrations(){
  // init
  if(!localStorage.getItem('vh_regs')) localStorage.setItem('vh_regs','[]');
  renderRegistrations();
  updateStats();
}

function renderRegistrations(){
  const regs = JSON.parse(localStorage.getItem('vh_regs')||'[]');
  registrationListEl.innerHTML = '';
  if(!regs.length){ registrationListEl.innerHTML = '<li class="muted">No registrations yet.</li>'; return; }
  regs.sort((a,b)=> new Date(a.date) - new Date(b.date));
  regs.forEach(r=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${r.title}</strong> — ${new Date(r.date).toLocaleString()} <div class="muted">${r.hours} hrs</div>`;
    registrationListEl.appendChild(li);
  });
}

function updateStats(){
  const regs = JSON.parse(localStorage.getItem('vh_regs')||'[]');
  const totalHours = regs.reduce((s,r)=> s + (r.hours||0), 0);
  hoursEl.textContent = totalHours;
  eventsCountEl.textContent = regs.length;
}

// init
init();
