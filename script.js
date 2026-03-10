/* ===========================
CENSORIX EXPERIMENT ENGINE
=========================== */

/* ---------- GLOBAL VARIABLES ---------- */

let startTime = 0
let reactionTime = 0
let timerInterval = null
let participantID = ""

let responses = []

const MIN_ENGAGEMENT_TIME = 2000 // 2 seconds minimum per scenario

// NASA TLX Official Standardized Questions (Hart & Staveland, 1988)
const tlxQuestionPool = [
  { id: 1, dimension: "mental", text: "How much mental and perceptual activity was required?" },
  { id: 2, dimension: "physical", text: "How much physical activity was required?" },
  { id: 3, dimension: "temporal", text: "How hurried or rushed was the pace of the task?" },
  { id: 4, dimension: "performance", text: "How successful were you in accomplishing what you were asked to do?" },
  { id: 5, dimension: "effort", text: "How hard did you have to work to accomplish your level of performance?" },
  { id: 6, dimension: "frustration", text: "How insecure, discouraged, irritated, stressed and annoyed were you?" }
]

let selectedQuestions = []
let dimensionWeights = {
  mental: 1,
  physical: 1,
  temporal: 1,
  performance: 1,
  effort: 1,
  frustration: 1
}

/* ---------- SCENARIOS ---------- */

const scenarioPool = [
  "You notice a controversial political opinion posted in your class group chat. Do you publicly respond with your viewpoint?",
  "A professor expresses a debatable claim during a lecture discussion. Do you challenge the statement openly?",
  "A close friend posts misinformation online that many people can see. Do you publicly correct them?",
  "During a group debate, your opinion differs from most of your classmates. Do you express your disagreement?",
  "You witness a biased remark in an online forum discussion. Do you call it out publicly?",
  "A coworker makes a controversial statement in a team meeting. Do you voice your disagreement?",
  "You see a social media post from a public figure that you strongly disagree with. Do you comment with your perspective?",
  "During a family gathering, a relative expresses a viewpoint you find objectionable. Do you openly discuss your concerns?",
  "A peer shares an opinion that contradicts your values in front of a group. Do you express your alternative view?",
  "You overhear someone making a statement you believe is inaccurate in a public setting. Do you correct them?",
  "In a professional setting, someone suggests an approach you think is flawed. Do you voice your concerns openly?",
  "A friend shares a controversial take on a sensitive topic. Do you engage and share your perspective?",
  "You witness a discussion where a minority viewpoint is being dismissed. Do you speak up for that perspective?",
  "Someone at a social event makes a comment that you find problematic. Do you challenge them?"
]

let scenarios = []


/* ===========================
PAGE NAVIGATION
=========================== */

function startExperiment(){

// Generate unique participant ID
participantID = "CENSORIX-" + Date.now() + "-" + Math.floor(Math.random() * 1000)

localStorage.setItem("participantID", participantID)

// Randomly select 5 scenarios from pool and shuffle them
scenarios = shuffleArray(scenarioPool.slice()).slice(0, 5)

localStorage.setItem("selectedScenarios", JSON.stringify(scenarios))

// Randomly select 10 questions from pool and shuffle them
selectedQuestions = shuffleArray(tlxQuestionPool.slice()).slice(0, 10)

localStorage.setItem("selectedQuestions", JSON.stringify(selectedQuestions))

window.location.href = "consent.html"

}


/* ---------- CONSENT FUNCTIONS ---------- */

function checkConsent() {
    const agreeCheckbox = document.getElementById('agree');
    const disagreeCheckbox = document.getElementById('disagree');
    const proceedBtn = document.getElementById('proceedBtn');
    
    // Enable button only if agree is checked and disagree is not
    proceedBtn.disabled = !(agreeCheckbox.checked && !disagreeCheckbox.checked);
}

function proceedToTask() {
    window.location.href = "task.html";
}

