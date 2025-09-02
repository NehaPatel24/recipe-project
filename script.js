// Get references to HTML elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const recipeResults = document.getElementById('recipe-results');

// The API URL to search for meals
const API_URL = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';


// --- EVENT LISTENERS ---

// This function runs when you click the "Search" button
searchForm.addEventListener('submit', (e) => {
    e.preventDefault(); // This stops the page from reloading
    const query = searchInput.value.trim();
    if (query) {
        fetchRecipes(query);
    }
});

// This function handles all clicks inside the results area
recipeResults.addEventListener('click', (e) => {
    // 1. Handle card flipping
    const card = e.target.closest('.recipe-card');
    if (card && !e.target.closest('button')) {
        card.classList.toggle('is-flipped');
    }

    // 2. Handle removing a step
    if (e.target.classList.contains('remove-step-btn')) {
        const stepToRemove = e.target.closest('.step-item');
        const container = stepToRemove.parentElement;
        stepToRemove.remove();
        updateStepNumbers(container);
    }

    // 3. Handle adding a new step
    if (e.target.classList.contains('add-step-btn')) {
        const cardBack = e.target.closest('.card-back');
        const stepsContainer = cardBack.querySelector('.steps-container');
        const newStepNumber = stepsContainer.children.length + 1;

        const newStep = document.createElement('div');
        newStep.className = 'step-item';
        newStep.innerHTML = `
            <div class="step-header">Step ${newStepNumber}</div>
            <div class="step-instruction" contenteditable="true">New step...</div>
            <button class="remove-step-btn" title="Remove step">×</button>
        `;
        stepsContainer.appendChild(newStep);
        
        const newStepText = newStep.querySelector('.step-instruction');
        newStepText.focus();
        document.execCommand('selectAll', false, null);
    }
});


// --- API AND DISPLAY FUNCTIONS ---

async function fetchRecipes(query) {
    recipeResults.innerHTML = '<p class="initial-message">Searching for your recipe...</p>';
    try {
        const response = await fetch(API_URL + query);
        const data = await response.json();
        displayRecipes(data.meals);
    } catch (error) {
        recipeResults.innerHTML = '<p class="error-message">Sorry, something went wrong. Check your internet connection.</p>';
        console.error('Error fetching recipes:', error);
    }
}

function displayRecipes(meals) {
    recipeResults.innerHTML = ''; 

    if (!meals) {
        recipeResults.innerHTML = `<p class="error-message">Sorry, no recipes found for that name. Please try another search like "pizza" or "cake".</p>`;
        return;
    }

    meals.forEach(meal => {
        const recipeCard = document.createElement('div');
        recipeCard.className = 'recipe-card';

        const steps = meal.strInstructions
            .split('\r\n')
            .filter(step => step.trim() !== '');
        
        const instructionsHTML = steps.map((step, index) => {
            // **THIS IS THE FIX: Remove repetitive "STEP X" from the instruction text**
            const cleanStep = step.replace(/^(STEP|Step)\s*\d+\s*[:.-]?\s*/, '');

            return `
                <div class="step-item">
                    <div class="step-header">Step ${index + 1}</div>
                    <div class="step-instruction">${cleanStep}</div>
                    <button class="remove-step-btn" title="Remove step">×</button>
                </div>
            `;
        }).join('');

        recipeCard.innerHTML = `
            <div class="card-inner">
                <div class="card-front">
                    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                    <h3>${meal.strMeal}</h3>
                </div>
                <div class="card-back">
                    <div class="card-back-content">
                        <h3>${meal.strMeal}</h3>
                        <div class="steps-container">${instructionsHTML}</div>
                    </div>
                    <button class="add-step-btn">Add New Step</button>
                </div>
            </div>
        `;
        recipeResults.appendChild(recipeCard);
    });
}

function updateStepNumbers(container) {
    const steps = container.querySelectorAll('.step-item');
    steps.forEach((step, index) => {
        const header = step.querySelector('.step-header');
        if (header) {
            header.textContent = `Step ${index + 1}`;
        }
    });
}