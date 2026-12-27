
// Get HTML elements
const stepsDisplay = document.getElementById("stepsDisplay");
const caloriesDisplay = document.getElementById("caloriesDisplay");
const minutesDisplay = document.getElementById("minutesDisplay");

const stepsInput = document.getElementById("stepsInput");
const updateSteps = document.getElementById("updateSteps");

const exerciseInput = document.getElementById("exerciseInput");
const durationInput = document.getElementById("durationInput");
const caloriesInput = document.getElementById("caloriesInput");
const addWorkout = document.getElementById("addWorkout");

const workoutList = document.getElementById("workoutList");
const weeklySummary = document.getElementById("weeklySummary");

// Today's date
const today = new Date();
const dateKey = getDateKey(today);

document.getElementById("today").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
    });

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Load saved data safely
function loadData(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch {
        return fallback;
    }
}

let records = loadData("fitnessRecords", {});
let workouts = loadData("fitnessWorkouts", []);

if (!records || typeof records !== "object" ||
    Array.isArray(records)) records = {};

if (!Array.isArray(workouts)) workouts = [];

// Get today's record
function getTodayRecord() {
    if (!records[dateKey]) {
        records[dateKey] = {
            steps: 0,
            calories: 0,
            minutes: 0
        };
    }
    return records[dateKey];
}

// Save fitness data
function saveData() {
    localStorage.setItem(
        "fitnessRecords",
        JSON.stringify(records)
    );

    localStorage.setItem(
        "fitnessWorkouts",
        JSON.stringify(workouts)
    );
}

// Update progress bars
function setProgress(id, value, goal) {
    const percent = Math.min(
        (value / goal) * 100,
        100
    );

    document.getElementById(id).style.width =
        percent + "%";
}

// Display dashboard
function updateDashboard() {
    const data = getTodayRecord();

    stepsDisplay.textContent =
        data.steps.toLocaleString("en-IN");

    caloriesDisplay.textContent = data.calories;

    minutesDisplay.textContent =
        data.minutes + " min";

    stepsInput.value = data.steps;

    setProgress("stepsProgress", data.steps, 10000);
    setProgress("caloriesProgress", data.calories, 500);
    setProgress("minutesProgress", data.minutes, 60);

    saveData();
}

// Update steps
updateSteps.addEventListener("click", () => {
    const steps = Number(stepsInput.value);

    if (
        stepsInput.value.trim() === "" ||
        !Number.isSafeInteger(steps) ||
        steps < 0
    ) {
        alert("Enter a valid step count!");
        return;
    }

    getTodayRecord().steps = steps;

    updateDashboard();

    alert("Steps updated successfully!");
});

// Add workout
addWorkout.addEventListener("click", () => {
    const exercise = exerciseInput.value;
    const duration = Number(durationInput.value);
    const calories = Number(caloriesInput.value);

    if (
        !exercise ||
        durationInput.value.trim() === "" ||
        caloriesInput.value.trim() === "" ||
        !Number.isSafeInteger(duration) ||
        !Number.isSafeInteger(calories) ||
        duration <= 0 ||
        calories < 0
    ) {
        alert("Please enter valid workout details!");
        return;
    }

    const workout = {
        exercise: exercise,
        duration: duration,
        calories: calories,
        date: dateKey
    };

    workouts.push(workout);

    const data = getTodayRecord();

    data.minutes += duration;
    data.calories += calories;

    saveData();
    updateDashboard();
    displayWorkouts();
    displayWeeklySummary();

    exerciseInput.value = "";
    durationInput.value = "";
    caloriesInput.value = "";

    alert("Workout added successfully!");
});

// Display workout history
function displayWorkouts() {
    workoutList.replaceChildren();

    const todayWorkouts = workouts.filter(
        workout => workout.date === dateKey
    );

    if (todayWorkouts.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "No workouts recorded yet.";
        workoutList.appendChild(empty);
        return;
    }

    todayWorkouts.forEach(workout => {
        const item = document.createElement("div");
        item.className = "workout-item";

        const title = document.createElement("strong");
        title.textContent = "🏃 " + workout.exercise;

        const details = document.createElement("p");
        details.textContent =
            `${workout.duration} minutes | ${workout.calories} kcal`;

        item.append(title, details);
        workoutList.appendChild(item);
    });
}

// Display last 7 days summary
function displayWeeklySummary() {
    weeklySummary.replaceChildren();

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = getDateKey(date);
        const data = records[key] || {
            steps: 0,
            calories: 0,
            minutes: 0
        };

        const row = document.createElement("div");
        row.className = "day-row";

        const day = document.createElement("span");
        day.textContent = date.toLocaleDateString(
            "en-IN",
            { weekday: "short", day: "numeric" }
        );

        const activity = document.createElement("span");
        activity.textContent =
            `${data.steps} steps | ${data.calories} kcal`;

        row.append(day, activity);
        weeklySummary.appendChild(row);
    }
}

// Initial display
updateDashboard();
displayWorkouts();
displayWeeklySummary();
