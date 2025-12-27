// Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.background = 'rgba(10, 14, 39, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.3)';
    } else {
        navbar.style.background = 'rgba(10, 14, 39, 0.95)';
        navbar.style.boxShadow = 'none';
    }
    
    lastScroll = currentScroll;
});

// Animated Counter
const animateCounter = (element, target, duration = 2000) => {
    let start = 0;
    const increment = target / (duration / 16);
    
    const updateCounter = () => {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };
    
    updateCounter();
};

// Intersection Observer for counters
const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            const target = parseInt(entry.target.getAttribute('data-target'));
            animateCounter(entry.target, target);
            entry.target.classList.add('counted');
        }
    });
}, observerOptions);

document.querySelectorAll('.stat-value, .stat-number-large').forEach(stat => {
    observer.observe(stat);
});

// Format large numbers with K and M
const formatNumber = (num) => {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M+';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(0) + 'K+';
    }
    return num.toString();
};

// Update counter animation to handle formatting
const animateCounterFormatted = (element, target, duration = 2000) => {
    let start = 0;
    const increment = target / (duration / 16);
    const isLarge = element.classList.contains('stat-number-large');
    
    const updateCounter = () => {
        start += increment;
        if (start < target) {
            if (isLarge) {
                element.textContent = formatNumber(Math.floor(start));
            } else {
                element.textContent = Math.floor(start);
            }
            requestAnimationFrame(updateCounter);
        } else {
            if (isLarge) {
                element.textContent = formatNumber(target);
            } else {
                element.textContent = target;
            }
        }
    };
    
    updateCounter();
};

// Update observer for large stats
const observerFormatted = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            const target = parseInt(entry.target.getAttribute('data-target'));
            if (entry.target.classList.contains('stat-number-large')) {
                animateCounterFormatted(entry.target, target);
            } else {
                animateCounter(entry.target, target);
            }
            entry.target.classList.add('counted');
        }
    });
}, observerOptions);

document.querySelectorAll('.stat-number-large').forEach(stat => {
    observerFormatted.observe(stat);
});

// Payment Modal
const paymentModal = document.getElementById('paymentModal');
const serviceButtons = document.querySelectorAll('.btn-service');
const closeModal = document.querySelector('.close-modal');

const serviceData = {
    basic: { name: 'Basic Signals', amount: '$29/month' },
    premium: { name: 'Premium Signals', amount: '$49/month' },
    pro: { name: 'Pro Signals', amount: '$99/month' }
};

serviceButtons.forEach(button => {
    button.addEventListener('click', () => {
        const service = button.getAttribute('data-service');
        const data = serviceData[service];
        
        document.getElementById('selectedService').value = data.name;
        document.getElementById('serviceAmount').value = data.amount;
        
        paymentModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
});

closeModal.addEventListener('click', () => {
    paymentModal.style.display = 'none';
    document.body.style.overflow = 'auto';
});

window.addEventListener('click', (e) => {
    if (e.target === paymentModal) {
        paymentModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
});

// Payment Form Submission
const paymentForm = document.getElementById('paymentForm');
const paymentMethod = document.getElementById('paymentMethod');
const cardFields = document.getElementById('cardFields');
const paypalFields = document.getElementById('paypalFields');
const cryptoFields = document.getElementById('cryptoFields');
const submitBtn = document.getElementById('submitPayment');
const submitText = document.getElementById('submitText');
const submitLoader = document.getElementById('submitLoader');
const paymentError = document.getElementById('paymentError');

// Show/hide payment method fields
paymentMethod.addEventListener('change', (e) => {
    cardFields.style.display = 'none';
    paypalFields.style.display = 'none';
    cryptoFields.style.display = 'none';
    
    if (e.target.value === 'card') {
        cardFields.style.display = 'block';
    } else if (e.target.value === 'paypal') {
        paypalFields.style.display = 'block';
    } else if (e.target.value === 'crypto') {
        cryptoFields.style.display = 'block';
    }
});

// Format card number
const cardNumberInput = document.getElementById('cardNumber');
if (cardNumberInput) {
    cardNumberInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
}

// Format expiry date
const cardExpiryInput = document.getElementById('cardExpiry');
if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });
}

