const GRAVITY = 0.5;
const MOVE_SPEED = 2.5;
const ENEMY_SPEED = 1;
const JUMP_FORCE = -12;
let gameState = {
     score: 0,
     level: 1,
     lives: 3,
     gameRunning: true,
     keys: {},
};
let player = {
     element: document.getElementById('mario'),
     x: 50,
     y: 340,
     width: 20,
     height: 20,
     velocityX: 0,
     velocityY: 0,
     bigTimer: 0,
     grounded: false,
     big: false,
};
let gameObjects = {
     platforms: [],
     enemies: [],
     coins: [],
     surpriseBlocks: [],
     pipes: [],
};
const levels = [
     {
          platforms: [
               {x: 0,y: 360,width: 400,height: 40,type: "ground"},
               {x: 500,y: 360,width: 300,height: 40,type: "ground"},
               {x: 200,y: 280,width: 60,height: 20,type: "floating"},
               {x: 300,y: 240,width: 60,height: 20,type: "floating"},
               {x: 600,y: 280,width: 80,height: 20,type: "floating"},
          ],
          enemies: [
               {x: 250,y: 344,type: "brown"},
               {x: 550,y: 344,type: "brown"},
          ],
          coins: [
               {x: 220,y: 260},
               {x: 320,y: 220},
               {x: 620,y: 260},
          ],
          surpriseBlocks: [
               {x: 320,y: 180,type: "mushroom"},
          ],
          pipes: [
               {x: 750,y: 320},
          ],
     },
     {
          platforms: [
               {x: 0,y: 360,width: 200,height: 40,type: "blue"},
               {x: 300,y: 360,width: 200,height: 40,type: "blue"},
               {x: 600,y: 360,width: 200,height: 40,type: "blue"},
               {x: 150,y: 300,width: 40,height: 20,type: "blue"},
               {x: 250,y: 280,width: 40,height: 20,type: "blue"},
               {x: 350,y: 260,width: 40,height: 20,type: "blue"},
               {x: 450,y: 240,width: 40,height: 20,type: "blue"},
               {x: 550,y: 280,width: 60,height: 20,type: "blue"},
          ],
          enemies: [
               {x: 350,y: 344,type: "purple"},
               {x: 650,y: 344,type: "purple"},
               {x: 570,y: 264,type: "purple"},
          ],
          coins: [
               {x: 170,y: 280},
               {x: 270,y: 260},
               {x: 370,y: 240},
               {x: 470,y: 220},
               {x: 570,y: 260},
          ],
          surpriseBlocks: [
               {x: 200,y: 260,type: "coin"},
               {x: 400,y: 220,type: "mushroom"},
          ],
          pipes: [
               {x: 750,y: 320},
          ],
     },
];
function updateElementPosition(element,x,y){
     element.style.left = x + 'px';
     element.style.top = y + 'px';
}
function createElement(type,className,styles = {}){
     const div = document.createElement('div');
     div.className = className;
     Object.assign(div.style,styles);
     return div;
}

function showGameOver(won){
     gameState.gameRunning = false;
     document.getElementById('game-over-title').textContent = won ? 'Congratulations! You Won!' : 'Game Over';
     document.getElementById('final-score').textContent = gameState.score;
     document.getElementById('game-over').style.display = 'block';
}

