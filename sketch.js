/****
  ** Autor: Rodolfo Perez
  ** Created: 23/December/2026
  ** Version history:
  ** Version 1
    ** Created a helper to decrypt substitution ciphers based on symbols that are not part of the common alphabet
    ** The user is able to draw the symbols and write with them
    ** The program suggest a letter base on the frecuency of the symbol on the text
    ** The user is able to overwrite the suggestion

  ** TODO:
    *** Add button to erase symbols from the ciphered text
    *** Add button to create a new line for the cipherred Text
    *** Add and option to save the current symbols
    *** Add a dictionary to suggest words based on the current text/user input
    *** Add caesar cipher
    *** Add atbash cipher
    *** Add A1-Z26 cipher
    *** Add Vigenere cipher
    *** 
****/

let symbols = [];
let isDrawing = false;
let drawing = [];
let cipherText = [];
let symbolsFreqRank = [];
let cypherTextLen = 0;

let blankSpace;

let selectAction;
let btnAddSpace;
let btnAssignLetter;
let inputSuggestions;
let colorPicker;

let baseAlphabet = [];
let sizeX = 0;

let currentSymbol = 0;

let frecuencyEn = [
  "E",
  "T",
  "A",
  "O",
  "I",
  "N",
  "S",
  "H",
  "R",
  "D",
  "L",
  "C",
  "U",
  "M",
  "W",
  "F",
  "G",
  "Y",
  "P",
  "B",
  "V",
  "K",
  "J",
  "X",
  "Q",
  "Z",
];

function setup() {
  createCanvas(1000, 1000);

  selectAction = createSelect();
  selectAction.option("DRAW");
  selectAction.option("WRITE");
  selectAction.size(70, 30);

  btnAddSpace = createButton("ADD SPACE");
  btnAddSpace.size(90, 40);
  btnAddSpace.mousePressed(addSpace);

  btnAssignLetter = createButton("ASSIGN LETTER");
  btnAssignLetter.size(90, 40);
  btnAssignLetter.mousePressed(assignLetter);

  inputSuggestions = createInput();
  inputSuggestions.size(220, 20);
  inputSuggestions.input(updateUserSuggestion);

  colorPicker = createColorPicker();
  colorPicker.size(40, 30);

  sizeX = floor(width / 26);

  blankSpace = new Symbol(-1, 0, 0);
  blankSpace.letter = " ";

  for (let i = 0; i < 26; i++) {
    let x = 10 + sizeX * i;
    let symbol = new Symbol(i, x, 200);
    symbols.push(symbol);
    symbolsFreqRank.push(symbol);
  }
  for (let c = 65; c <= 90; c++) {
    baseAlphabet.push(char(c));
  }
}

function draw() {
  background(132, 93, 193);
  decodeUnknowSymbols();
}

function decodeUnknowSymbols() {
  //title
  stroke(10);
  fill(20);
  textSize(30);
  textAlign(CENTER, CENTER);
  text("UNKNOWN SYMBOLS SOLVER", width / 2, 50);

  //instructions
  rectMode(CENTER);
  stroke(50);
  textSize(15);
  let msg =
    selectAction.selected() == "DRAW"
      ? "DRAW DE DIFFERENT SYMBOLS FROM THE TEXT YOU DESIRE TO DECRYPT, SELECT THE EMPTY SYMBOLS TO DRAW A NEW ONE"
      : "SELECT THE DIFFERENT SYMBOLS TO WRITE THE MESSAGE";
  text(msg, width / 2, 100, 700, 200);
  rectMode(CORNER);
  textSize(13);

  //alphabet grids
  text("BASE ALPHABET", width / 2, 140);

  textSize(30);
  textAlign(CENTER, TOP);

  //base alphabet
  for (let c in baseAlphabet) {
    let posX = 10 + sizeX * c;
    fill(150, 10, 200);
    rect(posX, 150, sizeX, sizeX);
    fill(20);
    text(baseAlphabet[c], posX + 20, 155);
  }

  //symbols
  for (let x = 0; x < 26; x++) {
    let posX = 10 + sizeX * x;
    noFill();
    rect(symbols[x].x, symbols[x].y, sizeX, sizeX);
    symbols[x].drawSymbol();
    textAlign(LEFT);
    textSize(12);
    symbols[x].updatePercent(cypherTextLen);
    text(
      symbols[x].percent.toFixed(1) + "%",
      symbols[x].x + 1,
      symbols[x].y + 40
    );
  }

  //USER INTERACTION
  selectAction.position(20, 260);

  colorPicker.position(100, 260);

  if (selectAction.selected() == "WRITE") {
    btnAddSpace.show();
    btnAddSpace.position(150, 260);

    btnAssignLetter.show();
    btnAssignLetter.position(250, 260);
  } else {
    btnAddSpace.hide();
    btnAssignLetter.hide();
  }

  //drawing area
  rect(15, 300, 250, 250);
  drawCustomShape(drawing);
  //draw current symbol on the drawing area
  for (d in symbols[currentSymbol].strokes) {
    drawCustomShape(symbols[currentSymbol].strokes[d]);
  }

  //ADD TEXT INFORMATION FOR THE SYMBOL
  let symbolInformation = "CURRENT SYMBOL INFORMATION \n";
  symbolInformation =
    symbolInformation +
    "SYMBOL NUMBER: " +
    (symbols[currentSymbol].number + 1) +
    "\n";
  symbolInformation =
    symbolInformation + "LETTER: " + symbols[currentSymbol].letter + "\n";

  symbolInformation =
    symbolInformation +
    "SYMBOL FREQUENCY ON CURRENT TEXT: " +
    symbols[currentSymbol].count +
    "\n";

  symbolInformation =
    symbolInformation +
    "SYMBOL RANK BASE ON FREQUENCY: " +
    symbols[currentSymbol].rank +
    "\n";

  symbolInformation =
    symbolInformation +
    "MOST COMMON SYMBOL AFTER CURRENT SYMBOL: " +
    symbols[currentSymbol].mostCommon(symbols[currentSymbol].nextSymbols) +
    "\n";

  symbolInformation =
    symbolInformation +
    "MOST COMMON SYMBOL BEFORE CURRENT SYMBOL: " +
    symbols[currentSymbol].mostCommon(symbols[currentSymbol].beforeSymbols) +
    "\n";

  symbolInformation =
    symbolInformation +
    "SUGGESTED LETTERS FOR CURRENT SYMBOL: " +
    symbols[currentSymbol].suggestedLetters +
    "\n";

  symbolInformation = symbolInformation + "USER SUGGESTIONS: " + "\n";

  textLeading(25);
  textAlign(LEFT);
  textSize(16);
  stroke(10);
  fill(10);
  text(symbolInformation, 300, 320);

  inputSuggestions.position(485, 520);

  //ADD SYMBOLS TEXTBOX

  let dy = drawCipherText();

  //TODO: ADD DECIPHER TEXT
  let decodeText = decode();
  //  print( decodeText)
  text(decodeText, 20, 650 + dy);
}

