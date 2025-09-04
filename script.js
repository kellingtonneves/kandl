// Language Management
let currentLanguage = 'en';
const translations = {
    en: {},
    pt: {}
};

// Initialize the website
document.addEventListener('DOMContentLoaded', function() {
    // Check if language preference is stored
    const savedLanguage = localStorage.getItem('weddingLanguage');
    if (savedLanguage) {
        currentLanguage = savedLanguage;
        hideLanguageModal();
        updateLanguage();
    } else {
        showLanguageModal();
    }
});

// Admin Panel Variables
let logoClickCount = 0;
let logoClickTimeout;

// Language Modal Functions
function showLanguageModal() {
    const modal = document.getElementById('languageModal');
    modal.classList.remove('hidden');
    modal.style.visibility = 'visible';
    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
}

function hideLanguageModal() {
    const modal = document.getElementById('languageModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.visibility = 'hidden';
        modal.style.opacity = '0';
        modal.style.pointerEvents = 'none';
    }
}

function toggleLanguageModal() {
    const modal = document.getElementById('languageModal');
    if (modal) {
        if (modal.classList.contains('hidden')) {
            showLanguageModal();
        } else {
            hideLanguageModal();
        }
    }
}

function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('weddingLanguage', lang);
    updateLanguage();
    
    // Force close the modal immediately
    const modal = document.getElementById('languageModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.visibility = 'hidden';
        modal.style.opacity = '0';
        modal.style.pointerEvents = 'none';
    }
}

function updateLanguage() {
    // Update flag in navigation
    const flagElement = document.getElementById('currentFlag');
    if (currentLanguage === 'en') {
        flagElement.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 30'%3E%3Crect width='60' height='30' fill='%23B22234'/%3E%3Crect width='60' height='2.31' y='2.31' fill='white'/%3E%3Crect width='60' height='2.31' y='6.92' fill='white'/%3E%3Crect width='60' height='2.31' y='11.54' fill='white'/%3E%3Crect width='60' height='2.31' y='16.15' fill='white'/%3E%3Crect width='60' height='2.31' y='20.77' fill='white'/%3E%3Crect width='60' height='2.31' y='25.38' fill='white'/%3E%3Crect width='24' height='15' fill='%233C3B6E'/%3E%3C/svg%3E";
        flagElement.alt = "English";
    } else {
        flagElement.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 42'%3E%3Crect width='60' height='42' fill='%23009739'/%3E%3Cpolygon points='30,6 54,21 30,36 6,21' fill='%23FEDD00'/%3E%3Ccircle cx='30' cy='21' r='7' fill='%23012169'/%3E%3C/svg%3E";
        flagElement.alt = "Português";
    }

    // Update all translatable elements
    const elements = document.querySelectorAll('[data-en][data-pt]');
    elements.forEach(element => {
        const text = element.getAttribute(`data-${currentLanguage}`);
        if (text) {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = text;
            } else if (element.tagName === 'OPTION') {
                element.textContent = text;
            } else {
                element.textContent = text;
            }
        }
    });

    // Update form placeholders
    updateFormPlaceholders();
}

function updateFormPlaceholders() {
    const placeholders = {
        en: {
            name: "Your Name",
            email: "Your Email",
            message: "Any special requests, dietary restrictions, or fun messages for us!"
        },
        pt: {
            name: "Seu Nome",
            email: "Seu Email",
            message: "Qualquer pedido especial, restrições alimentares ou mensagens divertidas para nós!"
        }
    };

    const nameField = document.getElementById('name');
    const emailField = document.getElementById('email');
    const messageField = document.getElementById('message');

    if (nameField) nameField.placeholder = placeholders[currentLanguage].name;
    if (emailField) emailField.placeholder = placeholders[currentLanguage].email;
    if (messageField) messageField.placeholder = placeholders[currentLanguage].message;
}

function updateRSVPFormPlaceholders() {
    const guestNamesField = document.getElementById('guestNames');
    const foodPreferencesField = document.getElementById('foodPreferences');
    const additionalNotesField = document.getElementById('additionalNotes');

    if (guestNamesField) {
        guestNamesField.placeholder = guestNamesField.getAttribute(`data-placeholder-${currentLanguage}`);
    }
    if (foodPreferencesField) {
        foodPreferencesField.placeholder = foodPreferencesField.getAttribute(`data-placeholder-${currentLanguage}`);
    }
    if (additionalNotesField) {
        additionalNotesField.placeholder = additionalNotesField.getAttribute(`data-placeholder-${currentLanguage}`);
    }
}