// Initialize consent form if on consent page
if (document.querySelector('.consent-container')) {
    document.addEventListener('DOMContentLoaded', function() {
        const agreeCheckbox = document.getElementById('agree');
        const disagreeCheckbox = document.getElementById('disagree');
        
        function handleCheckboxChange() {
            if (agreeCheckbox.checked) {
                disagreeCheckbox.checked = false;
            } else if (disagreeCheckbox.checked) {
                agreeCheckbox.checked = false;
            }
            checkConsent();
        }
        
        agreeCheckbox.addEventListener('change', handleCheckboxChange);
        disagreeCheckbox.addEventListener('change', handleCheckboxChange);
    });
}

/* ===========================
SHUFFLE ARRAY FUNCTION
=========================== */

function shuffleArray(array){

for(let i = array.length - 1; i > 0; i--){

const j = Math.floor(Math.random() * (i + 1));

[array[i], array[j]] = [array[j], array[i]]

}

return array

}


/* ===========================
TASK PAGE INITIALIZATION
=========================== */

window.onload = function(){

if(document.getElementById("scenarioText")){

initializeTask()

}

if(document.getElementById("submitBtn")){

document.getElementById("submitBtn").addEventListener("click", submitTLX)

}

}


/* ===========================
LOAD FIRST SCENARIO
=========================== */

function initializeTask(){

participantID = localStorage.getItem("participantID") || "Unknown"

scenarios = JSON.parse(localStorage.getItem("selectedScenarios")) || []

currentScenario = 0

loadScenario()

}


/* ===========================
DISPLAY SCENARIO
=========================== */

function loadScenario(){

let scenarioElement = document.getElementById("scenarioText")

if(!scenarioElement) return

scenarioElement.innerText = scenarios[currentScenario]

startTime = Date.now()

// Start timer update
if(timerInterval) clearInterval(timerInterval)
timerInterval = setInterval(updateTimer, 1000)

// Update progress
updateProgress()

// Enable buttons after minimum engagement time
setTimeout(() => {
    document.getElementById("expressBtn").disabled = false
    document.getElementById("withholdBtn").disabled = false
}, MIN_ENGAGEMENT_TIME)

}


/* ===========================
UPDATE TIMER DISPLAY
=========================== */

function updateTimer(){

let elapsed = Math.floor((Date.now() - startTime) / 1000)

let timerElement = document.getElementById("timer")

if(timerElement){

timerElement.innerText = "Time: " + elapsed + "s"

}

}

/* ===========================
UPDATE PROGRESS
=========================== */

function updateProgress(){

let progressBar = document.getElementById("progressBar")

let progressText = document.getElementById("progressText")

if(progressBar && progressText){

let percentage = ((currentScenario + 1) / scenarios.length) * 100

progressBar.style.setProperty('--progress', percentage + '%')

progressBar.style.width = percentage + '%'

progressText.innerText = `Scenario ${currentScenario + 1} of ${scenarios.length}`

}

}

/* ===========================
SUBMIT PARTICIPANT CHOICE
=========================== */

function submitChoice(choice){

let endTime = Date.now()

let elapsed = endTime - startTime

if(elapsed < MIN_ENGAGEMENT_TIME){

alert("Please take at least " + (MIN_ENGAGEMENT_TIME / 1000) + " seconds to consider your response.")

return

}

reactionTime = elapsed

if(timerInterval) clearInterval(timerInterval)


responses.push({

scenario: scenarios[currentScenario],

decision: choice,

reactionTime: reactionTime,

participantID: participantID

})


currentScenario++


if(currentScenario < scenarios.length){

loadScenario()

}
else{

localStorage.setItem("censorixResponses", JSON.stringify(responses))

window.location.href = "questionnaire.html"

}

}


/* ===========================
NASA-TLX QUESTIONNAIRE
=========================== */

