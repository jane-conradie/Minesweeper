document.addEventListener('DOMContentLoaded', () => {
    // grab grid
    const grid = document.querySelector('.grid');

    // grab flags left
    const flagsLeft = document.querySelector('#flags-left');

    const result = document.querySelector('#result');

    // give dimension to create equal grid i.e 3 = 3 x 3, 10 = 10 x 10
    const width = 10;

    let bombCount = 20;

    let squares = [];

    let isGameOver = false;

    let flags = 0;

    // create board
    function createBoard() {
        flagsLeft.innerHTML = bombCount;

        // get shuffled game array with random bombs
        const bombArray = Array(bombCount).fill('bomb');
        const emptyArray = Array(width * width - bombCount).fill('valid');

        const gameArray = emptyArray.concat(bombArray);
        
        //const shuffledArray = gameArray.sort(() => Math.random() - 0.5);
        const shuffledArray = shuffleArray(gameArray);
        
        for (let i = 0; i < shuffledArray.length; i++) {
            const square = document.createElement('div');

            // give id and class to element
            square.id = i;
            square.classList.add(shuffledArray[i], 'square');

            grid.appendChild(square);

            squares.push(square);

            square.addEventListener('click', () => {
                click(square);
            })

            square.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                addFlag(square);
            });
        }

        // add numbers to display bombs around square
        for (let i = 0; i < squares.length; i++) {
            let total = 0;

            const edges = checkEdges(i);

            if (squares[i].classList.contains('valid')) {
                if (!edges.isLeftEdge) {
                    total += squares[i - 1].classList.contains('bomb') ? 1 : 0;
                }
                if (!edges.isRightEdge) {
                    total += squares[i + 1].classList.contains('bomb') ? 1 : 0;
                }
                if (!edges.isTopEdge) {
                    if (!edges.isLeftEdge) {
                        total += squares[i - width - 1].classList.contains('bomb') ? 1 : 0;
                    }

                    total += squares[i - width].classList.contains('bomb') ? 1 : 0;

                    if (!edges.isRightEdge) {
                        total += squares[i - width + 1].classList.contains('bomb') ? 1 : 0;
                    }
                }
                if (!edges.isBottomEdge) {
                    if (!edges.isLeftEdge) {
                        total += squares[i + width - 1].classList.contains('bomb') ? 1 : 0;
                    }

                    total += squares[i + width].classList.contains('bomb') ? 1 : 0;

                    if (!edges.isRightEdge) {
                        total += squares[i + width + 1].classList.contains('bomb') ? 1 : 0;
                    }
                }
            }

            squares[i].setAttribute('data', total);
        }
    }

    // fisher-yates shuffle
    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            // generate random index
            const j = Math.floor(Math.random() * (i + 1));

            // swap elements
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }

        return arr;
    }

    // add flag
    function addFlag(square){
        if (isGameOver) {
            return;
        }

        if (!square.classList.contains('checked') && (flags < bombCount)) {
            if (!square.classList.contains('flag')) {
                square.classList.add('flag');
                flags++;
                flagsLeft.innerHTML = flags;
                square.innerHTML = '🚩';
                flagsLeft.innerHTML = bombCount - flags;
                checkWin();
            } else {
                square.classList.remove('flag');
                square.innerHTML = '';
                flags--;
                flagsLeft.innerHTML = bombCount - flags;
            }
        }
    }

    function click(square) {
        if (isGameOver || square.classList.contains('checked') || square.classList.contains('flag')) {
            return;
        }

        if (square.classList.contains('bomb')) {
            gameOver();
        } else {
            let total = square.getAttribute('data');

            if (total != 0) {
                if (total > 2) {
                    square.classList.add('three');
                } else if (total > 1) {
                    square.classList.add('two');
                } else if (total > 0) {
                    square.classList.add('one');
                } else {
                    square.classList.add('zero');
                }

                square.innerHTML = total;
                return;
            }

            checkSquare(square);
        }

        square.classList.add('checked');
    }

    function checkWin() {
        let matches = 0;

        for (let i = 0; i < squares.length; i++) {
            if (squares[i].classList.contains('flag') && squares[i].classList.contains('bomb')) {
                matches++;
            }
        }

        if (matches === bombCount) {
            result.innerHTML = 'YOU WIN!';
            isGameOver = true;
        }
    }

    function gameOver() {
        result.innerHTML = 'Game Over!';
        isGameOver = true;

        // show all bombs
        squares.forEach((square) => {
            if (square.classList.contains('bomb')) {
                square.innerHTML = '💣';
                square.classList.remove('bomb');
                square.classList.add('checked');
            }
        })
    }

    // check adjacent squares
    function checkSquare(square) {
        const currentId = parseInt(square.id);
        const edges = checkEdges(currentId);

        setTimeout(() => {
            if (currentId && !edges.isLeftEdge) {
                const newId = squares[currentId - 1].id;
                const newSquare = document.getElementById(newId);
                click(newSquare);
            }
            if (currentId && !edges.isRightEdge) {
                const newId = squares[currentId + 1].id;
                const newSquare = document.getElementById(newId);
                click(newSquare);
            }
            if (currentId && !edges.isTopEdge) {
                const newId = squares[currentId - width].id;
                const newSquare = document.getElementById(newId);
                click(newSquare);
            }
            if (currentId && !edges.isBottomEdge) {
                const newId = squares[currentId + width].id;
                const newSquare = document.getElementById(newId);
                click(newSquare);
            }
        }, 10);
    }

    function checkEdges(index) {
        const isLeftEdge = (index % width === 0);
        const isRightEdge = (index % width === width - 1);

        const isTopEdge = index < width;
        const isBottomEdge = index >= (width * width - width);

        return { isLeftEdge: isLeftEdge, isRightEdge: isRightEdge, isTopEdge: isTopEdge, isBottomEdge: isBottomEdge }
    }

    createBoard();
})