function updateNotGoingFormPlaceholders() {
    const notGoingNamesField = document.getElementById('notGoingNames');
    const notGoingReasonField = document.getElementById('notGoingReason');
    const notGoingMessageField = document.getElementById('notGoingMessage');

    if (notGoingNamesField) {
        notGoingNamesField.placeholder = notGoingNamesField.getAttribute(`data-placeholder-${currentLanguage}`);
    }
    if (notGoingReasonField) {
        notGoingReasonField.placeholder = notGoingReasonField.getAttribute(`data-placeholder-${currentLanguage}`);
    }
    if (notGoingMessageField) {
        notGoingMessageField.placeholder = notGoingMessageField.getAttribute(`data-placeholder-${currentLanguage}`);
    }
}

function toggleMenu() {
    const navMenu = document.getElementById('navMenu');
    const hamburger = document.querySelector('.hamburger');
    
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
}

function closeMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    const hamburger = document.querySelector('.hamburger');
    
    navMenu.classList.remove('active');
    hamburger.classList.remove('active');
}

// Auto-close mobile menu when clicking nav links
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            // Close mobile menu when a nav link is clicked
            closeMobileMenu();
        });
    });
});

// Fun RSVP Functions
let dodgeCount = 0;
const funMessages = {
    en: [
        "Nope! Try again! 😏",
        "Nice try, but we really want you there! 😉",
        "Stop trying to escape! We have cake! 🍰",
        "This is getting ridiculous... just say yes! 😂",
        "Okay, you're persistent. But so are we! 💪",
        "Fine, you win this round... but we still love you! ❤️"
    ],
    pt: [
        "Não! Tente novamente! 😏",
        "Boa tentativa, mas queremos muito você lá! 😉",
        "Pare de tentar escapar! Temos bolo! 🍰",
        "Isso está ficando ridículo... só diga sim! 😂",
        "Ok, você é persistente. Mas nós também! 💪",
        "Tá bom, você ganhou essa... mas ainda te amamos! ❤️"
    ]
};

function moveCheckbox() {
    const noOption = document.getElementById('noOption');
    const container = document.querySelector('.fun-checkboxes-container');
    const yesOption = document.querySelector('.checkbox-option:not(.moving-option)');
    
    // This logic is now handled in handleNoCheck function
    if (dodgeCount > 6) {
        return;
    }
    
    // Get container and yes checkbox bounds
    const containerRect = container.getBoundingClientRect();
    const optionRect = noOption.getBoundingClientRect();
    const yesRect = yesOption.getBoundingClientRect();
    
    const maxX = containerRect.width - optionRect.width;
    const maxY = containerRect.height - optionRect.height;
    
    let randomX, randomY;
    let attempts = 0;
    
    // Keep trying until we find a position that doesn't overlap with the yes checkbox
    do {
        randomX = Math.random() * Math.max(0, maxX);
        randomY = Math.random() * Math.max(0, maxY);
        attempts++;
    } while (attempts < 10 && isOverlapping(randomX, randomY, optionRect.width, optionRect.height, yesRect, containerRect));
    
    noOption.style.left = randomX + 'px';
    noOption.style.top = randomY + 'px';
    
    // Show funny message
    const message = funMessages[currentLanguage][dodgeCount] || funMessages[currentLanguage][funMessages[currentLanguage].length - 1];
    document.getElementById('funMessage').textContent = message;
    
    dodgeCount++;
}

function isOverlapping(x, y, width, height, yesRect, containerRect) {
    // Convert yes checkbox position to container-relative coordinates
    const yesX = yesRect.left - containerRect.left;
    const yesY = yesRect.top - containerRect.top;
    const yesWidth = yesRect.width;
    const yesHeight = yesRect.height;
    
    // Add some padding to avoid being too close
    const padding = 20;
    
    return !(x > yesX + yesWidth + padding || 
             x + width + padding < yesX || 
             y > yesY + yesHeight + padding || 
             y + height + padding < yesY);
}

function handleNoCheck(event) {
    // Check if we've reached the 6th click
    if (dodgeCount >= 5) {
        // On 6th click, allow the checkbox to be checked and show final message
        const message = funMessages[currentLanguage][funMessages[currentLanguage].length - 1];
        document.getElementById('funMessage').textContent = message;
        
        // Return to original position
        const noOption = document.getElementById('noOption');
        noOption.style.left = '50%';
        noOption.style.top = '100px';
        noOption.style.transform = 'translateX(-50%)';
        
        // After a few seconds, show the Not Going form
        setTimeout(() => {
            // Hide intro content
            const introText = document.querySelector('.fun-intro');
            const checkboxContainer = document.querySelector('.fun-checkboxes-container');
            const messageElement = document.getElementById('funMessage');
            
            if (introText) introText.style.display = 'none';
            if (checkboxContainer) checkboxContainer.style.display = 'none';
            if (messageElement) messageElement.style.display = 'none';
            
            // Show Not Going form instead
            document.getElementById('notGoingForm').style.display = 'block';
            updateNotGoingFormPlaceholders();
        }, 3000); // Wait 3 seconds
        
        dodgeCount++;
        return true; // Allow checkbox to be checked
    }
    
    // Prevent the checkbox from being checked for first 5 clicks
    event.preventDefault();
    event.stopPropagation();
    
    // Move the checkbox instead
    moveCheckbox();
    
    // Ensure checkbox stays unchecked
    document.getElementById('noCheckbox').checked = false;
    
    return false;
}

