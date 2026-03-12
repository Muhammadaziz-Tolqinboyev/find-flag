// FIREBASE IMPORT
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit
}
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


// FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyC85e1DeiY_cq2os7dqKWcrfLmzMcOS-0E",
  authDomain: "find-flag-abf52.firebaseapp.com",
  projectId: "find-flag-abf52",
  storageBucket: "find-flag-abf52.firebasestorage.app",
  messagingSenderId: "366974416189",
  appId: "1:366974416189:web:fa9a9ac81557a0ad8ac154"
};


// FIREBASE INIT
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


// DOM
const startBtn = document.querySelector(".js-start-btn");
const nameInput = document.querySelector(".js-player-name");

const gameSection = document.querySelector(".game");

const flagImg = document.querySelector(".js-flag");

const answersList = document.querySelector(".js-answers");

const scoreEl = document.querySelector(".js-score");

const timerEl = document.querySelector(".js-timer");

const leaderboardEl = document.querySelector(".js-leaderboard");

const template = document.querySelector("#answer-template");

const questionCountEl = document.querySelector(".js-question-count");


// AUDIO
const correctSound = new Audio("correct.mp3");
const wrongSound = new Audio("wrong.mp3");


// GAME DATA
let playerName = "";
let countries = [];
let score = 0;
let correctAnswer = "";

let timer;
let time = 15;

let questionCount = 0;
const MAX_QUESTIONS = 10;


// API
const API = "https://restcountries.com/v3.1/all?fields=name,flags";


// START GAME
startBtn.addEventListener("click", () => {
  
  playerName = nameInput.value.trim();
  
  if(!playerName) return alert("Enter name");
  
  document.querySelector(".player-form").classList.add("hidden");
  
  gameSection.classList.remove("hidden");
  
  score = 0;
  questionCount = 0;
  
  scoreEl.textContent = score;
  questionCountEl.textContent = questionCount;
  
  loadCountries();
  
});


// LOAD COUNTRIES
async function loadCountries(){
  
  const res = await fetch(API);
  
  let data = await res.json();
  
  countries = data.filter(c => c.name && c.flags);
  
  newQuestion();
  
}


// NEW QUESTION
function newQuestion(){
  
  if(questionCount >= MAX_QUESTIONS){
    
    endGame();
    
    return;
    
  }
  
  questionCount++;
  
  questionCountEl.textContent = questionCount;
  
  time = 15;
  
  timerEl.textContent = time;
  
  clearInterval(timer);
  
  timer = setInterval(updateTimer,1000);
  
  
  const randomCountry =
  countries[Math.floor(Math.random()*countries.length)];
  
  correctAnswer = randomCountry.name.common;
  
  flagImg.src = randomCountry.flags.png;
  
  
  // OPTIONS
  const options = [correctAnswer];
  
  while(options.length < 4){
    
    const rand =
    countries[Math.floor(Math.random()*countries.length)].name.common;
    
    if(!options.includes(rand)) options.push(rand);
    
  }
  
  options.sort(()=>Math.random()-0.5);
  
  
  // DOM RENDER
  answersList.textContent="";
  
  const fragment = new DocumentFragment();
  
  options.forEach(option=>{
    
    const clone = template.content.cloneNode(true);
    
    const btn = clone.querySelector(".answer-btn");
    
    btn.textContent = option;
    
    btn.addEventListener("click",checkAnswer);
    
    fragment.appendChild(clone);
    
  });
  
  answersList.appendChild(fragment);
  
}


// CHECK ANSWER
function checkAnswer(e){
  
  const answer = e.target.textContent;
  
  if(answer === correctAnswer){
    
    score++;
    
    scoreEl.textContent = score;
    
    correctSound.play();
    
  }else{
    
    wrongSound.play();
    
  }
  
  setTimeout(newQuestion,1000);
  
}


// TIMER
function updateTimer(){
  
  time--;
  
  timerEl.textContent = time;
  
  if(time === 0){
    
    wrongSound.play();
    
    setTimeout(newQuestion,1000);
    
  }
  
}


// GAME OVER
async function endGame(){
  
  clearInterval(timer);
  
  await addDoc(collection(db,"leaderboard"),{
    
    name:playerName,
    score:score,
    date:Date.now()
    
  });
  
  await loadLeaderboard();
  
  alert(`Game Over!
Player: ${playerName}
Score: ${score}/10`);
    
    location.reload();
    
  }
  
  
  // LOAD LEADERBOARD
  async function loadLeaderboard(){
    
    const q = query(
      collection(db,"leaderboard"),
      orderBy("score","desc"),
      limit(10)
    );
    
    const snapshot = await getDocs(q);
    
    leaderboardEl.textContent="";
    
    snapshot.forEach(doc=>{
      
      const data = doc.data();
      
      const li = document.createElement("li");
      
      li.textContent = `${data.name} - ${data.score}`;
      
      leaderboardEl.appendChild(li);
      
    });
    
  }
  
  
  // PAGE LOAD
  loadLeaderboard();