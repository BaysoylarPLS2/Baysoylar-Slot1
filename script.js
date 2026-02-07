const ROWS = 3;
const COLS = 5;
const symbols = ["🍒","🍋","🔔","⭐","🍀"];
const slot = document.getElementById("slot");
const spinBtn = document.getElementById("spinBtn");
const betAmount = document.getElementById("betAmount");
const decreaseBetBtn = document.getElementById("decreaseBet");
const increaseBetBtn = document.getElementById("increaseBet");
const scoreDisplay = document.getElementById("score");
const jackpotArea = document.getElementById("jackpotArea");

const spinSound = document.getElementById("spinSound");
const winSound = document.getElementById("winSound");
const bonusSound = document.getElementById("bonusSound");

let score = 1000;
let bet = 50;
const MIN_BET = 10;

// Grid oluştur
function createGrid(){
  slot.innerHTML = "";
  for(let i=0;i<ROWS*COLS;i++){
    const div = document.createElement("div");
    div.className = "cell";
    slot.appendChild(div);
  }
}

// Puan güncelle
function updateScore(){ scoreDisplay.textContent = `Puan: ${Math.floor(score)}`; }

// Rastgele sembol
function randomSymbol(){ return symbols[Math.floor(Math.random()*symbols.length)]; }

// Animasyonlu puan artışı
function animateScoreIncrease(amount,duration,callback){
  const startScore = score;
  const endScore = score + amount;
  const stepTime = 50;
  const steps = duration/stepTime;
  let currentStep=0;

  const interval = setInterval(()=>{
    currentStep++;
    score = startScore + ((endScore-startScore)*(currentStep/steps));
    updateScore();
    if(currentStep>=steps){
      clearInterval(interval);
      score=endScore;
      updateScore();
      if(callback) callback();
    }
  },stepTime);

  return interval;
}

// Spin
function spin(){
  if(score<bet){
    alert("Puanın yetmiyor!");
    return;
  }

  score-=bet;
  updateScore();
  jackpotArea.textContent="";
  spinBtn.disabled=true;
  spinSound.currentTime=0;
  spinSound.play();

  const cells=document.querySelectorAll(".cell");
  cells.forEach(c=>c.classList.add("spinning"));

  for(let col=0;col<COLS;col++){
    const start=Date.now();
    const interval=setInterval(()=>{
      const now=Date.now();
      if(now-start>=1500){
        clearInterval(interval);
        for(let row=0;row<ROWS;row++){
          const idx=row*COLS+col;
          cells[idx].textContent=randomSymbol();
          cells[idx].classList.remove("spinning");
        }
        if(col===COLS-1) finishSpin();
        return;
      }
      for(let row=0;row<ROWS;row++){
        const idx=row*COLS+col;
        cells[idx].textContent=randomSymbol();
      }
    },100);
  }
}

// Spin bitişi
function finishSpin(){
  const cells=document.querySelectorAll(".cell");
  let grid=[];
  cells.forEach(c=>grid.push(c.textContent));

  // RNG kazanma olasılığı %5-15
  const winChance=Math.random()*(0.15-0.05)+0.05;
  let winPoints=0;
  let jackpotPoints=0;

  if(Math.random()<winChance){
    winPoints=bet*2;
  }

  if(Math.random()<0.001){
    jackpotPoints=bet*10;
  }

  spinBtn.disabled=false;

  if(jackpotPoints>0){
    let skip=false;
    const skipBtn=document.createElement("button");
    skipBtn.textContent="💨 Atla";
    skipBtn.style.marginLeft="10px";
    jackpotArea.appendChild(skipBtn);

    const interval=animateScoreIncrease(jackpotPoints,10000,()=>{
      jackpotArea.textContent=`💰 JACKPOT! +${jackpotPoints} puan`;
      skipBtn.remove();
    });

    skipBtn.addEventListener("click",()=>{
      skip=true;
      clearInterval(interval);
      score+=jackpotPoints;
      updateScore();
      jackpotArea.textContent=`💰 JACKPOT! +${jackpotPoints} puan`;
      skipBtn.remove();
    });

  } else if(winPoints>0){
    animateScoreIncrease(winPoints,2000,()=>{
      jackpotArea.textContent=`🎉 KAZANDIN! +${winPoints} puan`;
      winSound.currentTime=0;
      winSound.play();
    });
  } else {
    jackpotArea.textContent="😢 Tekrar dene";
  }
}

// Bahis butonları
increaseBetBtn.addEventListener("click",()=>{
  bet+=10;
  betAmount.textContent=bet;
});
decreaseBetBtn.addEventListener("click",()=>{
  if(bet>MIN_BET) bet-=10;
  betAmount.textContent=bet;
});

spinBtn.addEventListener("click",spin);

createGrid();
updateScore();