function handleYesCheck(checkbox) {
    console.log('handleYesCheck called with:', checkbox);
    console.log('Checkbox checked:', checkbox.checked);
    
    if (checkbox.checked) {
        // Show confetti
        createConfetti();
        
        // Show random celebration message
        const currentLang = currentLanguage;
        console.log('Current language:', currentLang);
        
        const celebrationMessages = {
            en: [
                "Smart choice! The pool is calling your name! ✨",
                "Excellent! We promise the drinks will be worth it! ✨",
                "Perfect! Can't wait to celebrate with you! ✨",
                "Wonderful! You're going to love the Florida vibes! ✨"
            ],
            pt: [
                "Escolha inteligente! A piscina está te chamando! ✨",
                "Excelente! Prometemos que as bebidas valerão a pena! ✨",
                "Perfeito! Mal podemos esperar para celebrar com você! ✨",
                "Maravilhoso! Você vai amar o clima da Flórida! ✨"
            ]
        };
        
        const randomMessage = celebrationMessages[currentLang][Math.floor(Math.random() * celebrationMessages[currentLang].length)];
        console.log('Selected message:', randomMessage);
        
        const messageElement = document.getElementById('funMessage');
        console.log('Message element:', messageElement);
        
        if (messageElement) {
            messageElement.textContent = randomMessage;
            console.log('Message set successfully');
        } else {
            console.error('funMessage element not found');
        }
        
        // Hide the intro content and show RSVP form after a delay
        setTimeout(() => {
            // Hide intro text and checkboxes
            const introText = document.querySelector('.fun-intro');
            const checkboxContainer = document.querySelector('.fun-checkboxes-container');
            const messageElement = document.getElementById('funMessage');
            
            if (introText) introText.style.display = 'none';
            if (checkboxContainer) checkboxContainer.style.display = 'none';
            if (messageElement) messageElement.style.display = 'none';
            
            // Show RSVP form
            const rsvpElement = document.getElementById('rsvpForm');
            console.log('RSVP form element:', rsvpElement);
            if (rsvpElement) {
                rsvpElement.style.display = 'block';
                updateRSVPFormPlaceholders();
                console.log('RSVP form shown');
            } else {
                console.error('rsvpForm element not found');
            }
        }, 2000);
    }
}

function handleYesClick() {
    const messages = {
        en: [
            "YES! We knew you couldn't resist! ✨",
            "Smart choice! The pool is calling your name! ✨",
            "Excellent! We promise the drinks will be worth it! ✨",
            "Perfect! Can't wait to celebrate with you! ✨"
        ],
        pt: [
            "SIM! Sabíamos que você não conseguiria resistir! ✨",
            "Escolha inteligente! A piscina está te chamando! ✨",
            "Excelente! Prometemos que as bebidas valerão a pena! ✨",
            "Perfeito! Mal podemos esperar para celebrar com você! ✨"
        ]
    };
    
    const randomMessage = messages[currentLanguage][Math.floor(Math.random() * messages[currentLanguage].length)];
    
    document.getElementById('funMessage').textContent = randomMessage;
    document.getElementById('contactInfo').style.display = 'block';
    
    // Hide the no button permanently
    document.getElementById('noBtn').style.display = 'none';
    
    // Add confetti effect
    createConfetti();
}

function handleNoClick() {
    // This should never actually execute because the button dodges!
    const sadMessages = {
        en: "Wait... how did you even click that? ✨",
        pt: "Espera... como você conseguiu clicar nisso? ✨"
    };
    
    document.getElementById('funMessage').textContent = sadMessages[currentLanguage];
}

function dodgeButton() {
    const noBtn = document.getElementById('noBtn');
    const container = document.querySelector('.fun-buttons-container');
    const containerRect = container.getBoundingClientRect();
    
    dodgeCount++;
    
    const messages = {
        en: [
            "Nope! Try again! ✨",
            "Nice try, but we really want you there! ✨",
            "The button is shy! But seriously, come to our wedding! ✨",
            "Stop trying to escape! We have delicious food! ✨",
            "This is getting interesting... just say yes! ✨",
            "Alright, you're persistent... but you're still invited! ✨"
        ],
        pt: [
            "Não! Tente novamente! ✨",
            "Boa tentativa, mas realmente queremos você lá! ✨",
            "O botão está tímido! Mas sério, venha para nosso casamento! ✨",
            "Pare de tentar escapar! Temos comida deliciosa! ✨",
            "Isso está ficando interessante... só diga sim! ✨",
            "Tá bom, você é persistente... mas ainda está convidado! ✨"
        ]
    };
    
    // Show funny message
    const messageIndex = Math.min(dodgeCount - 1, messages[currentLanguage].length - 1);
    document.getElementById('funMessage').textContent = messages[currentLanguage][messageIndex];
    
    // Move button to random position
    const maxX = containerRect.width - 200; // Account for button width
    const maxY = 100; // Keep within reasonable bounds
    
    const newX = Math.random() * maxX;
    const newY = Math.random() * maxY;
    
    noBtn.style.left = newX + 'px';
    noBtn.style.top = newY + 'px';
    
    // After 6 attempts, make the button disappear and show contact info
    if (dodgeCount >= 6) {
        setTimeout(() => {
            noBtn.style.display = 'none';
            document.getElementById('contactInfo').style.display = 'block';
            document.getElementById('funMessage').textContent = 
                currentLanguage === 'en' 
                    ? "Okay, okay... you're persistent! We'll take that as a yes! ✨"
                    : "Tá bom, tá bom... você é persistente! Vamos considerar isso como um sim! ✨";
        }, 1000);
    }
}