// Payment Form Submission
paymentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Hide previous errors
    paymentError.style.display = 'none';
    
    // Validate form
    if (!paymentForm.checkValidity()) {
        paymentForm.reportValidity();
        return;
    }
    
    // Get form data
    const formData = {
        service: document.getElementById('selectedService').value,
        amount: document.getElementById('serviceAmount').value,
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        paymentMethod: paymentMethod.value,
        cardNumber: document.getElementById('cardNumber')?.value || '',
        cardExpiry: document.getElementById('cardExpiry')?.value || '',
        cardCVV: document.getElementById('cardCVV')?.value || '',
        cardholderName: document.getElementById('cardholderName')?.value || '',
        cryptoType: document.getElementById('cryptoType')?.value || ''
    };
    
    // Show loading state
    submitText.style.display = 'none';
    submitLoader.style.display = 'inline';
    submitBtn.disabled = true;
    
    try {
        // Simulate API call - Replace this with actual payment processor integration
        const response = await processPayment(formData);
        
        if (response.success) {
            // Success - show confirmation
            showPaymentSuccess(response);
        } else {
            throw new Error(response.error || 'Payment failed');
        }
    } catch (error) {
        // Show error
        paymentError.textContent = error.message || 'Payment processing failed. Please try again.';
        paymentError.style.display = 'block';
        submitText.style.display = 'inline';
        submitLoader.style.display = 'none';
        submitBtn.disabled = false;
    }
});

// Process Payment Function - Replace with actual payment processor
async function processPayment(formData) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Validate card if card payment
    if (formData.paymentMethod === 'card') {
        if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length < 16) {
            throw new Error('Please enter a valid card number');
        }
        if (!formData.cardExpiry || formData.cardExpiry.length < 5) {
            throw new Error('Please enter a valid expiry date');
        }
        if (!formData.cardCVV || formData.cardCVV.length < 3) {
            throw new Error('Please enter a valid CVV');
        }
    }
    
    // TODO: Replace this with actual payment processor integration
    // Example for Stripe:
    // const stripe = Stripe('YOUR_STRIPE_PUBLIC_KEY');
    // const response = await fetch('/api/create-payment-intent', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(formData)
    // });
    // const { clientSecret } = await response.json();
    // const result = await stripe.confirmCardPayment(clientSecret, {
    //     payment_method: {
    //         card: cardElement,
    //         billing_details: { name: formData.name }
    //     }
    // });
    
    // For now, simulate successful payment
    return {
        success: true,
        transactionId: 'TXN-' + Date.now(),
        message: 'Payment processed successfully!'
    };
}

function showPaymentSuccess(response) {
    // Create success message
    const successHTML = `
        <div class="payment-success">
            <div class="success-icon">✓</div>
            <h3>Payment Successful!</h3>
            <p>Transaction ID: ${response.transactionId}</p>
            <p>You will receive a confirmation email shortly with your subscription details.</p>
            <p>Welcome to Tugi FX! 🎉</p>
            <button class="btn btn-primary" onclick="closePaymentModal()">Close</button>
        </div>
    `;
    
    paymentForm.innerHTML = successHTML;
    
    // Send confirmation email (simulated)
    sendConfirmationEmail(response);
}

function closePaymentModal() {
    paymentModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    // Reload form for next time
    location.reload();
}

function sendConfirmationEmail(data) {
    // TODO: Integrate with email service (SendGrid, Mailgun, etc.)
    console.log('Sending confirmation email to:', data.email);
    // Example:
    // fetch('/api/send-email', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //         to: data.email,
    //         subject: 'Welcome to Tugi FX - Payment Confirmation',
    //         template: 'payment-confirmation',
    //         data: data
    //     })
    // });
}

// Trade Tabs
const tabButtons = document.querySelectorAll('.tab-btn');
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        tabButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');
        
        const tab = button.getAttribute('data-tab');
        // You can add functionality here to filter trades by tab
        console.log('Switched to tab:', tab);
    });
});

