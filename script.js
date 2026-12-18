const data = window.GARAGE_DATA;
const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

function showToast(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderMemories() {
  $("#memoryGrid").innerHTML = data.memories.map((memory, i) => `
    <button class="memory-card" data-memory="${i}" style="--card-index:${i}">
      <div class="memory-image" style="background-image:linear-gradient(180deg,transparent,#160d20),url('${escapeHTML(memory.image)}')">
        <span class="memory-icon">${escapeHTML(memory.icon)}</span><span class="memory-number">0${i+1}</span>
      </div>
      <div class="memory-info"><span>${escapeHTML(memory.date)}</span><h3>${escapeHTML(memory.title)}</h3><p>Open memory ↗</p></div>
    </button>`).join("");
  document.querySelectorAll("[data-memory]").forEach(button => button.addEventListener("click", () => {
    const item = data.memories[Number(button.dataset.memory)];
    $("#memoryDate").textContent = item.date; $("#memoryTitle").textContent = item.title; $("#memoryText").textContent = item.text;
    openModal("memoryModal");
  }));
}

let quizIndex = 0, quizScore = 0;
function renderQuiz() {
  const item = data.quiz[quizIndex];
  if (!item) return;
  $("#quizProgress").textContent = `QUESTION ${String(quizIndex+1).padStart(2,"0")} / ${String(data.quiz.length).padStart(2,"0")}`;
  $("#quizProgressBar").style.width = `${(quizIndex/data.quiz.length)*100}%`;
  $("#quizContent").innerHTML = `<p class="quiz-question">${escapeHTML(item.question)}</p><div class="answer-grid">${item.answers.map((answer,i)=>`<button class="answer-option" data-answer="${i}"><span>${String.fromCharCode(65+i)}</span>${escapeHTML(answer)}</button>`).join("")}</div><p class="quiz-feedback" id="quizFeedback" aria-live="polite"></p><button class="button primary quiz-next hidden" id="quizNext">Next question →</button>`;
  document.querySelectorAll("[data-answer]").forEach(button => button.addEventListener("click", () => {
    if (document.querySelector(".answer-option.selected")) return;
    const chosen = Number(button.dataset.answer), correct = chosen === item.correct;
    if (correct) quizScore++;
    button.classList.add("selected", correct ? "right" : "wrong");
    document.querySelectorAll(".answer-option").forEach((option,i) => { option.disabled = true; if(i===item.correct) option.classList.add("right"); });
    $("#quizFeedback").textContent = correct ? item.reaction : "Nice try! The correct answer was: " + item.answers[item.correct] + ". You're still my favourite. ♥";
    $("#quizNext").classList.remove("hidden");
  }));
  $("#quizNext").addEventListener("click", () => {
    quizIndex++;
    if (quizIndex < data.quiz.length) renderQuiz();
    else {
      $("#quizProgress").textContent = "TEST COMPLETE"; $("#quizProgressBar").style.width = "100%";
      $("#quizContent").innerHTML = `<div class="quiz-result"><div class="result-heart">♥</div><h3>You scored ${quizScore} / ${data.quiz.length}</h3><p>${quizScore===data.quiz.length ? "Perfect score! Do you want a trophy or a kiss?" : "Not bad, co-pilot. Looks like we need more memory-making practice."}</p><button class="button primary" id="retryQuiz">Try again</button></div>`;
      $("#retryQuiz").addEventListener("click", () => {quizIndex=0;quizScore=0;renderQuiz();});
    }
  });
}
function renderMissions() {
  const done = JSON.parse(localStorage.getItem("garageMissions") || "[]");
  $("#missionGrid").innerHTML = data.missions.map((mission,i)=>`<article class="mission-card ${done.includes(i)?"completed":""}"><div class="mission-top"><span>FILE 00${i+1}</span><span>${done.includes(i)?"✓ COMPLETE":"CLASSIFIED"}</span></div><div class="mission-symbol">${["⌁","✧","♡"][i%3]}</div><h3>${escapeHTML(mission.title)}</h3><p>${escapeHTML(mission.detail)}</p><button class="mission-button" data-mission="${i}" ${done.includes(i)?"disabled":""}>${done.includes(i)?"Mission complete ✓":"Mark mission complete"}</button><small>${escapeHTML(mission.prompt)}</small></article>`).join("");
  $("#missionStatus").textContent = `${done.length} OF ${data.missions.length} MISSIONS COMPLETE`;
  document.querySelectorAll("[data-mission]").forEach(button=>button.addEventListener("click",()=>{
    const id=Number(button.dataset.mission), updated=JSON.parse(localStorage.getItem("garageMissions")||"[]");
    if(!updated.includes(id)) updated.push(id); localStorage.setItem("garageMissions",JSON.stringify(updated)); renderMissions();
    showToast(updated.length===data.missions.length?"All missions complete. You're officially my favourite agent. ♥":"Mission unlocked. Nice work, agent!");
  }));
}
function renderTimeline() {
  $("#timeline").innerHTML = data.timeline.map((item,i)=>`<article class="timeline-item"><div class="timeline-marker">${String(i+1).padStart(2,"0")}</div><div class="timeline-content"><span>${escapeHTML(item.date)}</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.text)}</p></div></article>`).join("");
}
function renderBucketList() {
  const checked = JSON.parse(localStorage.getItem("garageBucket")||"[]");
  $("#bucketList").innerHTML = data.bucketList.map((item,i)=>`<label class="bucket-item ${checked.includes(i)?"checked":""}"><input type="checkbox" data-bucket="${i}" ${checked.includes(i)?"checked":""}><span class="custom-check">✓</span><span>${escapeHTML(item)}</span><span class="bucket-star">✦</span></label>`).join("");
  updateBucketProgress();
  document.querySelectorAll("[data-bucket]").forEach(input=>input.addEventListener("change",()=>{
    let current=JSON.parse(localStorage.getItem("garageBucket")||"[]"), id=Number(input.dataset.bucket);
    current=input.checked?[...current,id]:current.filter(x=>x!==id);
    localStorage.setItem("garageBucket",JSON.stringify(current)); renderBucketList();
    if(current.length===data.bucketList.length) showToast("Bucket list completed! Time to make new dreams. ♥");
  }));
}
function updateBucketProgress() {
  const count=JSON.parse(localStorage.getItem("garageBucket")||"[]").length, total=data.bucketList.length;
  $("#bucketCount").textContent=`${count} / ${total}`; $("#bucketBar").style.width=`${total?count/total*100:0}%`;
}
function openModal(id){const modal=document.getElementById(id);modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.classList.add("modal-open");}
function closeModal(id){const modal=document.getElementById(id);modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.classList.remove("modal-open");}
document.querySelectorAll("[data-close]").forEach(el=>el.addEventListener("click",()=>closeModal(el.dataset.close)));
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".modal.open").forEach(m=>closeModal(m.id));});
$("#letterHeading").textContent=data.letter.heading; $("#letterBody").textContent=data.letter.body; $("#letterFrom").textContent=data.letter.from+" ♥";
$("#openLetter").addEventListener("click",()=>openModal("letterModal"));