function createConfetti() {
    const colors = ['#006C6D', '#98B5BF', '#A0AC9E', '#D1D3D0', '#827C79', '#ffffff', '#f0f8ff'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            confetti.style.borderRadius = '50%';
            confetti.style.animation = 'confettiFall 3s linear forwards';
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }, i * 100);
    }
}

// Gallery Functions
let currentSlide = 0;
let galleryImages = [];

async function initializeGallery() {
    // Get all images in gallery folder
    galleryImages = [
        'images/gallery/1.jpg',
        'images/gallery/2.jpg',
        'images/gallery/3.jpg',
        'images/gallery/4.avif'
    ];
    
    console.log('Gallery images loaded:', galleryImages);
    loadCarouselImages();
}

function loadCarouselImages() {
    const track = document.getElementById('cardSliderTrack');
    
    if (!track) return;
    
    // Clear existing content
    track.innerHTML = '';
    
    // Always show 3 cards: prev, current, next
    for (let i = 0; i < 3; i++) {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.id = `card-${i}`;
        
        const img = document.createElement('img');
        img.loading = 'lazy';
        
        card.appendChild(img);
        
        // Add click handler for navigation
        if (i === 0) {
            card.addEventListener('click', () => moveCardSlider(-1));
        } else if (i === 2) {
            card.addEventListener('click', () => moveCardSlider(1));
        } else {
            card.addEventListener('click', () => openLightbox(img.src, img.alt));
        }
        
        track.appendChild(card);
    }
    
    // Indicators removed - no longer needed
    
    // Update initial position
    updateCardSlider();
}

function moveCardSlider(direction) {
    currentSlide += direction;
    
    if (currentSlide >= galleryImages.length) {
        currentSlide = 0;
    } else if (currentSlide < 0) {
        currentSlide = galleryImages.length - 1;
    }
    
    updateCardSlider();
}

function goToCardSlide(index) {
    currentSlide = index;
    updateCardSlider();
}

function updateCardSlider() {
    console.log('Updating card slider - currentSlide:', currentSlide, 'total images:', galleryImages.length);
    
    // Update the 3 visible cards
    for (let i = 0; i < 3; i++) {
        const card = document.getElementById(`card-${i}`);
        if (!card) continue;
        
        const img = card.querySelector('img');
        let imageIndex;
        
        if (i === 0) {
            // Previous image
            imageIndex = currentSlide === 0 ? galleryImages.length - 1 : currentSlide - 1;
            card.className = 'photo-card side';
        } else if (i === 1) {
            // Current image (center)
            imageIndex = currentSlide;
            card.className = 'photo-card center';
        } else {
            // Next image
            imageIndex = currentSlide === galleryImages.length - 1 ? 0 : currentSlide + 1;
            card.className = 'photo-card side';
        }
        
        console.log(`Card ${i}: imageIndex ${imageIndex}, src: ${galleryImages[imageIndex]}`);
        img.src = galleryImages[imageIndex];
        img.alt = `Wedding Photo ${imageIndex + 1}`;
    }
}

function updateCarousel() {
    const track = document.getElementById('carouselTrack');
    const indicators = document.querySelectorAll('.indicator');
    
    if (!track) return;
    
    // Move track
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    // Update indicators
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentSlide);
    });
}

