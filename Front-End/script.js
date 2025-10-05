// script.js - Updated with Construction Impact Analysis

const API_ENDPOINT = 'http://localhost:5000/api/risk-analysis';
let riskChart = null;

const recommendations = {
    Flood: {
        level: 'Moderate Risk',
        list: [
            "Monitor weather alerts and local advisories.",
            "Clear gutters and downspouts regularly.",
            "Consider flood insurance and raise utilities.",
            "Know your evacuation routes and plan."
        ]
    },
    Wildfire: {
        level: 'Moderate Risk',
        list: [
            "Clear debris and dry vegetation from roof/gutters.",
            "Trim tree branches away from the house.",
            "Create an emergency plan and go-kit.",
            "Monitor local fire danger and burn bans."
        ]
    },
    Drought: {
        level: 'High Risk',
        list: [
            "Install water-efficient appliances and low-flow fixtures.",
            "Utilize drip irrigation systems for landscaping.",
            "Apply mulching to soil to retain moisture.",
            "Commit to significant reduction in outdoor water usage."
        ]
    },
    Construction: {
        level: 'Site Specific',
        list: [
            "Consult with local building authorities for specific requirements",
            "Hire qualified geotechnical engineers for soil analysis",
            "Consider climate-resilient building materials",
            "Implement proper drainage and foundation systems",
            "Plan for emergency access and evacuation routes"
        ]
    }
};

// Construction impact data based on risk levels
const constructionImpacts = {
    high: {
        Flood: {
            icon: "🌊",
            title: "Flood Zone Construction",
            description: "High flood risk requires specialized construction measures",
            impactLevel: "high",
            issues: [
                "Elevated foundation requirements",
                "Waterproofing and drainage systems needed",
                "Potential for structural damage during floods",
                "Higher insurance costs",
                "Limited basement construction"
            ],
            solutions: [
                "Build above base flood elevation",
                "Install sump pumps and backflow valves",
                "Use flood-resistant materials",
                "Create proper grading and drainage"
            ]
        },
        Wildfire: {
            icon: "🔥",
            title: "Wildfire Prone Area",
            description: "Construction in high wildfire risk zones requires fire-resistant design",
            impactLevel: "high",
            issues: [
                "Ember intrusion potential",
                "Radiant heat exposure",
                "Limited vegetation clearance requirements",
                "Fire department access challenges",
                "Evacuation route planning needed"
            ],
            solutions: [
                "Fire-resistant roofing and siding",
                "Defensible space creation",
                "Spark arrestors on vents",
                "Non-combustible landscaping"
            ]
        },
        Drought: {
            icon: "🏜️",
            title: "Water-Scarce Region",
            description: "Construction in drought-prone areas faces water availability challenges",
            impactLevel: "moderate",
            issues: [
                "Limited water for construction",
                "Soil stability concerns",
                "Landscaping water restrictions",
                "Potential for water rationing",
                "Higher utility costs"
            ],
            solutions: [
                "Water-efficient construction methods",
                "Drought-tolerant landscaping",
                "Rainwater harvesting systems",
                "Greywater recycling implementation"
            ]
        }
    },
    moderate: {
        Flood: {
            icon: "💧",
            title: "Moderate Flood Risk",
            description: "Standard flood precautions recommended",
            impactLevel: "moderate",
            issues: [
                "Occasional water accumulation",
                "Drainage system requirements",
                "Land grading considerations",
                "Foundation moisture protection"
            ],
            solutions: [
                "Proper site grading",
                "French drain installation",
                "Waterproof foundation coatings",
                "Elevate electrical systems"
            ]
        },
        Wildfire: {
            icon: "🌳",
            title: "Moderate Wildfire Risk",
            description: "Basic fire-resistant features recommended",
            impactLevel: "moderate",
            issues: [
                "Seasonal fire risk",
                "Vegetation management needed",
                "Limited ember exposure"
            ],
            solutions: [
                "Class A roofing materials",
                "Maintain defensible space",
                "Fire-resistant decking",
                "Regular vegetation clearance"
            ]
        },
        Drought: {
            icon: "💦",
            title: "Periodic Water Concerns",
            description: "Water conservation measures advised",
            impactLevel: "low",
            issues: [
                "Seasonal water restrictions",
                "Landscaping water needs",
                "Construction schedule considerations"
            ],
            solutions: [
                "Low-flow fixtures",
                "Drought-resistant plants",
                "Efficient irrigation systems",
                "Water monitoring during construction"
            ]
        }
    },
    low: {
        Flood: {
            icon: "✅",
            title: "Low Flood Risk",
            description: "Standard construction practices generally sufficient",
            impactLevel: "low",
            issues: [
                "Minimal flood concerns",
                "Basic drainage requirements"
            ],
            solutions: [
                "Standard foundation design",
                "Basic site drainage",
                "Regular gutter maintenance"
            ]
        },
        Wildfire: {
            icon: "✅",
            title: "Low Wildfire Risk",
            description: "Minimal fire-related construction requirements",
            impactLevel: "low",
            issues: [
                "Standard building codes apply",
                "Basic vegetation management"
            ],
            solutions: [
                "Follow local building codes",
                "Maintain basic clearance",
                "Standard roofing materials"
            ]
        },
        Drought: {
            icon: "✅",
            title: "Adequate Water Supply",
            description: "Normal water availability for construction",
            impactLevel: "low",
            issues: [
                "Standard water usage",
                "Normal landscaping options"
            ],
            solutions: [
                "Standard plumbing fixtures",
                "Conventional landscaping",
                "Regular water management"
            ]
        }
    }
};

