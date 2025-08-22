function showSection(sectionId) {
  console.log(`Showing section: ${sectionId}`);
  document.querySelectorAll('.section').forEach(section => {
    section.classList.remove('active');
    section.style.animation = 'none';
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.classList.remove('active');
  });

  const section = document.getElementById(sectionId);
  section.classList.add('active');

  const navLink = document.querySelector(`.nav-links a[onclick="showSection('${sectionId}')"]`);
  navLink.classList.add('active');

  section.scrollIntoView({ behavior: 'smooth' });

  // Reset quiz landing page when switching to quiz section
  if (sectionId === 'quiz') {
    document.getElementById('quizLanding').style.display = 'block';
    document.getElementById('quizMain').style.display = 'none';
    document.getElementById('popup').style.display = 'none';
    document.body.classList.remove('glow');
  }
}

// Quiz Functionality
const quizData = [
  // Basic Python Questions (5 questions)
  {
    question: "What is the correct way to write a single-line comment in Python?",
    options: ["// Comment", "# Comment", "/* Comment */", "<!-- Comment -->"],
    correct: 1
  },
  {
    question: "Which of the following is a mutable data type in Python?",
    options: ["String", "Tuple", "List", "Integer"],
    correct: 2
  },
  {
    question: "What will be the output of: print(3 ** 2)?",
    options: ["6", "9", "5", "32"],
    correct: 1
  },
  {
    question: "Which keyword is used to define a function in Python?",
    options: ["func", "define", "def", "function"],
    correct: 2
  },
  {
    question: "What will len('Python') return?",
    options: ["5", "6", "7", "8"],
    correct: 1
  },
  // Coding Questions (5 questions: Lists, Tuples, Dictionaries, NumPy Arrays)
  {
    question: "Given: my_list = [1, 2, 3, 4], what will my_list[1:3] return?",
    options: ["[1, 2]", "[2, 3]", "[2, 3, 4]", "[1, 2, 3]"],
    correct: 1
  },
  {
    question: "Given: my_tuple = (10, 20, 30), which operation is NOT allowed?",
    options: ["my_tuple[1]", "my_tuple[1] = 25", "len(my_tuple)", "my_tuple + (40,)"],
    correct: 1
  },
  {
    question: "Given: my_dict = {'a': 1, 'b': 2}, what will my_dict.get('c', 0) return?",
    options: ["1", "2", "0", "Error"],
    correct: 2
  },
  {
    question: "Given NumPy array: import numpy as np; arr = np.array([1, 2, 3, 4]), what will arr * 2 return?",
    options: ["[2, 4, 6, 8]", "[1, 2, 3, 4, 2]", "Error", "[1, 4, 9, 16]"],
    correct: 0
  },
  {
    question: "Given: my_list = [1, 2, 2, 3], what will my_list.count(2) return?",
    options: ["1", "2", "3", "0"],
    correct: 1
  }
];

let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let timeLeft = 300; // 5 minutes in seconds
let timerInterval;

const quizLandingEl = document.getElementById('quizLanding');
const quizMainEl = document.getElementById('quizMain');
const startQuizBtn = document.getElementById('startQuiz');
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const submitAnswerBtn = document.getElementById('submitAnswer');
const nextQuestionBtn = document.getElementById('nextQuestion');
const restartQuizBtn = document.getElementById('restartQuiz');
const quizResultEl = document.getElementById('quizResult');
const timerEl = document.getElementById('timer');
const popupEl = document.getElementById('popup');
const popupMessageEl = document.getElementById('popupMessage');
const closePopupBtn = document.getElementById('closePopup');
const progressTextEl = document.getElementById('progressText');
const progressFillEl = document.getElementById('progressFill');