// News Filter
const filterButtons = document.querySelectorAll('.filter-btn');
const newsCards = document.querySelectorAll('.news-card');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');
        
        const filter = button.getAttribute('data-filter');
        
        newsCards.forEach(card => {
            if (filter === 'all' || card.getAttribute('data-category') === filter) {
                card.style.display = 'block';
                card.style.animation = 'fadeInUp 0.5s ease-out';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// Market prices data - matching screenshot values
const marketData = {
    'EUR/USD': { base: 1.0856, change: 0.07, trend: 'down' },
    'GBP/USD': { base: 1.2652, change: 0.22, trend: 'up' },
    'USD/JPY': { base: 149.5198, change: 0.54, trend: 'down' },
    'AUD/USD': { base: 0.6542, change: 0.25, trend: 'down' },
    'USD/CAD': { base: 1.3583, change: -0.19, trend: 'up' }
};

// Animate market prices
const updateMarketPrices = () => {
    const pairItems = document.querySelectorAll('.pair-item');
    
    pairItems.forEach(item => {
        const pairName = item.querySelector('.pair-name').textContent;
        const priceEl = item.querySelector('.pair-price');
        const changeEl = item.querySelector('.pair-change');
        
        if (marketData[pairName]) {
            const data = marketData[pairName];
            // Small realistic variation
            const variation = (Math.random() - 0.5) * 0.0003;
            const newPrice = data.base + variation;
            const changeVariation = (Math.random() - 0.5) * 0.03;
            const newChange = data.change + changeVariation;
            
            // Format price based on pair
            if (pairName === 'USD/JPY') {
                priceEl.textContent = newPrice.toFixed(4);
            } else if (pairName === 'AUD/USD' || pairName === 'USD/CAD') {
                priceEl.textContent = newPrice.toFixed(4);
            } else {
                priceEl.textContent = newPrice.toFixed(4);
            }
            
            // Color price based on trend (green for up trend, pink/red for down trend)
            // Note: In screenshot, price color doesn't always match change direction
            if (data.trend === 'up') {
                priceEl.classList.remove('down');
                priceEl.classList.add('up');
            } else {
                priceEl.classList.remove('up');
                priceEl.classList.add('down');
            }
            
            // Update change percentage (always white as per screenshot)
            changeEl.textContent = (newChange > 0 ? '+' : '') + newChange.toFixed(2) + '%';
            changeEl.style.color = 'var(--text-primary)'; // Always white
            
            // Update market data
            marketData[pairName].base = newPrice;
            marketData[pairName].change = newChange;
        }
    });
};

// Update signal prices realistically with subtle animations
const updateSignalPrices = () => {
    const signalItems = document.querySelectorAll('.signal-item');
    
    signalItems.forEach(item => {
        const entryEl = item.querySelector('.signal-entry');
        const targetEl = item.querySelector('.signal-target');
        const pairName = item.querySelector('.signal-pair').textContent;
        
        if (entryEl && targetEl && marketData[pairName]) {
            const currentPrice = marketData[pairName].base;
            const entryPrice = parseFloat(entryEl.textContent);
            const targetPrice = parseFloat(targetEl.textContent);
            
            // Small pulse animation to show live activity
            item.style.transition = 'all 0.3s ease';
            item.style.transform = 'scale(1.02)';
            setTimeout(() => {
                item.style.transform = 'scale(1)';
            }, 300);
        }
    });
};

// Initialize with correct values from screenshot
const initializeMarketPrices = () => {
    const pairItems = document.querySelectorAll('.pair-item');
    
    pairItems.forEach(item => {
        const pairName = item.querySelector('.pair-name').textContent;
        const priceEl = item.querySelector('.pair-price');
        const changeEl = item.querySelector('.pair-change');
        
        if (marketData[pairName]) {
            const data = marketData[pairName];
            
            // Set initial price
            if (pairName === 'USD/JPY') {
                priceEl.textContent = data.base.toFixed(4);
            } else {
                priceEl.textContent = data.base.toFixed(4);
            }
            
            // Set initial color based on trend
            if (data.trend === 'up') {
                priceEl.classList.add('up');
            } else {
                priceEl.classList.add('down');
            }
            
            // Set change (always white)
            changeEl.textContent = (data.change > 0 ? '+' : '') + data.change.toFixed(2) + '%';
            changeEl.style.color = 'var(--text-primary)';
        }
    });
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initializeMarketPrices();
});

// Update prices every 3 seconds for more realistic feel
setInterval(() => {
    updateMarketPrices();
    updateSignalPrices();
}, 3000);

// Contact Form Submission
const contactForm = document.querySelector('.contact-form');
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        alert('Thank you for your message! We will get back to you soon.');
        contactForm.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 1500);
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-background');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Intersection Observer for fade-in animations
const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

// Observe all cards
document.querySelectorAll('.service-card, .news-card, .testimonial-card, .dashboard-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    fadeObserver.observe(card);
});

