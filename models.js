export class Ball{
    constructor(posX, posY){
        this.posX = posX;
        this.posY = posY;
        this.radius = 20;
        this.color = "#ff0000ff";
        this.velocityX = 0;
        this.velocityY = -5;
    }
}

export class Block{
    constructor(posX, posY, width){
        this.posX = posX;
        this.posY = posY;
        this.width = width;
        this.height = 40;
        this.color = "#513fd9ff";
        this.destroyed = false;
    }
}

export class Paddle{
    constructor(posX, posY){
        this.posX = posX;
        this.posY = posY;
        this.width = 400;
        this.height = 30;
        this.color = "#ff9900ff";
        this.velocityX = 0;
    }
}