// Function to shuffle array (Fisher-Yates shuffle)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function startTimer() {
  timerInterval = setInterval(() => {
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerEl.textContent = "Time's Up!";
      endQuiz();
      return;
    }
    timeLeft--;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerEl.textContent = `Time Left: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, 1000);
}

function updateProgressBar() {
  progressTextEl.textContent = `Question ${currentQuestionIndex + 1}/10`;
  const progressPercentage = ((currentQuestionIndex + 1) / 10) * 100;
  progressFillEl.style.width = `${progressPercentage}%`;
}

function loadQuestion() {
  console.log(`Loading question ${currentQuestionIndex + 1}`);
  const q = currentQuestions[currentQuestionIndex];
  questionEl.textContent = `Question ${currentQuestionIndex + 1}: ${q.question}`;
  optionsEl.innerHTML = '';

  q.options.forEach((option, index) => {
    const div = document.createElement('div');
    div.className = 'option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'answer';
    input.id = `option${index}`;
    input.value = index;
    const label = document.createElement('label');
    label.htmlFor = `option${index}`;
    label.textContent = option;
    div.appendChild(input);
    div.appendChild(label);
    optionsEl.appendChild(div);
  });

  updateProgressBar();
  submitAnswerBtn.style.display = 'block';
  nextQuestionBtn.style.display = 'none';
  quizResultEl.textContent = '';
}

function checkAnswer() {
  const selectedOption = document.querySelector('input[name="answer"]:checked');
  if (!selectedOption) {
    quizResultEl.textContent = 'Please select an answer!';
    return;
  }

  const answer = parseInt(selectedOption.value);
  console.log(`User selected option ${answer}, correct answer is ${currentQuestions[currentQuestionIndex].correct}`);
  if (answer === currentQuestions[currentQuestionIndex].correct) {
    score++;
    quizResultEl.textContent = 'Correct!';
  } else {
    quizResultEl.textContent = `Wrong! The correct answer was: ${currentQuestions[currentQuestionIndex].options[currentQuestions[currentQuestionIndex].correct]}`;
  }

  submitAnswerBtn.style.display = 'none';
  if (currentQuestionIndex < currentQuestions.length - 1) {
    nextQuestionBtn.style.display = 'block';
  } else {
    endQuiz();
  }
}

function endQuiz() {
  clearInterval(timerInterval);
  timerEl.style.display = 'none'; // Hide the timer
  submitAnswerBtn.style.display = 'none';
  nextQuestionBtn.style.display = 'none';

  let message;
  if (timeLeft <= 0) {
    message = `Time's Up! Better luck next time! ⏰ Your score: ${score}/10`;
    quizResultEl.textContent = message;
    quizResultEl.classList.add('fade-in');
  } else if (score === 1) {
    message = `Give another try! Keep going! 💪 Your score: ${score}/10`;
    quizResultEl.textContent = message;
    quizResultEl.classList.add('fade-in');
  } else if (score === 2 || score === 3) {
    message = `Good try! You're getting there! 🌟 Your score: ${score}/10`;
    quizResultEl.textContent = message;
    quizResultEl.classList.add('fade-in');
  } else if (score === 4 || score === 5) {
    message = `You are doing great! Keep it up! 🚀 Your score: ${score}/10`;
    quizResultEl.textContent = message;
    quizResultEl.classList.add('fade-in');
  } else if (score === 6 || score === 7) {
    message = `Nice effort! You're on the right track! 🌟 Your score: ${score}/10`;
    quizResultEl.textContent = message;
    quizResultEl.classList.add('fade-in');
  } else if (score === 8 || score === 9) {
    message = `Excellent! Almost perfect! 🎉 Your score: ${score}/10`;
    popupMessageEl.textContent = message;
    popupEl.style.display = 'flex';
    launchConfetti();
  } else if (score === 10) {
    message = `Marvellous! Fantastic! 🎉🎈 Your score: ${score}/10`;
    popupMessageEl.textContent = message;
    popupEl.style.display = 'flex';
    document.body.classList.add('glow');
    launchConfetti();
  } else {
    message = `Keep practicing! You'll get there! 📚 Your score: ${score}/10`;
    quizResultEl.textContent = message;
    quizResultEl.classList.add('fade-in');
  }

  restartQuizBtn.style.display = 'block';
}

function launchConfetti() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#4a4a4a', '#2a2a2a', '#ffffff']
  });
}

startQuizBtn.addEventListener('click', () => {
  quizLandingEl.style.display = 'none';
  quizMainEl.style.display = 'block';
  currentQuestions = shuffleArray([...quizData]); // Shuffle questions
  currentQuestionIndex = 0;
  score = 0;
  timeLeft = 300; // 5 minutes
  timerEl.textContent = "Time Left: 05:00";
  timerEl.style.display = 'block';
  loadQuestion();
  startTimer();
});

submitAnswerBtn.addEventListener('click', checkAnswer);

nextQuestionBtn.addEventListener('click', () => {
  currentQuestionIndex++;
  loadQuestion();
});