// Add typing effect to hero title (optional enhancement)
const heroTitle = document.querySelector('.hero-title');
if (heroTitle) {
    const text = heroTitle.textContent;
    heroTitle.textContent = '';
    heroTitle.style.opacity = '1';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            heroTitle.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        }
    };
    
    // Uncomment to enable typing effect
    // typeWriter();
}

// Real-time signal updates animation
const signalItems = document.querySelectorAll('.signal-item');
signalItems.forEach((item, index) => {
    setInterval(() => {
        const entry = item.querySelector('.signal-entry');
        const target = item.querySelector('.signal-target');
        
        if (entry && target) {
            const entryValue = parseFloat(entry.textContent);
            const targetValue = parseFloat(target.textContent);
            
            // Simulate small price movements
            const change = (Math.random() - 0.5) * 0.0001;
            const newEntry = entryValue + change;
            
            entry.textContent = newEntry.toFixed(4);
            
            // Pulse animation
            item.style.transform = 'scale(1.02)';
            setTimeout(() => {
                item.style.transform = 'scale(1)';
            }, 200);
        }
    }, 3000 + (index * 500));
});

// Add hover effects to service cards
document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Performance stats animation
const animateStats = () => {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const finalValue = stat.textContent;
        const isPercentage = finalValue.includes('%');
        const isNumber = finalValue.includes('+');
        const numericValue = parseFloat(finalValue.replace(/[^0-9.]/g, ''));
        
        let current = 0;
        const increment = numericValue / 50;
        const suffix = finalValue.replace(/[0-9.]/g, '');
        
        const updateStat = () => {
            current += increment;
            if (current < numericValue) {
                stat.textContent = (isNumber ? '+' : '') + current.toFixed(isPercentage ? 1 : 0) + suffix;
                requestAnimationFrame(updateStat);
            } else {
                stat.textContent = finalValue;
            }
        };
        
        const statObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
                    entry.target.classList.add('animated');
                    updateStat();
                }
            });
        }, { threshold: 0.5 });
        
        statObserver.observe(stat);
    });
};

// Initialize stats animation when dashboard is visible
const dashboardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateStats();
            dashboardObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });

const dashboardSection = document.querySelector('.dashboard');
if (dashboardSection) {
    dashboardObserver.observe(dashboardSection);
}

console.log('Tugi FX Website Loaded Successfully! 🚀');

// Trading Tools Calculators

// Pip Value Calculator
function calculatePipValue() {
    const pair = document.getElementById('pipPair').value;
    const lotSize = parseFloat(document.getElementById('pipLot').value);
    const accountCurrency = document.getElementById('pipAccount').value;
    const resultEl = document.getElementById('pipResult');
    
    // Standard pip values (simplified)
    const pipValues = {
        'EUR/USD': 10,
        'GBP/USD': 10,
        'USD/JPY': 9.09,
        'AUD/USD': 10,
        'USD/CAD': 7.5,
        'XAU/USD': 1
    };
    
    let pipValue = pipValues[pair] || 10;
    pipValue = pipValue * lotSize;
    
    resultEl.textContent = `Pip Value: ${accountCurrency} ${pipValue.toFixed(2)}`;
    resultEl.classList.add('show');
}

// Position Size Calculator
function calculatePositionSize() {
    const balance = parseFloat(document.getElementById('posBalance').value);
    const riskPercent = parseFloat(document.getElementById('posRisk').value);
    const stopLossPips = parseFloat(document.getElementById('posStopLoss').value);
    const pair = document.getElementById('posPair').value;
    const resultEl = document.getElementById('posResult');
    
    const riskAmount = balance * (riskPercent / 100);
    const pipValues = {
        'EUR/USD': 10,
        'GBP/USD': 10,
        'USD/JPY': 9.09,
        'AUD/USD': 10,
        'USD/CAD': 7.5,
        'XAU/USD': 1
    };
    
    const pipValue = pipValues[pair] || 10;
    const positionSize = riskAmount / (stopLossPips * pipValue);
    
    resultEl.textContent = `Position Size: ${positionSize.toFixed(2)} lots`;
    resultEl.classList.add('show');
}