function openLightbox(src, alt) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        cursor: pointer;
    `;
    
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    img.style.cssText = `
        max-width: 90%;
        max-height: 90%;
        object-fit: contain;
        border-radius: 10px;
    `;
    
    lightbox.appendChild(img);
    document.body.appendChild(lightbox);
    
    lightbox.addEventListener('click', () => {
        lightbox.remove();
    });
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add some fun interactions
document.addEventListener('DOMContentLoaded', function() {
    // Add floating hearts animation
    //createFloatingHearts();
    
    // Initialize gallery lightbox
    initializeGallery();
    
    // Initialize checkbox positioning
    initializeCheckboxPositions();
    
    // Initialize RSVP form
    initializeRSVPForm();
    
    // Add click outside to close language modal
    document.addEventListener('click', function(event) {
        const modal = document.getElementById('languageModal');
        const languageToggle = document.querySelector('.language-toggle');
        
        if (modal && !modal.classList.contains('hidden')) {
            const modalContent = document.querySelector('.language-modal-content');
            if (!modalContent.contains(event.target) && !languageToggle.contains(event.target)) {
                hideLanguageModal();
            }
        }
    });
    
    // Add smooth parallax effect to all background sections
    let ticking = false;
    
    function updateParallax() {
        const scrolled = window.pageYOffset;
        
        // Hero section parallax
        const hero = document.querySelector('.hero-background');
        if (hero) {
            hero.style.transform = `translate3d(0, ${scrolled * 0.5}px, 0)`;
        }
        
        // Details section parallax (HTML img)
        const detailsHero = document.querySelector('.details-section .hero-background');
        if (detailsHero) {
            const sectionOffset = document.querySelector('.details-section').offsetTop;
            const relativeScroll = scrolled - sectionOffset;
            detailsHero.style.transform = `translate3d(0, ${relativeScroll * 0.5}px, 0)`;
        }
        
        // RSVP section parallax (HTML img)
        const rsvpHero = document.querySelector('.fun-rsvp-section .hero-background');
        if (rsvpHero) {
            const sectionOffset = document.querySelector('.fun-rsvp-section').offsetTop;
            const relativeScroll = scrolled - sectionOffset;
            rsvpHero.style.transform = `translate3d(0, ${relativeScroll * 0.5}px, 0)`;
        }
        
        ticking = false;
    }
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', requestTick, { passive: true });
});

// RSVP Form Functions
function initializeRSVPForm() {
    const form = document.getElementById('rsvpFormData');
    if (form) {
        form.addEventListener('submit', handleRSVPSubmission);
    }
    
    const notGoingForm = document.getElementById('notGoingFormData');
    if (notGoingForm) {
        notGoingForm.addEventListener('submit', handleNotGoingSubmission);
    }
}

async function handleRSVPSubmission(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('.rsvp-submit-btn');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.textContent = currentLanguage === 'en' ? 'Submitting...' : 'Enviando...';
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData(form);
        const rsvpData = {
            guestNames: formData.get('guestNames'),
            partySize: formData.get('partySize'),
            foodPreferences: formData.get('foodPreferences'),
            additionalNotes: formData.get('additionalNotes'),
            attending: 'yes'
        };
        
        const response = await fetch('http://localhost:3001/api/rsvp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(rsvpData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show success message
            const successMessage = currentLanguage === 'en' 
                ? "🎉 RSVP submitted successfully! We can't wait to celebrate with you!"
                : "🎉 RSVP enviado com sucesso! Mal podemos esperar para celebrar com você!";
            
            // Replace form with success message
            const formContainer = document.getElementById('rsvpForm');
            formContainer.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <h3 style="font-family: 'Great Vibes', cursive; font-size: 2.5rem; color: white; margin-bottom: 20px;">
                        ${currentLanguage === 'en' ? 'Thank You!' : 'Obrigado!'}
                    </h3>
                    <p style="color: white; font-size: 1.2rem; line-height: 1.6;">
                        ${successMessage}
                    </p>
                </div>
            `;
            
            // Show confetti
            createConfetti();
            
        } else {
            throw new Error(result.message || 'Submission failed');
        }
        
    } catch (error) {
        console.error('Error submitting RSVP:', error);
        
        // Show error message
        const errorMessage = currentLanguage === 'en' 
            ? 'Sorry, there was an error submitting your RSVP. Please try again or contact us directly.'
            : 'Desculpe, houve um erro ao enviar seu RSVP. Tente novamente ou entre em contato conosco diretamente.';
        
        alert(errorMessage);
        
    } finally {
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function handleNotGoingSubmission(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('.rsvp-submit-btn');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.textContent = currentLanguage === 'en' ? 'Sending...' : 'Enviando...';
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData(form);
        const notGoingData = {
            guestNames: formData.get('guestNames'),
            partySize: '0', // Not attending, so 0 people
            reason: formData.get('reason'),
            message: formData.get('message'),
            attending: 'no'
        };
        
        const response = await fetch('http://localhost:3001/api/rsvp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(notGoingData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show success message
            const successMessage = currentLanguage === 'en' 
                ? "💙 Thank you for letting us know! We'll miss you but understand completely."
                : "💙 Obrigado por nos avisar! Sentiremos sua falta, mas entendemos completamente.";
            
            // Replace form with success message
            const formContainer = document.getElementById('notGoingForm');
            formContainer.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <h3 style="font-family: 'Great Vibes', cursive; font-size: 2.5rem; color: white; margin-bottom: 20px;">
                        ${currentLanguage === 'en' ? 'Thank You!' : 'Obrigado!'}
                    </h3>
                    <p style="color: white; font-size: 1.2rem; line-height: 1.6;">
                        ${successMessage}
                    </p>
                    <p style="color: white; font-size: 1rem; margin-top: 20px;">
                        ${currentLanguage === 'en' ? 'We still love you! ❤️' : 'Ainda te amamos! ❤️'}
                    </p>
                </div>
            `;
            
        } else {
            throw new Error(result.message || 'Submission failed');
        }
        
    } catch (error) {
        console.error('Error submitting Not Going response:', error);
        
        // Show error message
        const errorMessage = currentLanguage === 'en' 
            ? 'Sorry, there was an error submitting your response. Please try again or contact us directly.'
            : 'Desculpe, houve um erro ao enviar sua resposta. Tente novamente ou entre em contato conosco diretamente.';
        
        alert(errorMessage);
        
    } finally {
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Admin Panel Functions
function handleLogoClick() {
    logoClickCount++;
    
    // Reset counter after 3 seconds of no clicks
    clearTimeout(logoClickTimeout);
    logoClickTimeout = setTimeout(() => {
        logoClickCount = 0;
    }, 3000);
    
    // Show admin panel after 7 clicks
    if (logoClickCount >= 7) {
        showAdminPanel();
        logoClickCount = 0;
    }
}

async function showAdminPanel() {
    const adminPanel = document.getElementById('adminPanel');
    adminPanel.style.display = 'block';
    
    // Load all admin data
    await loadMusicRequests();
    await loadGoingRSVPs();
    await loadNotGoingRSVPs();
}

function closeAdminPanel() {
    document.getElementById('adminPanel').style.display = 'none';
}

async function loadMusicRequests() {
    try {
        const response = await fetch('http://localhost:3001/api/music-requests');
        const data = await response.json();
        
        const container = document.getElementById('musicRequestsList');
        if (data.success && data.requests.length > 0) {
            container.innerHTML = data.requests.map(request => `
                <div class="admin-item">
                    <strong>${request.guestName}</strong><br>
                    <em>${request.songName}</em><br>
                    <small>${new Date(request.timestamp).toLocaleString()}</small>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>No music requests yet.</p>';
        }
    } catch (error) {
        console.error('Error loading music requests:', error);
        document.getElementById('musicRequestsList').innerHTML = '<p>Error loading music requests.</p>';
    }
}