restartQuizBtn.addEventListener('click', () => {
  quizLandingEl.style.display = 'block';
  quizMainEl.style.display = 'none';
  currentQuestions = shuffleArray([...quizData]); // Shuffle questions again
  currentQuestionIndex = 0;
  score = 0;
  timeLeft = 300;
  timerEl.textContent = "Time Left: 05:00";
  restartQuizBtn.style.display = 'none';
  document.body.classList.remove('glow');
});

closePopupBtn.addEventListener('click', () => {
  popupEl.style.display = 'none';
  restartQuizBtn.style.display = 'block';
});

// Meme Generator Functionality (Using Reddit API for Xavier-Style Healthy Memes)
const memeTitleEl = document.getElementById('memeTitle');
const memeImageEl = document.getElementById('memeImage');
const newMemeBtn = document.getElementById('newMeme');
const memeLoadingEl = document.getElementById('memeLoading');

// List of subreddits focused on clean, Xavier-style humor
const subreddits = [
  "wholesomememes",      // Clean, heartwarming memes
  "IndianMemeTemplates", // Relatable Indian meme templates
  "desimemes",           // Indian humor, often clean
  "AdviceAnimals",       // Classic, lighthearted memes
  "me_irl"               // Relatable, often wholesome memes
];

// Banned keywords to filter out inappropriate content
const bannedKeywords = [
  "nude", "nsfw", "sex", "blood", "gore", 
  "suicide", "kill", "death", "violence", "murder"
];

let memeCache = []; // Cache to store fetched memes

function fetchMeme() {
  console.log('Fetching new Xavier-style meme...');
  memeTitleEl.textContent = 'Loading meme...';
  memeImageEl.style.display = 'none';
  memeLoadingEl.style.display = 'block';

  // If there are cached memes, display one
  if (memeCache.length > 0) {
    const meme = memeCache.pop();
    displayMeme(meme);
    return;
  }

  // Otherwise, fetch new memes from Reddit
  const randomSubreddit = subreddits[Math.floor(Math.random() * subreddits.length)];
  const apiUrl = `https://www.reddit.com/r/${randomSubreddit}/hot.json?limit=50`;

  fetch(apiUrl)
    .then(response => response.json())
    .then(data => {
      const posts = data.data.children;
      // Filter for safe, image-based memes
      const safeMemes = posts.filter(post => 
        post.data.post_hint === "image" &&          // Must be an image
        post.data.over_18 === false &&              // Not NSFW
        !bannedKeywords.some(word => post.data.title.toLowerCase().includes(word)) // No banned keywords
      );

      if (safeMemes.length > 0) {
        // Shuffle and cache the memes
        memeCache = shuffleArray(safeMemes.map(m => ({
          title: m.data.title,
          url: m.data.url
        })));
        const meme = memeCache.pop();
        displayMeme(meme);
      } else {
        memeTitleEl.textContent = 'No memes found. Try again! 😢';
        memeImageEl.style.display = 'none';
        memeLoadingEl.style.display = 'none';
      }
    })
    .catch(error => {
      console.error('Error fetching meme:', error);
      memeTitleEl.textContent = 'Failed to load meme. Try again!';
      memeImageEl.style.display = 'none';
      memeLoadingEl.style.display = 'none';
    });
}

function displayMeme(meme) {
  memeTitleEl.textContent = meme.title;
  memeImageEl.src = ''; // Clear previous image
  memeImageEl.src = meme.url;

  // Handle image load and error events
  memeImageEl.onload = () => {
    console.log(`Successfully loaded meme: ${meme.title}`);
    memeImageEl.style.display = 'block';
    memeLoadingEl.style.display = 'none';
  };

  memeImageEl.onerror = () => {
    console.error(`Failed to load meme image: ${meme.url}`);
    memeTitleEl.textContent = 'Oops! This meme failed to load. Trying another one...';
    memeImageEl.style.display = 'none';
    
    // Try another meme if available
    if (memeCache.length > 0) {
      const nextMeme = memeCache.pop();
      displayMeme(nextMeme);
    } else {
      fetchMeme(); // Fetch a new batch if cache is empty
    }
  };
}

newMemeBtn.addEventListener('click', fetchMeme);

// Load initial content
document.addEventListener('DOMContentLoaded', () => {
  console.log('Page loaded, initializing...');
  showSection('quiz');
  fetchMeme();
});