function isOnDrawingArea(posX, posY, size) {
  return (
    mouseX > posX &&
    mouseX < posX + size &&
    mouseY > posY &&
    mouseY < posY + size
  );
}

function mouseDragged(event) {
  if (isOnDrawingArea(15, 300, 250) && selectAction.selected() == "DRAW") {
    isDrawing = true;
    if (symbols[currentSymbol].color == null) {
      symbols[currentSymbol].color = colorPicker.value();
    }
    drawing.push({ mouseX, mouseY });
    drawCustomShape(drawing);
  }
}

function mouseReleased() {
  if (isDrawing) {
    symbols[currentSymbol].strokes.push(drawing);
    drawing = [];
    isDrawing = false;
  }
}

function drawCustomShape(shapePoints) {
  noFill();
  if (symbols[currentSymbol].color != null) {
    stroke(symbols[currentSymbol].color);
    beginShape();
    for (s in shapePoints) {
      vertex(shapePoints[s].mouseX, shapePoints[s].mouseY);
    }
    endShape();
  }
}

function mouseClicked() {
  for (s in symbols) {
    if (
      mouseX > symbols[s].x &&
      mouseX < symbols[s].x + sizeX &&
      mouseY > symbols[s].y &&
      mouseY < symbols[s].y + sizeX
    ) {
      currentSymbol = s;
      inputSuggestions.value(symbols[currentSymbol].userSuggestion);
      addToCipherText(currentSymbol);
      break;
    }
  }
}

function addToCipherText(symbolIndex) {
  if (selectAction.selected() == "WRITE") {
    let symbol = symbols[int(symbolIndex)];
    symbol.count++;

    if (cipherText.length > 0) {
      symbol.beforeSymbols[cipherText[cipherText.length - 1].number]++;
      cipherText[cipherText.length - 1].nextSymbols[currentSymbol]++;
    }
    cypherTextLen++;
    cipherText.push(symbol);
    updateFrequency(symbol);
    updateSuggestedLetter();
  }
}

function updateSuggestedLetter() {
  for (i in symbolsFreqRank) {
    symbolsFreqRank[i].suggestedLetters = frecuencyEn[i];
  }
}

function updateFrequency(current) {
  for (i in symbolsFreqRank) {
    if (symbolsFreqRank[i] == current) {
      let currentPos = i;
      while (currentPos - 1 >= 0) {
        if (
          symbolsFreqRank[currentPos - 1].count <
          symbolsFreqRank[currentPos].count
        ) {
          //  print(symbolsFreqRank[currentPos - 1].number)
          symbols[symbolsFreqRank[currentPos - 1].number].rank++;
          symbols[symbolsFreqRank[currentPos].number].rank--;
          let temp = symbolsFreqRank[currentPos - 1];
          symbolsFreqRank[currentPos - 1] = symbolsFreqRank[currentPos];
          symbolsFreqRank[currentPos] = temp;
          currentPos--;
        } else {
          return;
        }
      }
      return;
    }
  }
  print(symbolsFreqRank);
}

function addSpace() {
  cipherText.push(blankSpace);
}

function assignLetter() {
  print("ASSIGNING LETTER");
}

function drawCipherText() {
  let dx = 0;
  let dy = 0;
  //each symbol
  for (let i in cipherText) {
    dx = i % 22;
    if (dx == 0 && i > 0) {
      dy = dy + 45;
    }
    //each stroke
    for (j in cipherText[i].strokes) {
      push();
      translate(dx * 45, 500 + dy);
      scale(0.2);
      drawCustomShape(cipherText[i].strokes[j]);
      pop();
    }
  }
  return dy;
}

function decode() {
  let decodeText = "";
  for (i in cipherText) {
    if (cipherText[i].letter != "-") {
      decodeText = decodeText + cipherText[i].letter;
    } else if (cipherText[i].userSuggestion != "-") {
      decodeText = decodeText + cipherText[i].userSuggestion;
    } else if (cipherText[i].suggestedLetters != "-") {
      decodeText = decodeText + cipherText[i].suggestedLetters;
    } else {
      decodeText = decodeText + "-";
    }
  }
  //print(decodeText)
  return decodeText.toUpperCase();
}

function updateUserSuggestion() {
  symbols[currentSymbol].userSuggestion = inputSuggestions.value();
}