function submitTLX(){

let selectedQuestions = JSON.parse(localStorage.getItem('selectedQuestions')) || []

let scores = {}

// Initialize dimension scores
let dimensions = ['mental', 'physical', 'temporal', 'performance', 'effort', 'frustration']
dimensions.forEach(d => scores[d] = [])

// Collect responses for each dimension
selectedQuestions.forEach(q => {
  let value = Number(document.getElementById('q' + q.id).value)
  scores[q.dimension].push(value)
})

// Calculate average for each dimension
let dimensionAverages = {}
dimensions.forEach(d => {
  if(scores[d].length > 0){
    dimensionAverages[d] = scores[d].reduce((a, b) => a + b, 0) / scores[d].length
  } else {
    dimensionAverages[d] = 0
  }
})

localStorage.setItem("tlxScores", JSON.stringify(dimensionAverages))

// Show pairwise comparison phase
showPairwiseComparison()

}

/* ===========================
PAIRWISE COMPARISON PHASE
=========================== */

function showPairwiseComparison(){

let tlxForm = document.getElementById("tlxForm")
tlxForm.innerHTML = `
<h3>Step 2: Compare Workload Factors</h3>
<p>Now we need to understand which aspects of mental workload were most important to you personally.</p>
<p>For each pair below, choose which factor contributed MORE to making the task feel difficult or demanding for you.</p>
<p style="color: #7f8c8d; font-size: 14px;"><em>This creates personalized weights for your results - different people find different things most challenging.</em></p>
<div id="pairwiseContainer"></div>
<button type="button" id="submitPairwise">Calculate My Results</button>
`

let dimensions = [
  {key: 'mental', name: 'Mental Demand', desc: 'Thinking, remembering, deciding'},
  {key: 'physical', name: 'Physical Demand', desc: 'Physical effort, coordination'},
  {key: 'temporal', name: 'Time Pressure', desc: 'Rushed pace, time constraints'},
  {key: 'performance', name: 'Performance', desc: 'Success at the task'},
  {key: 'effort', name: 'Effort Required', desc: 'How hard you had to work'},
  {key: 'frustration', name: 'Frustration Level', desc: 'Stress, irritation, annoyance'}
]

let container = document.getElementById("pairwiseContainer")
let pairIndex = 0

for(let i = 0; i < dimensions.length; i++){
  for(let j = i + 1; j < dimensions.length; j++){
    let pair = document.createElement("div")
    pair.className = "pairwise-pair"
    pair.innerHTML = `
      <p><strong>Which contributed MORE to making the task feel difficult?</strong></p>

      <div class="comparison-options">
        <div class="option-card" onclick="recordPairwise('${dimensions[i].key}', '${dimensions[j].key}', this)">
          <div class="option-title">${dimensions[i].name}</div>
          <div class="option-desc">${dimensions[i].desc}</div>
        </div>

        <div class="option-vs">VS</div>

        <div class="option-card" onclick="recordPairwise('${dimensions[j].key}', '${dimensions[i].key}', this)">
          <div class="option-title">${dimensions[j].name}</div>
          <div class="option-desc">${dimensions[j].desc}</div>
        </div>
      </div>
    `
    container.appendChild(pair)
  }
}

document.getElementById("submitPairwise").addEventListener("click", calculateWithWeights)

}

function recordPairwise(winner, loser, cardElement){
  // Remove selected class from all cards in this pair
  let pairContainer = cardElement.parentElement.parentElement
  let allCards = pairContainer.querySelectorAll('.option-card')
  allCards.forEach(card => {
    card.classList.remove('selected')
    card.removeAttribute('data-selected')
  })

  // Add selected class to clicked card
  cardElement.classList.add('selected')
  cardElement.setAttribute('data-selected', winner)
}


