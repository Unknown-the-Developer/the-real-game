const { createApp } = Vue;

createApp({
  data() {
    return {
      ageConfirmed: false,
      gameStarted: false,
      showNameForm: false,

      player1: {
        name: '',
        number: '',
        spoints: 0,
      },
      player2: {
        name: '',
        number: '',
        spoints: 0,
      },

      currentRound: 'intro', // intro, truth1, endRound1, truth2, endRound2, dare1, gameOver

      questions: [],
      questionIndex: 0,
      currentPlayer: null,
      totalQuestionsPerPlayer: 5,

      dares: [],
      dareIndex: 0,

      dareWinner: '',

      winnerName: '',
      winnerPoints: 0,
      loserName: '',
      loserPoints: 0,
    };
  },

  computed: {
    currentDare() {
      return this.dares[this.dareIndex] || null;
    },
  },

  methods: {
    confirmAge() {
      this.ageConfirmed = true;
    },

    startGame() {
      this.showNameForm = true;
    },

    continueToGame() {
      if (
        this.player1.name.trim() === '' ||
        this.player2.name.trim() === '' ||
        !this.validNumber(this.player1.number) ||
        !this.validNumber(this.player2.number)
      ) {
        alert(
          'Please fill out all fields correctly (numbers between 1 and 100).'
        );
        return;
      }

      this.gameStarted = true;
      this.startTruthRound();
    },

    validNumber(num) {
      const n = parseInt(num);
      return !isNaN(n) && n >= 1 && n <= 100;
    },

    async startTruthRound() {
      this.currentRound = 'truth1';
      const res = await fetch('assets/data/questions_easy.json');
      const allQuestions = await res.json();

      const shuffled = allQuestions.sort(() => 0.5 - Math.random());
      this.questions = shuffled.slice(0, this.totalQuestionsPerPlayer * 2);
      this.questionIndex = 0;
      this.currentPlayer = Math.random() < 0.5 ? 'player1' : 'player2';
    },

    async startDeepTruthRound() {
      this.currentRound = 'truth2';
      const res = await fetch('assets/data/questions_hard.json');
      const allQuestions = await res.json();

      const shuffled = allQuestions.sort(() => 0.5 - Math.random());
      this.questions = shuffled.slice(0, this.totalQuestionsPerPlayer * 2);
      this.questionIndex = 0;
      this.currentPlayer = Math.random() < 0.5 ? 'player1' : 'player2';
    },

    nextQuestion() {
      if (this.questionIndex >= this.questions.length - 1) {
        if (this.currentRound === 'truth1') {
          this.currentRound = 'endRound1';
        } else if (this.currentRound === 'truth2') {
          this.currentRound = 'endRound2';
        }
        return;
      }

      this.questionIndex++;
      this.togglePlayer();
    },

    togglePlayer() {
      this.currentPlayer = this.currentPlayer === 'player1' ? 'player2' : 'player1';
    },

    startDeepTruthRound() {
      this.currentRound = 'truth2';
      this.questions = [];
      this.questionIndex = 0;
      this.currentPlayer = null;

      // Fetch deeper questions
      fetch('assets/data/questions_hard.json')
        .then(res => res.json())
        .then(allQuestions => {
          const shuffled = allQuestions.sort(() => 0.5 - Math.random());
          this.questions = shuffled.slice(0, this.totalQuestionsPerPlayer * 2);
          this.questionIndex = 0;
          this.currentPlayer = Math.random() < 0.5 ? 'player1' : 'player2';
        });
    },

    async startDareRound() {
      this.currentRound = 'dare1';

      const easy = await fetch('assets/data/dares_easy.json').then(r => r.json());
      const hard = await fetch('assets/data/dares_hard.json').then(r => r.json());

      // Pick 5 random from each
      const easyDares = easy.sort(() => 0.5 - Math.random()).slice(0, 5);
      const hardDares = hard.sort(() => 0.5 - Math.random()).slice(0, 5);

      this.dares = [...easyDares, ...hardDares];
      this.dares = this.dares.sort(() => 0.5 - Math.random()); // Shuffle

      this.dareIndex = 0;
      this.dareWinner = '';
    },

    submitDareResult() {
      if (!this.dareWinner) {
        alert('Please select the winner.');
        return;
      }

      // Award 1 S-point to winner
      this[this.dareWinner].spoints++;

      // Move to next dare or finish dare round
      if (this.dareIndex >= this.dares.length - 1) {
        // Dare round complete — check winner and end game
        this.endGame();
      } else {
        this.dareIndex++;
        this.dareWinner = '';
      }
    },

    endGame() {
      this.currentRound = 'gameOver';

      if (this.player1.spoints > this.player2.spoints) {
        this.winnerName = this.player1.name;
        this.winnerPoints = this.player1.spoints;
        this.loserName = this.player2.name;
        this.loserPoints = this.player2.spoints;
      } else if (this.player2.spoints > this.player1.spoints) {
        this.winnerName = this.player2.name;
        this.winnerPoints = this.player2.spoints;
        this.loserName = this.player1.name;
        this.loserPoints = this.player1.spoints;
      } else {
        // Tie case
        this.winnerName = "No one, it's a tie!";
        this.winnerPoints = this.player1.spoints;
        this.loserName = '';
        this.loserPoints = 0;
      }
    },

    restartGame() {
      // Reset all state to start over
      this.ageConfirmed = false;
      this.gameStarted = false;
      this.showNameForm = false;

      this.player1 = { name: '', number: '', spoints: 0 };
      this.player2 = { name: '', number: '', spoints: 0 };

      this.currentRound = 'intro';

      this.questions = [];
      this.questionIndex = 0;
      this.currentPlayer = null;

      this.dares = [];
      this.dareIndex = 0;

      this.dareWinner = '';

      this.winnerName = '';
      this.winnerPoints = 0;
      this.loserName = '';
      this.loserPoints = 0;
    },
  },
}).mount('#app');