async function loadGoingRSVPs() {
    try {
        const response = await fetch('http://localhost:3001/api/rsvp-going');
        const data = await response.json();
        
        const container = document.getElementById('goingRSVPsList');
        if (data.success && data.responses.length > 0) {
            container.innerHTML = data.responses.map(rsvp => `
                <div class="admin-item">
                    <strong>${rsvp.guestNames}</strong> (${rsvp.partySize} people)<br>
                    ${rsvp.foodPreferences ? `<em>Food: ${rsvp.foodPreferences}</em><br>` : ''}
                    ${rsvp.additionalNotes ? `<em>Notes: ${rsvp.additionalNotes}</em><br>` : ''}
                    <small>${new Date(rsvp.timestamp).toLocaleString()}</small>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>No going RSVPs yet.</p>';
        }
    } catch (error) {
        console.error('Error loading going RSVPs:', error);
        document.getElementById('goingRSVPsList').innerHTML = '<p>Error loading going RSVPs.</p>';
    }
}

async function loadNotGoingRSVPs() {
    try {
        const response = await fetch('http://localhost:3001/api/rsvp-not-going');
        const data = await response.json();
        
        const container = document.getElementById('notGoingRSVPsList');
        if (data.success && data.responses.length > 0) {
            container.innerHTML = data.responses.map(rsvp => `
                <div class="admin-item">
                    <strong>${rsvp.guestNames}</strong><br>
                    ${rsvp.reason ? `<em>Reason: ${rsvp.reason}</em><br>` : ''}
                    ${rsvp.message ? `<em>Message: ${rsvp.message}</em><br>` : ''}
                    <small>${new Date(rsvp.timestamp).toLocaleString()}</small>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>No not going RSVPs yet.</p>';
        }
    } catch (error) {
        console.error('Error loading not going RSVPs:', error);
        document.getElementById('notGoingRSVPsList').innerHTML = '<p>Error loading not going RSVPs.</p>';
    }
}

// Close RSVP Form Function
function closeRSVPForm() {
    // Hide RSVP form
    const rsvpForm = document.getElementById('rsvpForm');
    if (rsvpForm) {
        rsvpForm.style.display = 'none';
    }
    
    // Show the fun intro again
    const introText = document.querySelector('.fun-intro');
    const checkboxContainer = document.querySelector('.fun-checkboxes-container');
    
    if (introText) introText.style.display = 'block';
    if (checkboxContainer) checkboxContainer.style.display = 'block';
    
    // Reset checkboxes
    const yesCheckbox = document.getElementById('yesCheckbox');
    const noCheckbox = document.getElementById('noCheckbox');
    if (yesCheckbox) yesCheckbox.checked = false;
    if (noCheckbox) noCheckbox.checked = false;
    
    // Reset dodge count
    dodgeCount = 0;
    
    // Reset no option position
    const noOption = document.getElementById('noOption');
    if (noOption) {
        noOption.style.left = '50%';
        noOption.style.top = '100px';
        noOption.style.transform = 'translateX(-50%)';
    }
    
    // Reset yes option position (remove any inline styles that might have been applied)
    const yesOption = document.querySelector('.checkbox-option:not(.moving-option)');
    if (yesOption) {
        yesOption.style.cssText = '';
    }
    
    // Clear fun message
    document.getElementById('funMessage').textContent = '';
}

function closeNotGoingForm() {
    document.getElementById('notGoingForm').style.display = 'none';
    
    // Show the fun intro again
    const introText = document.querySelector('.fun-intro');
    const checkboxContainer = document.querySelector('.fun-checkboxes-container');
    
    if (introText) introText.style.display = 'block';
    if (checkboxContainer) checkboxContainer.style.display = 'block';
    
    // Reset checkboxes
    const yesCheckbox = document.getElementById('yesCheckbox');
    const noCheckbox = document.getElementById('noCheckbox');
    if (yesCheckbox) yesCheckbox.checked = false;
    if (noCheckbox) noCheckbox.checked = false;
    
    // Reset dodge count
    dodgeCount = 0;
    
    // Reset no option position
    const noOption = document.getElementById('noOption');
    if (noOption) {
        noOption.style.left = '50%';
        noOption.style.top = '100px';
        noOption.style.transform = 'translateX(-50%)';
    }
    
    // Clear fun message
    document.getElementById('funMessage').textContent = '';
}

function initializeCheckboxPositions() {
    const noOption = document.getElementById('noOption');
    
    if (noOption) {
        // Position the no option below the yes option initially
        setTimeout(() => {
            noOption.style.left = '50%';
            noOption.style.top = '100px';
            noOption.style.transform = 'translateX(-50%)';
        }, 100); // Small delay to ensure elements are rendered
    }
}

function createFloatingHearts() {
    const sparkles = ['✨', '⭐', '💫', '🌟', '✦'];
    
    setInterval(() => {
        if (Math.random() > 0.8) { // 20% chance every interval - more subtle
            const sparkle = document.createElement('div');
            sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
            sparkle.style.cssText = `
                position: fixed;
                font-size: 16px;
                pointer-events: none;
                z-index: 1000;
                animation: elegantFloat 6s ease-out forwards;
                left: ${Math.random() * 100}%;
                bottom: -30px;
                opacity: 0.7;
            `;
            
            document.body.appendChild(sparkle);
            
            setTimeout(() => {
                sparkle.remove();
            }, 6000);
        }
    }, 4000);
}

// Music Request Functions
let searchTimeout;
let currentSuggestions = [];
let selectedIndex = -1;

// Initialize autocomplete when page loads
document.addEventListener('DOMContentLoaded', function() {
    const songInput = document.getElementById('songRequest');
    const suggestionsDiv = document.getElementById('songSuggestions');
        
    if (songInput && suggestionsDiv) {
        setupAutocomplete(songInput, suggestionsDiv);
    }
});

function setupAutocomplete(input, suggestionsDiv) {
    // Handle input changes
    input.addEventListener('input', function() {
        const query = this.value.trim();
            
        // Clear previous timeout
        clearTimeout(searchTimeout);
            
        if (query.length < 2) {
            hideSuggestions();
            return;
        }
            
        // Debounce search requests
        searchTimeout = setTimeout(() => {
            searchSongs(query, suggestionsDiv);
        }, 300);
    });
        
    // Handle keyboard navigation
    input.addEventListener('keydown', function(e) {
        const suggestions = suggestionsDiv.querySelectorAll('.song-suggestion');
            
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIndex = Math.min(selectedIndex + 1, suggestions.length - 1);
            updateSelection(suggestions);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIndex = Math.max(selectedIndex - 1, -1);
            updateSelection(suggestions);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                selectSuggestion(suggestions[selectedIndex]);
            } else {
                submitSongRequest();
            }
        } else if (e.key === 'Escape') {
            hideSuggestions();
        }
    });
        
    // Hide suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!input.contains(e.target) && !suggestionsDiv.contains(e.target)) {
            hideSuggestions();
        }
    });
}