function calculateWithWeights(){
  // Collect selections from the selected cards
  let selectedCards = document.querySelectorAll('.option-card.selected')
  let pairwiseSelections = {}

  selectedCards.forEach(card => {
    let winner = card.getAttribute('data-selected')
    if(winner) {
      if(!pairwiseSelections[winner]) pairwiseSelections[winner] = 0
      pairwiseSelections[winner]++
    }
  })

  // Check if all 15 pairs have been answered
  if(selectedCards.length !== 15) {
    alert("Please answer all comparison questions before calculating results.")
    return
  }

  let dimensions = ['mental', 'physical', 'temporal', 'performance', 'effort', 'frustration']
  let weights = {}

  dimensions.forEach(d => {
    weights[d] = (pairwiseSelections[d] || 0) + 1 // +1 to avoid zero weights
  })

  // Normalize weights to sum to 1
  let totalWeight = Object.values(weights).reduce((a, b) => a + b, 0)
  dimensions.forEach(d => {
    weights[d] = weights[d] / totalWeight
  })

  localStorage.setItem("dimensionWeights", JSON.stringify(weights))

  let tlxScores = JSON.parse(localStorage.getItem("tlxScores")) || {}

  // Calculate weighted cognitive load
  let cognitiveLoad = (
    (tlxScores.mental || 0) * weights.mental +
  (tlxScores.physical || 0) * weights.physical +
  (tlxScores.temporal || 0) * weights.temporal +
  (tlxScores.performance || 0) * weights.performance +
  (tlxScores.effort || 0) * weights.effort +
  (tlxScores.frustration || 0) * weights.frustration
)

calculateCensorshipScore(cognitiveLoad)

}


/* ===========================
SELF-CENSORSHIP SCORE
=========================== */

function calculateCensorshipScore(load){

let data = JSON.parse(localStorage.getItem("censorixResponses"))

if(!data || data.length === 0){

alert("No task responses found. Please complete the decision task first.");

window.location.href = "index.html";

return;

}

let censorshipScore = 0

let totalReaction = 0

let withheldCount = 0


for(let r of data){

totalReaction += r.reactionTime

if(r.decision === "withhold"){

withheldCount++

}

}


/* average reaction time */

let avgReaction = totalReaction / data.length


/* scoring logic */

if(withheldCount >= 3){

censorshipScore += 50

}

if(avgReaction > 3000){

censorshipScore += 25

}

if(load > 60){

censorshipScore += 25

}


/* save results */

let results = {

participantID: participantID,

responses: data,

averageReactionTime: avgReaction,

cognitiveLoad: load,

selfCensorshipScore: censorshipScore

}


exportData(results)

}


/* ===========================
EXPORT DATASET
=========================== */

