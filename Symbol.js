class Symbol {
  constructor(number, x, y) {
    this.number = number;
    this.strokes = [];
    this.letter = "-";
    this.count = 0;
    this.x = x;
    this.y = y;
    this.percent = 0;
    this.rank = number + 1;
    this.suggestedLetters = "-";
    this.userSuggestion = "-";
    this.nextSymbols = [];
    this.beforeSymbols = [];
    this.color = null;
    for (let i = 0; i < 26; i++) {
      this.nextSymbols.push(0);
      this.beforeSymbols.push(0);
    }
  }

  drawSymbol() {
    push();

    translate(this.x, this.y - 45);
    scale(0.15);
    strokeWeight(2);

    if (this.color != null) {
      stroke(this.color);
      noFill();

      for (let s in this.strokes) {
        let points = this.strokes[s];
        beginShape();
        for (let p in points) {
          vertex(points[p].mouseX, points[p].mouseY);
        }

        endShape();
      }
    }
    pop();
  }

  mostCommon(list) {
    let maxCount = 0;
    let mostCommonNext = -1;
    for (let i in list) {
      if (list[i] > maxCount) {
        mostCommonNext = i;
        maxCount = list[i];
      }
    }
    return mostCommonNext;
  }

  updatePercent(total) {
    if (total != 0) this.percent = (this.count / total) * 100;
  }
}
