let questions = [];
let currentIndex = 0;
let score = 0;
let quizCompleted = false;

async function fetchQuestions() {
    const res = await fetch("https://opentdb.com/api.php?amount=5&category=18&difficulty=easy&type=multiple");
    const data = await res.json();
    return data.results;
}

function formatQuestions(raw){
    return raw.map(q => {
        let options = [...q.incorrect_answers, q.correct_answer];
        options.sort(() => Math.random() - 0.5); 

        return {
            question: decodeHTML(q.question),
            options: options.map(opt => decodeHTML(opt)),
            answer: decodeHTML(q.correct_answer)
        };
    });
}

function decodeHTML(html) {
    let txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

function loadQuestion(){
    let q = questions[currentIndex];
    
    document.getElementById("question").innerText = `Q${currentIndex + 1}: ${q.question}`;
    let buttons = document.querySelectorAll(".option");

    buttons.forEach((btn, i) => {
        btn.innerHTML = q.options[i];
        btn.disabled = false;
        btn.style.background = "";    
    });

    document.getElementById("nextBtn").disabled = true;
    document.getElementById("progress").innerHTML = `Question ${currentIndex+1} / 5`;
}

document.querySelectorAll(".option").forEach(btn => {
    btn.addEventListener("click", selectAnswer);
});

function selectAnswer(e){
    let selected = e.target.innerText;
    let correct = questions[currentIndex].answer;

    let buttons = document.querySelectorAll(".option");

    buttons.forEach(btn => {
        btn.disabled = true;
        
        if(btn.innerText === correct){
            btn.style.background = "lightgreen";
        }
    });
    
    if(selected === correct){
        score++;
        e.target.style.background = "lightgreen";
    } else {
        e.target.style.background = "salmon";
    }
    
    document.getElementById("nextBtn").disabled = false;
}

document.getElementById("nextBtn").addEventListener("click", () => {
    if (quizCompleted) {
        quizCompleted = false;
        document.getElementById("nextBtn").innerText = "Next";
        initQuiz();
        return;
    }
    
    currentIndex++;
    
    if (currentIndex < questions.length) {
        loadQuestion();
    } else {
        showResult();
    }
});


function showResult(){
    document.getElementById("question").innerText =
        `Quiz Finished! Your Score: ${score} / 5`;

    document.querySelectorAll(".option").forEach(btn => {
        btn.style.display = "none";
    });

    document.getElementById("nextBtn").innerText = "Restart Quiz";
    document.getElementById("nextBtn").disabled = false;

    quizCompleted = true;
}

async function initQuiz() {
    document.getElementById("loader").style.display = "flex";
    document.querySelector(".quiz-box").style.display = "none";

    let raw = await fetchQuestions();
    questions = formatQuestions(raw);
    currentIndex = 0;
    score = 0;

    document.getElementById("loader").style.display = "none";
    document.querySelector(".quiz-box").style.display = "block";

    document.querySelectorAll(".option").forEach(btn => {
        btn.style.display = "block";
    });

    loadQuestion();
}

document.getElementById("start").addEventListener("click",()=>{
    document.getElementById("start-box").style.display="none";
    initQuiz();
});