let distance=0, raceTimer=null;
function updateRace(){ $("#raceCar").style.left=`${Math.min(distance,94)}%`;$("#raceDistance").textContent=`${Math.min(distance,100)}%`; }
$("#boostButton").addEventListener("click",()=>{
  if(distance>=100)return;
  distance=Math.min(100,distance+10+Math.floor(Math.random()*9));updateRace();
  if(distance>=100){$("#raceStatus").textContent="FINISH LINE CROSSED";$("#gameMessage").textContent="YOU WIN! Your prize: one very enthusiastic hug. ♥";$("#boostButton").textContent="YOU WON!";}
  else {$("#raceStatus").textContent="TURBO ACTIVE";$("#gameMessage").textContent=["Look at you go!","The co-pilot approves.","More speed, more memories!"][Math.floor(Math.random()*3)];}
});
$("#resetRace").addEventListener("click",()=>{distance=0;updateRace();$("#raceStatus").textContent="ENGINE READY";$("#gameMessage").textContent="Your engine is on. Give it a boost!";$("#boostButton").textContent="⚡ BOOST!";});

$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("nav-open"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("nav-open")));
let audioContext=null, oscillator=null, soundOn=false;
$("#soundButton").addEventListener("click",()=>{
  // Browser audio must be started by a user gesture. This is a soft ambient tone, not a song.
  try {
    if(!soundOn){audioContext=new (window.AudioContext||window.webkitAudioContext)();oscillator=audioContext.createOscillator();const gain=audioContext.createGain();oscillator.type="sine";oscillator.frequency.value=110;gain.gain.value=0.012;oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start();soundOn=true;$("#soundButton").innerHTML="♫ <span>Sound on</span>";}
    else {oscillator.stop();audioContext.close();soundOn=false;$("#soundButton").innerHTML="♫ <span>Sound</span>";}
  } catch(e){showToast("Audio isn't available in this browser.");}
});

renderMemories();renderQuiz();renderMissions();renderTimeline();renderBucketList();
