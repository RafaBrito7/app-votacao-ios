const KEY = 'melhores-do-ano-v1';
const state = JSON.parse(localStorage.getItem(KEY) || '{"participantCount":0,"candidates":[],"categories":[],"votes":{},"screen":"setup","index":0,"participant":0}');
state.participantCount ||= 0;
state.candidates ||= [];
const $ = id => document.getElementById(id);
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
function show(screen) { ['setup','voting','results'].forEach(id => $(id).hidden = id !== screen); state.screen = screen; save(); }
function renderSetup() {
  $('globalCandidateList').innerHTML = state.candidates.map((n, i) => `<li>${n} <button onclick="removeGlobalCandidate(${i})">×</button></li>`).join('');
  $('participantCount').value = state.participantCount || '';
  $('addCategory').disabled = !$('categoryName').value.trim() || state.candidates.length < 2 || state.participantCount < 1;
  $('categoriesCard').hidden = !state.categories.length;
  $('categoriesList').innerHTML = state.categories.map(c => `<div class="category-item"><b>${c.name}</b><br>${state.candidates.join(' · ')}</div>`).join('');
}
window.removeGlobalCandidate = i => { state.candidates.splice(i, 1); save(); renderSetup(); };
$('addGlobalCandidate').onclick = () => { const input = $('globalCandidateName'); const n = input.value.trim(); if (n && !state.candidates.includes(n)) { state.candidates.push(n); input.value = ''; save(); renderSetup(); } };
$('globalCandidateName').onkeydown = e => { if (e.key === 'Enter') $('addGlobalCandidate').click(); };
$('categoryName').oninput = renderSetup;
$('participantCount').oninput = () => { state.participantCount = Math.max(0, Number($('participantCount').value)); save(); renderSetup(); };
$('addCategory').onclick = () => { state.categories.push({ name: $('categoryName').value.trim() }); $('categoryName').value = ''; save(); renderSetup(); };
$('startVoting').onclick = () => { state.votes = {}; state.index = 0; state.participant = 0; state.categories.forEach(c => state.votes[c.name] = Object.fromEntries(state.candidates.map(n => [n, 0]))); show('voting'); renderVoting(); };
function renderVoting() { const c = state.categories[state.index]; $('progress').textContent = `Categoria ${state.index + 1} de ${state.categories.length} · Pessoa ${state.participant + 1} de ${state.participantCount}`; $('votingCategory').textContent = c.name; $('votingCandidates').innerHTML = state.candidates.map(n => `<button class="vote-button" data-name="${n}">${n}</button>`).join(''); document.querySelectorAll('.vote-button').forEach(b => b.onclick = () => { state.votes[c.name][b.dataset.name]++; state.participant++; if (state.participant >= state.participantCount) { state.participant = 0; state.index++; } if (state.index >= state.categories.length) { show('results'); renderResults(); } else { save(); renderVoting(); } }); }
function renderResults() { $('resultsList').innerHTML = state.categories.map(c => { const sorted = Object.entries(state.votes[c.name]).sort((a,b) => b[1]-a[1]); return `<div class="card"><h2>${c.name}</h2>${sorted.map(([n,v],i) => `<div class="result ${i===0 ? 'winner' : ''}"><span>${i===0 ? '🏆 ' : ''}${n}</span><span>${v} voto${v===1?'':'s'}</span></div>`).join('')}</div>`; }).join(''); }
$('newVoting').onclick = () => { state.categories = []; state.votes = {}; state.index = 0; show('setup'); renderSetup(); };
if (state.screen === 'voting' && state.categories.length) { show('voting'); renderVoting(); } else if (state.screen === 'results' && state.categories.length) { show('results'); renderResults(); } else { show('setup'); renderSetup(); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