// DOM Elements
const riskResultsEl = document.querySelector('.risk-results');
const analyzeBtn = document.getElementById('analyze-btn');
const footerAnalysisEl = document.querySelector('footer p:first-child');
const impactCardsEl = document.getElementById('impact-cards');

/**
 * Test server connection
 */
async function testServerConnection() {
    try {
        const response = await fetch('http://localhost:5000/health', {
            method: 'GET'
        });
        return response.ok;
    } catch (error) {
        return false;
    }
}

/**
 * Show connection error message
 */
function showConnectionError() {
    riskResultsEl.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #cc0000;">
            <h3>🚨 Server Connection Error</h3>
            <p>Cannot connect to the risk analysis server.</p>
            <div style="background: #ffeaea; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <strong>To fix this:</strong>
                <ol style="text-align: left; display: inline-block; margin: 10px 0;">
                    <li>Make sure <code>server.py</code> is running</li>
                    <li>Check that port 5000 is not blocked</li>
                    <li>Try refreshing the page</li>
                </ol>
            </div>
            <button onclick="window.location.reload()" 
                    style="background: #186b81; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer;">
                🔄 Retry Connection
            </button>
        </div>
    `;
}

/**
 * Renders the risk assessment cards based on the fetched data from the API.
 */
function renderRiskCards(data) {
    riskResultsEl.innerHTML = ''; // Clear previous results

    // Extract the risk_assessments object from the response
    const riskAssessments = data.risk_assessments || data;
    
    // Check if we have valid data
    if (!riskAssessments || Object.keys(riskAssessments).length === 0) {
        riskResultsEl.innerHTML = '<div style="text-align: center; padding: 20px; color: #666;">No risk data available for this location.</div>';
        return;
    }

    for (const riskName in riskAssessments) {
        const risk = riskAssessments[riskName];
        
        // Use the level to determine the CSS class
        const levelClass = risk.level ? risk.level.toLowerCase().split(' ')[0] : 'moderate';

        const card = document.createElement('div');
        card.className = `risk-card ${levelClass}`;
        
        card.innerHTML = `
            <div class="risk-name">${riskName} Risk</div>
            <div class="risk-info">
                <strong>${risk.trend || 'Stable'}</strong> trend <br>
                Confidence: <strong>${risk.confidence || 'N/A'}%</strong>
            </div>
            <div class="risk-score">
                ${risk.score}%
                <span class="risk-level">${risk.level || 'Moderate'} Risk</span>
            </div>
        `;
        riskResultsEl.appendChild(card);
    }
}

/**
 * Render construction impact analysis based on risk data
 */
function renderConstructionImpacts(riskData) {
    const riskAssessments = riskData.risk_assessments || riskData;
    impactCardsEl.innerHTML = '';

    for (const riskName in riskAssessments) {
        const risk = riskAssessments[riskName];
        const riskLevel = risk.level.toLowerCase();
        
        // Get the appropriate impact data based on risk level
        let impactData;
        if (riskLevel.includes('high')) {
            impactData = constructionImpacts.high[riskName];
        } else if (riskLevel.includes('moderate')) {
            impactData = constructionImpacts.moderate[riskName];
        } else {
            impactData = constructionImpacts.low[riskName];
        }

        if (impactData) {
            const impactCard = document.createElement('div');
            impactCard.className = `impact-card ${impactData.impactLevel}-impact`;
            
            impactCard.innerHTML = `
                <div class="impact-icon">${impactData.icon}</div>
                <div class="impact-title">${impactData.title}</div>
                <div class="impact-description">${impactData.description}</div>
                <div class="impact-details">
                    <h4>Potential Issues:</h4>
                    <ul>
                        ${impactData.issues.map(issue => `<li>${issue}</li>`).join('')}
                    </ul>
                    <h4>Recommended Solutions:</h4>
                    <ul>
                        ${impactData.solutions.map(solution => `<li>${solution}</li>`).join('')}
                    </ul>
                </div>
            `;
            
            impactCardsEl.appendChild(impactCard);
        }
    }

    // Add general construction considerations
    const generalCard = document.createElement('div');
    generalCard.className = 'impact-card';
    generalCard.innerHTML = `
        <div class="impact-icon">🏗️</div>
        <div class="impact-title">General Construction Considerations</div>
        <div class="impact-description">Additional factors to consider for building projects</div>
        <div class="impact-details">
            <h4>Always Required:</h4>
            <ul>
                <li>Soil testing and geotechnical analysis</li>
                <li>Local building permit acquisition</li>
                <li>Environmental impact assessment</li>
                <li>Utility connection planning</li>
                <li>Construction waste management plan</li>
            </ul>
            <h4>Recommended:</h4>
            <ul>
                <li>Climate-resilient design principles</li>
                <li>Energy efficiency considerations</li>
                <li>Sustainable material selection</li>
                <li>Long-term maintenance planning</li>
            </ul>
        </div>
    `;
    impactCardsEl.appendChild(generalCard);
}

/**
 * Render the mitigation recommendations
 */
function renderRecommendations(activeRisk) {
    const rec = recommendations[activeRisk];
    const contentEl = document.getElementById('recommendations-content');
    if (!rec || !contentEl) return;
    
    contentEl.innerHTML = '';
    const listEl = document.createElement('ol');
    listEl.className = 'recommendation-list';
    
    rec.list.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'recommendation-item';
        li.setAttribute('data-number', index + 1);
        li.textContent = item;
        listEl.appendChild(li);
    });
    
    contentEl.appendChild(listEl);
}

/**
 * Update the risk chart with actual data - OPTIMIZED FOR COMPACT SIZE
 */
function updateRiskChart(riskData) {
    const canvas = document.getElementById('risk-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart if it exists
    if (riskChart) {
        riskChart.destroy();
    }
    
    // Extract risk assessments from the response structure
    const riskAssessments = riskData.risk_assessments || riskData;
    
    // Sample historical and prediction data based on current scores
    const years = [2005, 2010, 2015, 2020, 2025, 2029];
    
    riskChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Wildfire Risk',
                    data: [45, 50, 60, 70, riskAssessments.Wildfire?.score || 65, 75],
                    borderColor: '#cc0000',
                    backgroundColor: 'rgba(204, 0, 0, 0.1)',
                    tension: 0.4,
                    borderDash: [0,0,0,0,5,5],
                    borderWidth: 2,
                    pointBackgroundColor: '#cc0000',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 1
                },
                {
                    label: 'Flood Risk',
                    data: [35, 38, 42, 45, riskAssessments.Flood?.score || 45, 48],
                    borderColor: '#186b81',
                    backgroundColor: 'rgba(24, 107, 129, 0.1)',
                    tension: 0.4,
                    borderDash: [0,0,0,0,5,5],
                    borderWidth: 2,
                    pointBackgroundColor: '#186b81',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 1
                },
                {
                    label: 'Drought Risk',
                    data: [40, 45, 55, 60, riskAssessments.Drought?.score || 70, 78],
                    borderColor: '#e69138',
                    backgroundColor: 'rgba(230, 145, 56, 0.1)',
                    tension: 0.4,
                    borderDash: [0,0,0,0,5,5],
                    borderWidth: 2,
                    pointBackgroundColor: '#e69138',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Risk Index Over Time (2005-2029)',
                    font: {
                        size: 14,
                        weight: 'bold'
                    },
                    padding: {
                        bottom: 10,
                        top: 5
                    }
                },
                legend: {
                    position: 'top',
                    labels: {
                        boxWidth: 12,
                        font: {
                            size: 11
                        },
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 10,
                    titleFont: {
                        size: 12
                    },
                    bodyFont: {
                        size: 11
                    },
                    cornerRadius: 4
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Risk Index',
                        font: {
                            size: 12,
                            weight: 'bold'
                        },
                        padding: {top: 5, bottom: 5}
                    },
                    ticks: {
                        font: {
                            size: 10
                        },
                        padding: 5,
                        stepSize: 20
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Year',
                        font: {
                            size: 12,
                            weight: 'bold'
                        },
                        padding: {top: 5, bottom: 5}
                    },
                    ticks: {
                        font: {
                            size: 10
                        },
                        maxRotation: 0,
                        padding: 5
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    }
                }
            },
            elements: {
                point: {
                    radius: 3,
                    hoverRadius: 5
                },
                line: {
                    fill: true
                }
            },
            layout: {
                padding: {
                    top: 5,
                    bottom: 5,
                    left: 10,
                    right: 10
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

/**
 * Main analysis function
 */
async function analyzeRisk() {
    const latInput = document.getElementById('latitude').value;
    const lonInput = document.getElementById('longitude').value;
    
    if (!latInput || !lonInput) {
        alert("Please enter both latitude and longitude.");
        return;
    }

    // Validate coordinates
    const lat = parseFloat(latInput);
    const lon = parseFloat(lonInput);
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        alert("Invalid coordinates: Latitude must be -90 to 90, Longitude must be -180 to 180");
        return;
    }

    // Show loading state
    analyzeBtn.textContent = 'Analyzing...';
    analyzeBtn.disabled = true;
    riskResultsEl.innerHTML = '<div style="text-align: center; padding: 20px;">🔄 Analyzing risk... Please wait.</div>';

    try {
        // First test if server is reachable
        const isServerUp = await testServerConnection();
        if (!isServerUp) {
            throw new Error('SERVER_DOWN');
        }

        // Make the actual API request
        const url = `${API_ENDPOINT}?lat=${latInput}&lon=${lonInput}`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        
        const response = await fetch(url, { 
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Update UI with successful data
        footerAnalysisEl.textContent = `Analysis for: ${latInput}, ${lonInput}`;
        renderRiskCards(data);
        updateRiskChart(data);
        renderConstructionImpacts(data);
        
        // Set default tab to Flood and render recommendations
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        const floodTab = document.querySelector('.tab-button[data-risk="Flood"]');
        if (floodTab) {
            floodTab.classList.add('active');
            renderRecommendations('Flood');
        }
        
    } catch (error) {
        console.error('Analysis error:', error);
        
        if (error.name === 'AbortError') {
            riskResultsEl.innerHTML = '<div style="text-align: center; padding: 20px; color: #cc0000;">⏰ Request timeout. Server is taking too long to respond.</div>';
        } else if (error.message === 'SERVER_DOWN' || error.message.includes('Failed to fetch')) {
            showConnectionError();
        } else {
            riskResultsEl.innerHTML = `<div style="text-align: center; padding: 20px; color: #cc0000;">❌ Error: ${error.message}</div>`;
        }
    } finally {
        // Reset button
        analyzeBtn.textContent = 'Analyze Risk';
        analyzeBtn.disabled = false;
    }
}

/**
 * Setup tab switching
 */
function setupTabSwitching() {
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            const riskType = this.getAttribute('data-risk');
            renderRecommendations(riskType);
        });
    });
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Set initial input values
    document.getElementById('latitude').value = '34.2000';
    document.getElementById('longitude').value = '-118.12398';
    
    // Setup event listeners
    setupTabSwitching();
    
    // Add enter key support for inputs
    document.querySelectorAll('#latitude, #longitude').forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                analyzeRisk();
            }
        });
    });
    
    // Run initial analysis
    analyzeRisk();
});