// Profit/Loss Calculator
function calculatePnL() {
    const pair = document.getElementById('pnlPair').value;
    const tradeType = document.getElementById('pnlType').value;
    const entryPrice = parseFloat(document.getElementById('pnlEntry').value);
    const exitPrice = parseFloat(document.getElementById('pnlExit').value);
    const lotSize = parseFloat(document.getElementById('pnlLot').value);
    const resultEl = document.getElementById('pnlResult');
    
    if (!entryPrice || !exitPrice) {
        resultEl.textContent = 'Please enter entry and exit prices';
        resultEl.classList.add('show');
        return;
    }
    
    const pipValues = {
        'EUR/USD': 10,
        'GBP/USD': 10,
        'USD/JPY': 9.09,
        'AUD/USD': 10,
        'USD/CAD': 7.5,
        'XAU/USD': 1
    };
    
    const pipValue = pipValues[pair] || 10;
    let pips;
    
    if (tradeType === 'buy') {
        pips = (exitPrice - entryPrice) * (pair.includes('JPY') ? 100 : 10000);
    } else {
        pips = (entryPrice - exitPrice) * (pair.includes('JPY') ? 100 : 10000);
    }
    
    const profitLoss = pips * pipValue * lotSize;
    const isProfit = profitLoss > 0;
    
    resultEl.textContent = `${isProfit ? 'Profit' : 'Loss'}: $${Math.abs(profitLoss).toFixed(2)} (${pips.toFixed(1)} pips)`;
    resultEl.style.color = isProfit ? 'var(--chart-green)' : 'var(--chart-red)';
    resultEl.classList.add('show');
}

// Margin Calculator
function calculateMargin() {
    const pair = document.getElementById('marginPair').value;
    const lotSize = parseFloat(document.getElementById('marginLot').value);
    const leverage = parseFloat(document.getElementById('marginLeverage').value);
    const accountCurrency = document.getElementById('marginAccount').value;
    const resultEl = document.getElementById('marginResult');
    
    // Simplified margin calculation
    const contractSizes = {
        'EUR/USD': 100000,
        'GBP/USD': 100000,
        'USD/JPY': 100000,
        'AUD/USD': 100000,
        'USD/CAD': 100000,
        'XAU/USD': 100
    };
    
    const contractSize = contractSizes[pair] || 100000;
    const margin = (contractSize * lotSize) / leverage;
    
    resultEl.textContent = `Required Margin: ${accountCurrency} ${margin.toFixed(2)}`;
    resultEl.classList.add('show');
}

// Live Chat Widget
const chatButton = document.getElementById('chatButton');
const chatWindow = document.getElementById('chatWindow');
const chatClose = document.getElementById('chatClose');
const chatSend = document.getElementById('chatSend');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');
const chatBadge = document.querySelector('.chat-badge');

let chatOpen = false;

chatButton.addEventListener('click', () => {
    chatOpen = !chatOpen;
    if (chatOpen) {
        chatWindow.classList.add('active');
        chatBadge.style.display = 'none';
    } else {
        chatWindow.classList.remove('active');
    }
});

chatClose.addEventListener('click', () => {
    chatOpen = false;
    chatWindow.classList.remove('active');
});

function addMessage(text, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${isUser ? 'user' : 'bot'}`;
    
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <p>${text}</p>
        </div>
        <span class="message-time">${time}</span>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendQuickMessage(text) {
    chatInput.value = text;
    sendMessage();
}

function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    addMessage(message, true);
    chatInput.value = '';
    
    // Simulate bot response
    setTimeout(() => {
        let response = '';
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('subscribe') || lowerMessage.includes('package')) {
            response = 'Great! We offer three signal packages: Basic ($29/mo), Premium ($49/mo), and Pro ($99/mo). Which one interests you?';
        } else if (lowerMessage.includes('signal') || lowerMessage.includes('trade')) {
            response = 'Our signals include entry, stop-loss, and take-profit levels. We send signals via Telegram with real-time updates. Would you like to see a sample?';
        } else if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
            response = 'We accept credit/debit cards, PayPal, and cryptocurrency. All payments are secure and processed instantly.';
        } else if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
            response = 'I\'m here to help! You can ask me about our signal packages, payment options, or how our signals work.';
        } else {
            response = 'Thanks for your message! For detailed information, please visit our subscription page or contact us via email at support@tugifx.com';
        }
        
        addMessage(response, false);
    }, 1000);
}

chatSend.addEventListener('click', sendMessage);

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Auto-open chat after 5 seconds (optional)
setTimeout(() => {
    if (!chatOpen && !sessionStorage.getItem('chatOpened')) {
        chatBadge.style.display = 'flex';
    }
}, 5000);