function clearLevel(){
     Object.values(gameObjects).flat().forEach(object => {
          if(object.element && object.element.parentNode){
               object.element.remove();
          }
     });
     gameObjects = {
          platforms: [],
          enemies: [],
          coins: [],
          surpriseBlocks: [],
          pipes: [],
     };
}
document.addEventListener('keydown',(event) => {
     gameState.keys[event.code] = true;
     if(event.code === 'Space') event.preventDefault();
});
document.addEventListener('keyup',(event) => {
     gameState.keys[event.code] = false;
});
function loadLevel(levelIndex){
     if(levelIndex >= levels.length){
          showGameOver(true);
          return;
     }
     clearLevel();
     const level = levels[levelIndex];
     const gameArea = document.getElementById('game-area');
     player.x = 50;
     player.y = 340;
     player.velocityX = 0;
     player.velocityY = 0;
     player.big = false;
     player.bigTimer = 0;
     player.element.className = "";
     updateElementPosition(player.element,player.x,player.y);
     level.platforms.forEach((platformData,index) => {
          const platform = createElement('div',`platform ${platformData.type}`,{
               left: platformData.x + 'px',
               top: platformData.y + 'px',
               width: platformData.width + 'px',
               height: platformData.height + 'px',
          });
          gameArea.appendChild(platform);
          gameObjects.platforms.push({
               element: platform,
               ...platformData,
               id: 'platform-' + index,
          });
     });
     level.enemies.forEach((enemyData,index) => {
          const enemy = createElement('div',`enemy ${enemyData.type}`,{
               left: enemyData.x + 'px',
               top: enemyData.y + 'px',
          });
          gameArea.appendChild(enemy);
          gameObjects.enemies.push({
               element: enemy,
               x: enemyData.x,
               y: enemyData.y,
               width: 20,
               height: 20,
               direction: -1,
               speed: ENEMY_SPEED,
               id: 'enemy-' + index,
               alive: true,
          });
     });
     level.coins.forEach((coinData,index) => {
          const coin = createElement('div','coin',{
               left: coinData.x + 'px',
               top: coinData.y + 'px',
          });
          gameArea.appendChild(coin);
          gameObjects.coins.push({
               element: coin,
               x: coinData.x,
               y: coinData.y,
               width: 20,
               height: 20,
               collected: false,
               id: 'coin-' + index,
          });
     });
     level.surpriseBlocks.forEach((blockData,index) => {
          const block = createElement('div','surprise-block',{
               left: blockData.x + 'px',
               top: blockData.y + 'px',
          });
          gameArea.appendChild(block);
          gameObjects.surpriseBlocks.push({
               element: block,
               x: blockData.x,
               y: blockData.y,
               width: 20,
               height: 20,
               type: blockData.type,
               hit: false,
               id: 'block-' + index,
          });
     });
     level.pipes.forEach((pipeData,index) => {
          const pipe = createElement('div','pipe',{
               left: pipeData.x + 'px',
               top: pipeData.y + 'px',
          });
          const pipeTopLeft = createElement('div','pipe-top');
          const pipeTopRight = createElement('div','pipe-top-right');
          const pipeBottomLeft = createElement('div','pipe-bottom');
          const pipeBottomRight = createElement('div','pipe-bottom-right');
          pipe.append(pipeTopLeft,pipeTopRight,pipeBottomLeft,pipeBottomRight);
          gameArea.appendChild(pipe);
          gameObjects.pipes.push({
               element: pipe,
               x: pipeData.x,
               y: pipeData.y,
               width: 40,
               height: 40,
               id: 'pipe-' + index,
          });
     });
}
function update(){
     if(gameState.keys['ArrowLeft'] || gameState.keys['KeyA']){
          player.velocityX = -MOVE_SPEED;
     }else if(gameState.keys['ArrowRight'] || gameState.keys['KeyD']){
          player.velocityX = MOVE_SPEED;
     }else {
          player.velocityX *= 0.8;
     }
     if(gameState.keys['Space'] && player.grounded){
          player.velocityY = JUMP_FORCE;
          player.grounded = false;
     }
     if(!player.grounded){
          player.velocityY += GRAVITY;
     }
     player.x += player.velocityX;
     player.y += player.velocityY;
     player.grounded = false;
     for(let platform of gameObjects.platforms){
          if(checkCollision(player,platform)){
               if(player.velocityY > 0){
                    player.y = platform.y - player.height;
                    player.velocityY = 0;
                    player.grounded = true;
               }
          }
     }
     for(let pipe of gameObjects.pipes){
          if(checkCollision(player,pipe)){
               if(player.velocityY > 0){
                    player.y = pipe.y - player.height;
                    player.velocityY = 0;
                    player.grounded = true;
               }
          }
     }
     for(let enemy of gameObjects.enemies){
          if(!enemy.alive) continue;
          enemy.x += enemy.speed * enemy.direction;
          let onPlatform = false;
          for(let platform of gameObjects.platforms){
               if(enemy.x + enemy.width > platform.x &&
                    enemy.x < platform.x + platform.width &&
                    enemy.y + enemy.height >= platform.y - 5 &&
                    enemy.y + enemy.height <= platform.y + 5
               ){
                    onPlatform = true;
                    break;
               }
          }
          if(!onPlatform || enemy.x <= 0 || enemy.x >= 800){
               enemy.direction *= -1;
          }
          updateElementPosition(enemy.element,enemy.x,enemy.y);
          if(checkCollision(player,enemy)){
               if(player.velocityY > 0 && player.y < enemy.y){
                    enemy.alive = false;
                    enemy.element.remove();
                    player.velocityY = JUMP_FORCE * 0.7;
                    gameState.score += 100;
               }else{
                    if(player.big){
                         player.big = false;
                         player.bigTimer = 0;
                         player.element.classList.remove('big');
                         player.width = 20;
                         player.height = 20;
                    }else if(player.grounded) loseLife();
               }
          }
     }
     for (let coin of gameObjects.coins){
          if(!coin.collected && checkCollision(player,coin)){
               coin.collected = true;
               coin.element.remove();
               gameState.score += 50;
          }
     }
     for(let block of gameObjects.surpriseBlocks){
          if(!block.hit && checkCollision(player,block) && player.velocityY < 0){
               block.hit = true;
               block.element.classList.add('hit');
               spawnItemOnBox(block,block.type);
               if(block.type === 'mushroom'){
                    player.big = true;
                    player.bigTimer = 600;
                    player.element.classList.add('big');
                    player.width = 30;
                    player.height = 30;
                    gameState.score += 100;
               }else if(block.type === 'coin'){
                    gameState.score += 50;
               }
          }
     }
     for(let pipe of gameObjects.pipes){
          if(player.grounded &&
               player.x + player.width > pipe.x &&
               player.x < pipe.x + pipe.width &&
               Math.abs(player.y + player.height - pipe.y) < 5 &&
               gameState.keys['ArrowDown']
          ) nextLevel();
     }
     if(player.y > 400) loseLife();
     updateElementPosition(player.element,player.x,player.y);
     document.getElementById('score').textContent = gameState.score;
     document.getElementById('level').textContent = gameState.level;
     document.getElementById('lives').textContent = gameState.lives;
}
function checkCollision(element1,element2){
     return element1.x < element2.x + element2.width &&
     element1.x + element1.width > element2.x &&
     element1.y < element2.y + element2.height &&
     element1.y + element1.height > element2.y;
}
function spawnItemOnBox(block,type){
     const gameArea = document.getElementById('game-area');
     const div = document.createElement('div');
     div.classList.add(type);
     div.style.left = block.x + 'px';
     div.style.top = (block.y - 20) + 'px';
     gameArea.appendChild(div);
     const itemObject = {
          x: block.x,
          y: block.y - 20,
          width: 20,
          height: 20,
          element: item,
          velocityY: 0,
          frames: 0,
     }
     if(type === 'mushroom'){
          function fall(){
               itemObject.velocityY += GRAVITY;
               itemObject.y += itemObject.velocityY;
               let onPlatform = false;
               for(let platform of gameObjects.platforms){
                    if(itemObject.x < platform.x + platform.width &&
                         itemObject.x + itemObject.width > platform.x &&
                         itemObject.y + itemObject.height >= platform.y &&
                         itemObject.y + itemObject.height <= platform.y + 5
                    ){
                         onPlatform = true;
                         itemObject.y = platform.y - itemObject.height;
                         itemObject.velocityY = 0;
                         item.remove();
                         break;
                    }
               }
               item.style.top = itemObject.y + 'px';
               if(!onPlatform) requestAnimationFrame(fall);
          }
          fall();
     }else if(type === 'coin'){
          function floatUp(){
               itemObject.y -= 1;
               item.style.top = itemObject.y + 'px';
               itemObject.frames++;
               if(itemObject.frames < 100) requestAnimationFrame(floatUp);
               else item.remove();
          }
          floatUp();
     }
}
function loseLife(){
     gameState.lives--;
     if(gameState.lives <= 0) showGameOver(false);
     else {
          player.x = 50;
          player.y = 340;
          player.velocityX = 0;
          player.velocityY = 0;
          player.big = false;
          player.bigTimer = 0;
          player.element.classList.remove('big');
          player.width = 20;
          player.height = 20;
     }
}
function nextLevel(){
     gameState.level++;
     if(gameState.level > levels.length) showGameOver(true);
     else {
          player.element.classList.remove('big');
          player.width = 20;
          player.height = 20;
          loadLevel(gameState.level - 1);
     }
}
function restartGame(){
     gameState = {
          score: 0,
          level: 1,
          lives: 3,
          gameRunning: true,
          keys: {},
     };
     player.big = false;
     player.bigTimer = 0;
     player.element.classList.remove('big');
     player.width = 20;
     player.height = 20;
     document.getElementById('game-over').style.display = 'none';
     initGame();
}
document.getElementById('restart-button').addEventListener('click',restartGame);
function gameLoop(){
     if(!gameState.gameRunning) return;
     update();
     requestAnimationFrame(gameLoop);
}
function initGame(){
     loadLevel(gameState.level - 1);
     gameLoop();
}
initGame();