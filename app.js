document.getElementById('health-form').addEventListener('submit', function(e) {
    e.preventDefault();

    // Collect data
    const age = parseInt(document.getElementById('age').value);
    const gender = document.getElementById('gender').value;
    const weight = parseFloat(document.getElementById('weight').value);
    const height = parseFloat(document.getElementById('height').value);
    const activity = document.getElementById('activity').value;
    const goal = document.getElementById('goal').value;
    
    const diseases = Array.from(document.querySelectorAll('input[name="disease"]:checked'))
        .map(cb => cb.value);

    // 1. Calculate BMR (Mifflin-St Jeor)
    let bmr;
    if (gender === 'male') {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // 2. TDEE Multipliers
    const multipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725
    };
    const tdee = bmr * multipliers[activity];

    let targetCalories = tdee;
    let goalText = "Maintain Weight";
    if (goal === 'lose') {
        targetCalories = tdee - 500;
        goalText = "Lose Weight (Deficit)";
    } else if (goal === 'gain') {
        targetCalories = tdee + 500;
        goalText = "Gain Weight (Surplus)";
    }


    // 3. Protein Calculation
    let proteinFactor = 0.8; // Default sedentary
    if (activity === 'light') proteinFactor = 1.0;
    if (activity === 'moderate') proteinFactor = 1.2;
    if (activity === 'active') proteinFactor = 1.5;

    // Kidney disease adjustment
    if (diseases.includes('kidney')) {
        proteinFactor = 0.7; // Restricted
    }
    
    const totalProtein = weight * proteinFactor;

    // 4. Vitamin Requirements (Simplified RDA)
    let vitamins = [
        { name: 'Vitamin D', value: '600-800 IU', note: 'Bone health' },
        { name: 'Vitamin C', value: gender === 'male' ? '90 mg' : '75 mg', note: 'Immunity' },
        { name: 'Vitamin B12', value: '2.4 mcg', note: 'Energy & Nerves' }
    ];

    // Disease specific adjustments
    const warnings = [];
    if (diseases.includes('diabetes')) {
        warnings.push('Focus on complex carbohydrates and high fiber (30g+ daily).');
    }
    if (diseases.includes('hypertension')) {
        warnings.push('Limit sodium to <2300mg/day and increase potassium-rich foods.');
    }
    if (diseases.includes('kidney')) {
        warnings.push('Protein intake restricted to prevent renal strain. Consult a specialist.');
    }
    if (diseases.includes('anemia')) {
        vitamins.push({ name: 'Iron', value: gender === 'female' ? '25 mg+' : '15 mg+', note: 'Boosted for Anemia' });
        warnings.push('Increase Iron and Vitamin C intake for better absorption.');
    } else {
        vitamins.push({ name: 'Iron', value: gender === 'female' ? '18 mg' : '8 mg', note: 'Oxygen transport' });
    }

    // 5. Update UI
    document.getElementById('res-calories').innerText = Math.round(targetCalories) + ' kcal';
    document.getElementById('res-goal-badge').innerText = goalText;
    document.getElementById('res-protein').innerText = Math.round(totalProtein) + 'g';
    
    document.getElementById('user-summary').innerText = 
        `${age}y ${gender.charAt(0).toUpperCase() + gender.slice(1)} | ${weight}kg | ${height}cm`;

    const vitContainer = document.getElementById('res-vitamins');
    vitContainer.innerHTML = '';
    vitamins.forEach(v => {
        const div = document.createElement('div');
        div.style.marginBottom = '0.75rem';
        div.innerHTML = `
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem;">
                <span>${v.name}</span>
                <span style="font-weight: 600; color: white;">${v.value}</span>
            </div>
            <div style="font-size: 0.7rem; color: var(--text-muted);">${v.note}</div>
        `;
        vitContainer.appendChild(div);
    });

    const warningEl = document.getElementById('health-warnings');
    const warningList = document.getElementById('warning-list');
    if (warnings.length > 0) {
        warningEl.classList.remove('hidden');
        warningList.innerHTML = warnings.map(w => `<li>${w}</li>`).join('');
    } else {
        warningEl.classList.add('hidden');
    }

    // 6. Generate Diet Plan
    const dietGrid = document.getElementById('diet-grid');
    let mealPlan = [];

    // Simple robust diet plan based on goal
    if (goal === 'lose') {
        mealPlan = [
            { meal: 'Breakfast', food: 'Oats with Almond Milk & Berries OR Moong Dal Chilla', cals: '300 kcal' },
            { meal: 'Lunch', food: '1 Roti/1 Bowl Quinoa, Dal, Large Bowl of Mixed Veg Salad', cals: '400 kcal' },
            { meal: 'Snack', food: 'Green Tea & Roasted Makhana (Fox nuts) OR Apple', cals: '100 kcal' },
            { meal: 'Dinner', food: 'Grilled Paneer/Chicken, Sautéed Veggies, Light Soup', cals: '350 kcal' }
        ];
    } else if (goal === 'gain') {
        mealPlan = [
            { meal: 'Breakfast', food: '3-Egg Omelette OR Paneer Paratha, Banana Shake with Nuts', cals: '600 kcal' },
            { meal: 'Lunch', food: '2-3 Rotis, Large Bowl Rice, Thick Dal/Chicken Curry, Curd', cals: '800 kcal' },
            { meal: 'Snack', food: 'Peanut Butter Toast OR Handful of Mixed Nuts & Dates', cals: '350 kcal' },
            { meal: 'Dinner', food: 'Rice/Rotis, Soya/Chicken Curry, Potato Veggie', cals: '700 kcal' }
        ];
    } else { // Maintain
        mealPlan = [
            { meal: 'Breakfast', food: 'Poha/Upma with Veggies OR 2 Eggs on Whole Wheat Toast', cals: '400 kcal' },
            { meal: 'Lunch', food: '2 Rotis, Portion of Rice, Dal, Seasonal Vegetable Subzi', cals: '600 kcal' },
            { meal: 'Snack', food: 'Filter Coffee/Tea (Less Sugar) with 2 Marie Biscuits', cals: '150 kcal' },
            { meal: 'Dinner', food: '1-2 Rotis, Paneer/Chicken, Salad', cals: '500 kcal' }
        ];
    }

    // Adjust for diabetes if needed
    if (diseases.includes('diabetes')) {
        mealPlan = mealPlan.map(m => {
            if(m.food.includes('Banana Shake') || m.food.includes('Dates') || m.food.includes('Potato') || m.food.includes('White Rice')) {
                return { ...m, food: m.food + ' (Use Low GI alternatives: No added sugar, swap potato for greens, use brown rice)' };
            }
            return m;
        });
    }

    dietGrid.innerHTML = mealPlan.map(meal => `
        <div class="diet-card">
            <h4 style="color: var(--secondary); margin-bottom: 0.5rem; font-size: 1.1rem;">${meal.meal}</h4>
            <p style="font-size: 0.95rem; margin-bottom: 0.5rem; color: var(--text-main);">${meal.food}</p>
            <span class="badge" style="background: rgba(59, 130, 246, 0.1); color: var(--secondary);">${meal.cals} (est)</span>
        </div>
    `).join('');

    // Transition views
    document.getElementById('form-section').classList.add('hidden');
    document.getElementById('results-section').classList.remove('hidden');
});
