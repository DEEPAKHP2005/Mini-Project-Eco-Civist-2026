
// =================================
// EcoTrack - Main JavaScript
// =================================

// 1. Welcome message
console.log("Welcome to EcoTrack!");

// 2. Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", function (event) {

        const targetId = this.getAttribute("href");

        if (targetId.length > 1) {
            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth"
                });
            }
        }
    });
});

// 3. Get Started button
const getStartedButton = document.querySelector(".btn");

if (getStartedButton) {
    getStartedButton.addEventListener("click", function () {
        console.log("User clicked Get Started");
    });
}

// 4. Welcome notification
function showWelcomeMessage() {
    console.log("EcoTrack website loaded successfully!");
}

showWelcomeMessage();