async function searchSongs(query, suggestionsDiv) {
    try {
        const response = await fetch(`http://localhost:3001/api/search-songs?q=${encodeURIComponent(query)}`);
        const songs = await response.json();
            
        currentSuggestions = songs;
        selectedIndex = -1;
            
        displaySuggestions(songs, suggestionsDiv);
    } catch (error) {
        console.error('Error searching songs:', error);
        hideSuggestions();
    }
}

function displaySuggestions(songs, suggestionsDiv) {
    if (!songs || songs.length === 0) {
        hideSuggestions();
        return;
    }
        
    suggestionsDiv.innerHTML = '';
        
    songs.forEach((song, index) => {
        const suggestionDiv = document.createElement('div');
        suggestionDiv.className = 'song-suggestion';
        suggestionDiv.innerHTML = `
            <div class="song-name">${escapeHtml(song.title)}</div>
            <div class="artist-name">${escapeHtml(song.artist)}</div>
        `;
            
        suggestionDiv.addEventListener('click', () => selectSuggestion(suggestionDiv));
        suggestionsDiv.appendChild(suggestionDiv);
    });
        
    suggestionsDiv.classList.add('show');
}

function selectSuggestion(suggestionElement) {
    const songName = suggestionElement.querySelector('.song-name').textContent;
    const artistName = suggestionElement.querySelector('.artist-name').textContent;
    const fullSong = `${songName} - ${artistName}`;
        
    document.getElementById('songRequest').value = fullSong;
    hideSuggestions();
}