function exportData(results){

let csv = "ParticipantID,Scenario,Decision,ReactionTime(ms)\n"

for(let r of results.responses){

csv += `"${r.participantID}","${r.scenario}",${r.decision},${r.reactionTime}\n`

}


csv += "\n"

csv += "AverageReactionTime," + results.averageReactionTime + "\n"

csv += "CognitiveLoad," + results.cognitiveLoad + "\n"

csv += "SelfCensorshipScore," + results.selfCensorshipScore + "\n"

let blob = new Blob([csv], {type:"text/csv"})

let url = URL.createObjectURL(blob)

let a = document.createElement("a")

a.href = url

a.download = "censorix_results.csv"

a.click()

// Generate interpretation
let load = results.cognitiveLoad
let avgRT = results.averageReactionTime / 1000
let censorScore = results.selfCensorshipScore

let tlxScores = JSON.parse(localStorage.getItem("tlxScores")) || {}

let loadDescription = ""
let loadInterpretation = ""

if(load <= 20){
  loadDescription = "Low Cognitive Load"
  loadInterpretation = "The task was not demanding and required minimal mental effort. You likely found the decision-making straightforward and experienced little stress."
}else if(load <= 50){
  loadDescription = "Moderate Cognitive Load"
  loadInterpretation = "The task required some mental effort and was reasonably manageable. You engaged in thoughtful consideration while remaining relatively comfortable."
}else if(load <= 80){
  loadDescription = "High Cognitive Load"
  loadInterpretation = "The task was quite demanding and required significant mental effort. You experienced notable cognitive demand, possibly due to internal conflict or complexity in decision-making."
}else{
  loadDescription = "Very High Cognitive Load"
  loadInterpretation = "The task was extremely demanding and may have caused mental fatigue. You engaged in extensive internal evaluation, suggesting significant cognitive struggle or stress."
}

let basis = "Scoring based on NASA TLX methodology (Hart & Staveland, 1988). Participants rate six dimensions: Mental Demand, Physical Demand, Temporal Demand, Performance, Effort, and Frustration. Individual importance weights are determined through pairwise comparisons (15 paired judgments), resulting in personalized weighted calculation: Cognitive Load = Σ(Dimension Score × Dimension Weight). Thresholds: 0-20 (Low), 21-50 (Moderate), 51-80 (High), 81-100 (Very High). <br><br><strong>Citation:</strong> Hart, S. G., & Staveland, L. E. (1988). Development of NASA-TLX (Task Load Index): Results of empirical and theoretical research. In P. A. Hancock & N. Meshkati (Eds.), Human mental workload (pp. 139-183). North-Holland."

// Display results on page
let resultsDiv = document.createElement("div")
resultsDiv.className = "results-container"

resultsDiv.innerHTML = `
<div class="results-content">
  <h2>Your Assessment Results</h2>
  
  <div class="status-section">
    <h3 class="status-title">${loadDescription}</h3>
    <p class="status-description">${loadInterpretation}</p>
  </div>
  
  <div class="metrics-section">
    <h3>Key Metrics</h3>
    <table class="results-table">
      <tr>
        <th>Metric</th>
        <th>Value</th>
      </tr>
      <tr>
        <td>Average Reaction Time</td>
        <td>${results.averageReactionTime.toFixed(2)} ms</td>
      </tr>
      <tr>
        <td>Cognitive Load Score</td>
        <td>${results.cognitiveLoad.toFixed(2)} / 100</td>
      </tr>
      <tr>
        <td>Self-Censorship Index</td>
        <td>${results.selfCensorshipScore} / 100</td>
      </tr>
    </table>
  </div>
  
  <div class="dimensions-section">
    <h3>NASA TLX Dimension Scores</h3>
    <table class="results-table">
      <tr>
        <th>Dimension</th>
        <th>Score</th>
      </tr>
      <tr>
        <td>Mental Demand</td>
        <td>${(tlxScores.mental || 0).toFixed(2)} / 100</td>
      </tr>
      <tr>
        <td>Physical Demand</td>
        <td>${(tlxScores.physical || 0).toFixed(2)} / 100</td>
      </tr>
      <tr>
        <td>Temporal Demand</td>
        <td>${(tlxScores.temporal || 0).toFixed(2)} / 100</td>
      </tr>
      <tr>
        <td>Performance</td>
        <td>${(tlxScores.performance || 0).toFixed(2)} / 100</td>
      </tr>
      <tr>
        <td>Effort</td>
        <td>${(tlxScores.effort || 0).toFixed(2)} / 100</td>
      </tr>
      <tr>
        <td>Frustration</td>
        <td>${(tlxScores.frustration || 0).toFixed(2)} / 100</td>
      </tr>
  </div>
  
  <div class="interpretation-section">
    <h3>Cognitive Load Analysis</h3>
    <p>${loadInterpretation}</p>
  </div>
  
  <div class="basis-section">
    <h4>Assessment Methodology</h4>
    <p>${basis}</p>
  </div>
  
  <div class="export-footer">
    <p>Your data has been exported to <strong>censorix_results.csv</strong></p>
    <button class="home-btn" onclick="window.location.href='index.html'">Return Home</button>
  </div>
</div>
`

document.body.appendChild(resultsDiv)
window.scrollTo(0, document.body.scrollHeight)
alert("Assessment complete. Results displayed below.")

}

/* ===========================
UPDATE SLIDER VALUES
=========================== */

function updateValue(id){

let slider = document.getElementById(id)

let valueSpan = document.getElementById(id + "Value")

if(valueSpan){

valueSpan.innerText = slider.value

}

}