function updateSelection(suggestions) {
    suggestions.forEach((suggestion, index) => {
        suggestion.classList.toggle('highlighted', index === selectedIndex);
    });
}

function hideSuggestions() {
    const suggestionsDiv = document.getElementById('songSuggestions');
    if (suggestionsDiv) {
        suggestionsDiv.classList.remove('show');
        suggestionsDiv.innerHTML = '';
    }
    selectedIndex = -1;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function submitSongRequest() {
    const songInput = document.getElementById('songRequest');
    const nameInput = document.getElementById('guestName');
    const song = songInput.value.trim();
    const guestName = nameInput.value.trim();
        
    if (!guestName) {
        showMusicMessage('⚠️ Please enter your name!', 'error');
        nameInput.focus();
        return;
    }
    
    if (!song) {
        showMusicMessage('⚠️ Please enter a song name!', 'error');
        songInput.focus();
        return;
    }
        
    try {
        const response = await fetch('http://localhost:3001/api/music-request', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                songName: song,
                guestName: guestName,
                timestamp: new Date().toISOString()
            })
        });
            
        const result = await response.json();
        
        if (result.success) {
            showMusicMessage(
                currentLanguage === 'en' 
                    ? 'Thanks! Your song request has been added to our list! 🎵' 
                    : 'Obrigado! Sua música foi adicionada à nossa lista! 🎵', 
                'success'
            );
            songInput.value = ''; // Clear the song input
            nameInput.value = ''; // Clear the name input
        } else {
            showMusicMessage(
                currentLanguage === 'en' 
                    ? 'Sorry, there was an error submitting your request.' 
                    : 'Desculpe, houve um erro ao enviar sua solicitação.', 
                'error'
            );
        }
    } catch (error) {
        console.error('Error submitting song request:', error);
        showMusicMessage(
            currentLanguage === 'en' 
                ? 'Sorry, there was an error submitting your request.' 
                : 'Desculpe, houve um erro ao enviar sua solicitação.', 
            'error'
        );
    }
}

function showMusicMessage(message, type) {
    // Create or update message element
    let messageElement = document.getElementById('musicMessage');
    if (!messageElement) {
        messageElement = document.createElement('div');
        messageElement.id = 'musicMessage';
        messageElement.className = 'music-message';
        
        const songContainer = document.querySelector('.song-input-container');
        songContainer.parentNode.insertBefore(messageElement, songContainer.nextSibling);
    }
    
    // Update class based on type
    messageElement.className = `music-message ${type}`;
    messageElement.innerHTML = `
        <div class="message-text">${message}</div>
    `;
    
    messageElement.style.opacity = '1';
    
    // Hide message after 4 seconds
    setTimeout(() => {
        messageElement.style.opacity = '0';
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 300);
    }, 4000);
}

// Add CSS for elegant floating sparkles and confetti animations
const style = document.createElement('style');
style.textContent = `
    @keyframes elegantFloat {
        0% {
            transform: translateY(0) scale(0.8);
            opacity: 0;
        }
        10% {
            opacity: 0.7;
            transform: translateY(-10vh) scale(1);
        }
        90% {
            opacity: 0.3;
            transform: translateY(-90vh) scale(0.9);
        }
        100% {
            transform: translateY(-100vh) scale(0.7);
            opacity: 0;
        }
    }
    
    @keyframes confettiFall {
        0% {
            transform: translateY(-100vh) rotate(0deg) scale(1);
            opacity: 1;
        }
        50% {
            opacity: 0.8;
            transform: translateY(50vh) rotate(180deg) scale(0.9);
        }
        100% {
            transform: translateY(100vh) rotate(360deg) scale(0.7);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
